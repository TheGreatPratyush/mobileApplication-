const express = require('express');
const router = express.Router();
const collectionController = require('../controllers/collectionController');

router.get('/', collectionController.getCollections);
router.get('/:slug/products', collectionController.getCollectionProducts);

module.exports = router;
