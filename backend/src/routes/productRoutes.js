const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/categories', productController.getCategories);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.post('/', productController.createProduct);

// Product reviews
router.get('/:id/reviews', reviewController.getProductReviews);
router.post('/:id/reviews', authenticate, reviewController.addProductReview);

module.exports = router;
