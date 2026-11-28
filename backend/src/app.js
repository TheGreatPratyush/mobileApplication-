const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const chatRoutes = require('./routes/chatRoutes');
const regionRoutes = require('./routes/regionRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const preferenceRoutes = require('./routes/preferenceRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const sellerRoutes = require('./routes/sellerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health and Root
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'BharatBazaar API',
    problem_statement: 'Department of Posts #99 - India Post Diaspora Bridge',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', (req, res, next) => {
  const productController = require('./controllers/productController');
  productController.getCategories(req, res, next);
});
app.use('/api/regions', regionRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/preferences', preferenceRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/conversations', chatRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Central Error Handler
app.use(errorHandler);

module.exports = app;
