const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const { sendEmail } = require('../utils/sendEmail');

const CreateOrder = async (req, res) => {
    try {
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: req.body.amount * 100, // Amount in paise
            currency: "USD",
        };

        const order = await instance.orders.create(options);
        if (!order) return res.status(500).send("Some error occurred while creating the order");
        res.json(order);
    } catch (error) {
        res.status(500).send(error);
    }
};

const VerifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            // Payment is verified, you can update the order status in your database here
            const order = await Order.findOne({ 'paymentMethod.paymentId': razorpay_order_id });
            if (order) {
                order.isPaid = true;
                order.paidAt = Date.now();
                await order.save();
            }
            res.status(200).json({ message: "Payment verified successfully" });
        } else {
            res.status(400).json({ message: "Invalid signature sent!" });
        }
    } catch (error) {
        res.status(500).send(error);
    }
};

module.exports = { CreateOrder, VerifyPayment };