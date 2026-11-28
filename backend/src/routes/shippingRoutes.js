const express = require('express');
const router = express.Router();
const shippingController = require('../controllers/shippingController');

router.post('/estimate', shippingController.getEstimate);
router.get('/countries', shippingController.getSupportedCountries);

module.exports = router;
