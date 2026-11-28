const { db } = require('../database/db');

// Get categories
function getCategories(req, res, next) {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
    return res.json({
      success: true,
      categories
    });
  } catch (error) {
    next(error);
  }
}

// Get products with optional search and category filters
function getProducts(req, res, next) {
  try {
    const { category, search, featured, trending } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search && search.trim() !== '') {
      query += ' AND (title LIKE ? OR description LIKE ? OR origin LIKE ? OR state LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    if (featured === 'true' || featured === '1') {
      query += ' AND is_featured = 1';
    }

    if (trending === 'true' || trending === '1') {
      query += ' AND is_trending = 1';
    }

    query += ' ORDER BY created_at DESC';

    const products = db.prepare(query).all(...params);

    // Format gallery JSON
    const formatted = products.map(p => ({
      ...p,
      gallery: p.gallery ? JSON.parse(p.gallery) : [p.image]
    }));

    return res.json({
      success: true,
      total: formatted.length,
      products: formatted
    });
  } catch (error) {
    next(error);
  }
}

// Get single product by ID
function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    // Fetch seller info
    let seller = null;
    if (product.artisan_id) {
      seller = db.prepare('SELECT * FROM sellers WHERE id = ?').get(product.artisan_id);
    }

    const responseData = {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [product.image],
      seller
    };

    return res.json({
      success: true,
      product: responseData
    });
  } catch (error) {
    next(error);
  }
}

// Create / upload new product (e.g. from seller upload screen)
function createProduct(req, res, next) {
  try {
    const {
      title,
      category,
      price,
      original_price,
      origin,
      state,
      description,
      materials,
      dimensions,
      image,
      seller_name
    } = req.body;

    if (!title || !price || !category || !image) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, price, and image are required.'
      });
    }

    const productId = 'prd-' + Date.now();
    const insert = db.prepare(`
      INSERT INTO products (
        id, title, category, price, original_price, artisan_id, seller_name,
        origin, state, description, story, materials, dimensions, care_instructions,
        image, gallery, rating, reviews_count, in_stock, stock_quantity,
        is_featured, is_trending, badge
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const galleryJson = JSON.stringify([image]);

    insert.run(
      productId,
      title.trim(),
      category.toLowerCase(),
      parseFloat(price),
      original_price ? parseFloat(original_price) : parseFloat(price) * 1.25,
      'sel-01',
      seller_name || 'Jaipur Heritage Blue Pottery',
      origin || 'Jaipur',
      state || 'Rajasthan',
      description || 'Handcrafted traditional artisan product.',
      'Created with ancestral techniques and local indigenous materials.',
      materials || 'Natural materials',
      dimensions || 'Standard size',
      'Handle with care.',
      image,
      galleryJson,
      5.0,
      1,
      1,
      10,
      1,
      1,
      'Artisan Uploaded'
    );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);

    return res.status(201).json({
      success: true,
      message: 'Product listed successfully on BharatBazaar!',
      product: {
        ...created,
        gallery: [image]
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories,
  getProducts,
  getProductById,
  createProduct
};
