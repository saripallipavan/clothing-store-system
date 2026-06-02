const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Shared Static Uploads from monolithic backend path
const monolithicUploadsPath = path.join(__dirname, '..', '..', 'backend', 'public', 'uploads');
app.use('/uploads', express.static(monolithicUploadsPath));

// Routes mapping
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));

// Root Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Clothing Store Product Service Microservice is running...',
    version: '1.0.0',
    port: process.env.PORT || 5001
  });
});

// Centralized Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Microservice Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Product Microservice running in development mode on port ${PORT}`);
});
