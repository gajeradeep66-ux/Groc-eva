const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../utils/sendEmail');

const register = async (req, res) => {
    try {
        const { name, email, password, avatar } = req.body;
        const normalizedEmail = email ? email.toLowerCase().trim() : '';

        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ 
            name: name ? name.trim() : '', 
            email: normalizedEmail, 
            password: hashedPassword,
            avatar: avatar || ''
        });

        if (user) {
            // Generate a mock OTP
            const otp = Math.floor(100000 + Math.random() * 900000);
            
            // Send Welcome Email with OTP
            const message = `
                <h2>Welcome to Groc-eva, ${user.name}!</h2>
                <p>Thank you for registering on our platform.</p>
                <p>Your one-time verification/discount OTP is: <strong>${otp}</strong></p>
            `;

            sendEmail({
                email: user.email,
                subject: 'Welcome to Groc-eva - Your OTP',
                message
            }).catch(err => console.error("[Mail System Error]:", err.message));

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar || '',
                addresses: user.addresses || [],
                token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' }),
                otp
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email ? email.toLowerCase().trim() : '';
        
        const user = await User.findOne({ email: normalizedEmail });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar || '',
                addresses: user.addresses || [],
                token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' })
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Independently update fields if provided
        if (req.body.name !== undefined && req.body.name.trim() !== '') {
            user.name = req.body.name.trim();
        }

        if (req.body.email !== undefined && req.body.email.trim() !== '') {
            const newEmail = req.body.email.toLowerCase().trim();
            if (newEmail !== user.email) {
                const emailExists = await User.findOne({ email: newEmail });
                if (emailExists) {
                    return res.status(400).json({ message: 'Email is already in use by another account' });
                }
                user.email = newEmail;
            }
        }

        if (req.body.password && req.body.password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(req.body.password.trim(), salt);
        }

        if (req.body.avatar !== undefined) {
            user.avatar = req.body.avatar;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            avatar: updatedUser.avatar || '',
            addresses: updatedUser.addresses || [],
            token: jwt.sign({ id: updatedUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' })
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addAddress = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { label, fullName, street, city, postalCode, country, isDefault } = req.body;
        
        if (isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        user.addresses.push({
            label: label || 'Home',
            fullName: fullName || user.name,
            street,
            city,
            postalCode,
            country: country || 'India',
            isDefault: isDefault || user.addresses.length === 0
        });

        await user.save();
        res.status(201).json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteAddress = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.addressId);
        await user.save();
        res.json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    getUserProfile,
    updateUserProfile,
    addAddress,
    deleteAddress,
    getUsers
};