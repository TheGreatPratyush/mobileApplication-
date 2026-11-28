const express = require('express');
const router = express.Router();
const preferenceController = require('../controllers/preferenceController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, preferenceController.getPreferences);
router.put('/', authenticate, preferenceController.updatePreferences);
router.get('/recommendations', authenticate, preferenceController.getRecommendations);

module.exports = router;
