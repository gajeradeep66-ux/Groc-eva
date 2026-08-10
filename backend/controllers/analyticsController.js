const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

const getAdminStats = async (req, res) => {
    try {
        const [totalOrders, totalProductsCount, totalUsers, orders, products] = await Promise.all([
            Order.countDocuments({}),
            Product.countDocuments({}),
            User.countDocuments({ role: 'user' }),
            Order.find({}).sort({ createdAt: -1 }),
            Product.find({})
        ]);

        // Total Revenue & Total Items Sold
        let totalRevenue = 0;
        let totalItemsSold = 0;
        const monthGainMap = {};

        orders.forEach((order) => {
            const amount = Number(order.totalAmount) || 0;
            totalRevenue += amount;

            let orderItemsCount = 0;
            if (Array.isArray(order.items)) {
                order.items.forEach(item => {
                    const qty = Number(item.qty) || 1;
                    totalItemsSold += qty;
                    orderItemsCount += qty;
                });
            }

            // Month key YYYY-MM
            const date = new Date(order.createdAt || Date.now());
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const monthLabel = date.toLocaleString('default', { month: 'long', year: 'numeric' });

            if (!monthGainMap[monthKey]) {
                monthGainMap[monthKey] = {
                    key: monthKey,
                    month: monthLabel,
                    revenue: 0,
                    ordersCount: 0,
                    itemsSold: 0
                };
            }

            monthGainMap[monthKey].revenue += amount;
            monthGainMap[monthKey].ordersCount += 1;
            monthGainMap[monthKey].itemsSold += orderItemsCount;
        });

        // Convert monthGainMap to sorted array (newest to oldest or chronological)
        const monthlyGain = Object.values(monthGainMap).sort((a, b) => b.key.localeCompare(a.key));

        // Stock & Inventory Quality Breakdown
        let totalStock = 0;
        let outOfStockCount = 0;
        let lowStockCount = 0;
        let healthyStockCount = 0;

        products.forEach((p) => {
            const stock = Number(p.stock) || 0;
            totalStock += stock;
            if (stock <= 0) {
                outOfStockCount += 1;
            } else if (stock <= 10) {
                lowStockCount += 1;
            } else {
                healthyStockCount += 1;
            }
        });

        const totalProds = products.length || 1;
        const qualityScore = Math.round((healthyStockCount / totalProds) * 100);

        res.json({
            totalOrders,
            totalProducts: totalProductsCount,
            totalUsers,
            totalRevenue,
            totalItemsSold,
            stockMetrics: {
                totalStock,
                outOfStockCount,
                lowStockCount,
                healthyStockCount,
                qualityScore
            },
            monthlyGain
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminStats };