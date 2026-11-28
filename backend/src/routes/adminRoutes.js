const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.get('/sellers/pending', authenticate, requireRole('admin'), adminController.getPendingSellers);
router.patch('/sellers/:id/verify', authenticate, requireRole('admin'), adminController.verifySeller);
router.get('/segments', authenticate, requireRole('admin'), adminController.getBuyerSegments);

module.exports = router;
