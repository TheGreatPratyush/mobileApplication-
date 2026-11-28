const express = require('express');
const router = express.Router();
const regionController = require('../controllers/regionController');

router.get('/', regionController.getRegions);
router.get('/:id', regionController.getRegionById);
router.get('/:id/products', regionController.getRegionProducts);

module.exports = router;
