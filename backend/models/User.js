const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    avatar: {
        type: String,
        default: ''
    },
    addresses: [{
        label: { type: String, default: 'Home' },
        fullName: { type: String },
        street: { type: String },
        city: { type: String },
        postalCode: { type: String },
        country: { type: String, default: 'India' },
        isDefault: { type: Boolean, default: false }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);