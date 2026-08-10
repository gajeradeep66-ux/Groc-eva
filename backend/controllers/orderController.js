const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { sendEmail } = require('../utils/sendEmail');

const addOrderItems = async (req, res) => {
    try {
        const { items, totalAmount, address, paymentId, paymentMethod, paymentStatus, saveAddress } = req.body;

        if (!items || items.length === 0)
            return res.status(400).json({ message: 'No order items' });

        const method = paymentMethod || 'Online';
        const pStatus = paymentStatus || (method === 'Cash on Delivery' ? 'Pending' : 'Paid');
        const isPaid = pStatus === 'Paid';

        const order = new Order({ 
            items, 
            totalAmount, 
            address, 
            paymentId: paymentId || `txn_${Date.now()}`,
            paymentMethod: method,
            paymentStatus: pStatus,
            isPaid,
            paidAt: isPaid ? new Date() : null,
            userId: req.user._id 
        });
        const createdOrder = await order.save();

        // Optionally save address to user's saved addresses
        if (saveAddress || req.body.saveAddress !== false) {
            try {
                const user = await User.findById(req.user._id);
                if (user) {
                    const exists = user.addresses && user.addresses.some(a => 
                        a.street === address.street && a.city === address.city
                    );
                    if (!exists) {
                        user.addresses.push({
                            label: 'Home',
                            fullName: address.fullName || user.name,
                            street: address.street,
                            city: address.city,
                            postalCode: address.postalCode,
                            country: address.country || 'India',
                            isDefault: user.addresses.length === 0
                        });
                        await user.save();
                    }
                }
            } catch (err) {
                console.error("Failed to auto-save address to user profile:", err.message);
            }
        }

        // Update product inventory stock
        for (const item of items) {
            if (item.productId) {
                try {
                    await Product.findByIdAndUpdate(item.productId, {
                        $inc: { stock: -Math.abs(item.qty || 1) }
                    });
                } catch (err) {
                    console.error(`Failed to update stock for product ${item.productId}:`, err.message);
                }
            }
        }

        const message = `
            <h2>Order Confirmation</h2>
            <p>Hello ${req.user.name},</p>
            <p>Your order has been placed! Order ID: <strong>${createdOrder._id}</strong></p>
            <p>Payment Method: <strong>${createdOrder.paymentMethod}</strong> (${createdOrder.paymentStatus})</p>
            <p>Total: $${Number(totalAmount).toFixed(2)}</p>
            <p>Thank you for shopping with Groc-eva!</p>
        `;
        sendEmail({ email: req.user.email, subject: 'Groc-eva - Order Confirmation', message }).catch(err => console.error("[Mail System Error]:", err.message));

        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('userId', 'name');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = req.body.status || order.status;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus };
