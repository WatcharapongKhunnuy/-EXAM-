require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database Connection
const db = require('./config/database');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/owners', require('./routes/owners'));
app.use('/api/vendors', require('./routes/vendors'));
app.use('/api/species', require('./routes/species'));
app.use('/api/ponds', require('./routes/ponds'));
app.use('/api/feeding', require('./routes/feeding'));
app.use('/api/water', require('./routes/water'));
app.use('/api/purchase', require('./routes/purchase'));
app.use('/api/sale', require('./routes/sale'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK',
        message: 'Fish Farm Management System - API Running',
        timestamp: new Date().toISOString(),
        database: 'Connected'
    });
});

// Root Endpoint
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error Handler Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        path: req.originalUrl
    });
});

// Start Server
const PORT = process.env.SERVER_PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n╔══════════════════════════════════════╗`);
    console.log(`║  Fish Farm Management System        ║`);
    console.log(`║  Server Running on Port: ${PORT}          ║`);
    console.log(`║  Environment: ${(process.env.NODE_ENV || 'development').padEnd(22)}║`);
    console.log(`╚══════════════════════════════════════╝\n`);
});

module.exports = app;
