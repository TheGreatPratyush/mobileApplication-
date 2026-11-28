const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/sellers/pending', authenticate, adminController.getPendingSellers);
router.patch('/sellers/:id/verify', authenticate, adminController.verifySeller);
router.get('/segments', authenticate, adminController.getBuyerSegments);

module.exports = router;
