const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/onboard', authenticate, sellerController.onboardSeller);
router.get('/status', authenticate, sellerController.getSellerStatus);
router.get('/dashboard', authenticate, sellerController.getSellerDashboard);

module.exports = router;
