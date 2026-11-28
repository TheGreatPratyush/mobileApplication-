const { db } = require('../database/db');

// List all regional clusters
function getRegions(req, res, next) {
  try {
    const regions = db.prepare('SELECT * FROM regions ORDER BY state ASC, name ASC').all();
    return res.json({
      success: true,
      total: regions.length,
      regions,
    });
  } catch (error) {
    next(error);
  }
}

// Get single region by ID or slug
function getRegionById(req, res, next) {
  try {
    const { id } = req.params;
    const region = db.prepare('SELECT * FROM regions WHERE id = ? OR slug = ?').get(id, id);

    if (!region) {
      return res.status(404).json({
        success: false,
        message: 'Regional cluster not found.',
      });
    }

    // Also get active artisans in this cluster
    const artisans = db.prepare('SELECT * FROM sellers WHERE region LIKE ? OR state = ?').all(`%${region.name.split(',')[0]}%`, region.state);

    return res.json({
      success: true,
      region,
      artisans,
    });
  } catch (error) {
    next(error);
  }
}

// Get products from a specific region
function getRegionProducts(req, res, next) {
  try {
    const { id } = req.params;
    const region = db.prepare('SELECT * FROM regions WHERE id = ? OR slug = ?').get(id, id);

    if (!region) {
      return res.status(404).json({
        success: false,
        message: 'Regional cluster not found.',
      });
    }

    const products = db.prepare('SELECT * FROM products WHERE region_id = ? OR origin LIKE ?').all(region.id, `%${region.name.split(',')[0]}%`);

    const formatted = products.map((p) => ({
      ...p,
      gallery: p.gallery ? JSON.parse(p.gallery) : [p.image],
    }));

    return res.json({
      success: true,
      region: region.name,
      total: formatted.length,
      products: formatted,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getRegions,
  getRegionById,
  getRegionProducts,
};
