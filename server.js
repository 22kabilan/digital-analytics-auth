// Path: server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// 1. MIDDLEWARE
app.use(express.json());
app.use(cors());
// This line is crucial: it serves your HTML/CSS/JS files to the browser
app.use(express.static(path.join(__dirname, 'public')));

// 2. ROUTES
// We tell express to use our auth logic for any URL starting with /api/auth
app.use('/api/auth', require('./routes/auth'));

// 3. SPA SUPPORT
// If you refresh the page on a dashboard, this ensures it doesn't 404
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 4. DATABASE & SERVER START
const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task_analytics';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ DATABASE: Connected to MongoDB successfully');
        
        const server = app.listen(PORT, () => {
            console.log(`🚀 SERVER: Running at http://localhost:${PORT}`);
            console.log(`👉 ACTION: Open your browser and go to http://localhost:${PORT}`);
        });

        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.log(`⚠️  Port ${PORT} is busy, trying ${PORT + 1}...`);
                app.listen(PORT + 1);
            }
        });
    })
    .catch(err => {
        console.error('❌ DATABASE ERROR: Is MongoDB installed and running?');
        console.error(err.message);
        process.exit(1);
    });