const { db } = require('../database/db');

// List seasonal collections
function getCollections(req, res, next) {
  try {
    const collections = db.prepare('SELECT * FROM seasonal_collections').all();
    return res.json({
      success: true,
      collections,
    });
  } catch (error) {
    next(error);
  }
}

// Get collection products by slug
function getCollectionProducts(req, res, next) {
  try {
    const { slug } = req.params;
    const collection = db.prepare('SELECT * FROM seasonal_collections WHERE slug = ?').get(slug);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Seasonal collection not found.',
      });
    }

    // Match products with festival_tags containing this slug or category
    const products = db.prepare(`
      SELECT * FROM products
      WHERE festival_tags LIKE ? OR category LIKE ?
    `).all(`%${slug}%`, `%${slug}%`);

    const formatted = products.map((p) => ({
      ...p,
      gallery: p.gallery ? JSON.parse(p.gallery) : [p.image],
    }));

    return res.json({
      success: true,
      collection,
      total: formatted.length,
      products: formatted,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCollections,
  getCollectionProducts,
};
