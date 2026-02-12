// Path: routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const authMiddleware = require('../middleware/auth');

// SIGNUP
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, role, adminPin } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'Email already in use' });

        let finalPin = adminPin;
        let adminId = null;

        if (role === 'admin') {
            finalPin = Math.random().toString(36).substring(2, 8).toUpperCase();
        } else {
            const admin = await User.findOne({ adminPin, role: 'admin' });
            if (!admin) return res.status(400).json({ message: 'Invalid Admin PIN' });
            adminId = admin._id;
        }

        user = new User({ name, email, password, role, adminPin: finalPin, linkedAdmin: adminId });
        await user.save();
        res.status(201).json({ message: 'Success' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.json({ token, role: user.role });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PROFILE / DASHBOARD DATA
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password').populate('linkedAdmin', 'name');
        let connectedUsers = [];
        if (user.role === 'admin') {
            connectedUsers = await User.find({ linkedAdmin: user._id }).select('name email createdAt');
        }
        res.json({ user, connectedUsers });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;