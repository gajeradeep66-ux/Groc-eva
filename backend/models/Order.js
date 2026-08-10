const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        productId: { type: String },
        name: { type: String },
        qty: { type: Number },
        price: { type: Number },
        imageUrl: { type: String }
    }],
    totalAmount: { type: Number, required: true },
    address: {
        fullName: { type: String },
        street: { type: String },
        city: { type: String },
        postalCode: { type: String },
        country: { type: String }
    },
    paymentId: { type: String, default: '' },
    paymentMethod: { type: String, default: 'Online' },
    paymentStatus: { type: String, default: 'Paid' },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    status: {
        type: String,
        enum: ['Pending', 'Shipped', 'Delivered'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);