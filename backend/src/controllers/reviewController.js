const { db } = require('../database/db');

// Get reviews for a product
function getProductReviews(req, res, next) {
  try {
    const { id } = req.params;
    const reviews = db.prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC').all(id);

    return res.json({
      success: true,
      total: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
}

// Add a review for a product (e.g. after delivery)
function addProductReview(req, res, next) {
  try {
    const { id } = req.params; // product_id
    const userId = req.userId || 'usr-demo-01';
    const { rating, comment, user_name } = req.body;

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5 || !comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5, and comment text is required.',
      });
    }

    const reviewId = 'rev-' + Date.now();
    const insert = db.prepare(`
      INSERT INTO reviews (id, product_id, user_id, user_name, rating, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    insert.run(
      reviewId,
      id,
      userId,
      user_name || 'BharatBazaar Patron',
      parseInt(rating, 10) || 5,
      comment.trim()
    );

    // Update product rating and reviews_count
    const stats = db.prepare(`
      SELECT count(*) as count, avg(rating) as avg_rating
      FROM reviews
      WHERE product_id = ?
    `).get(id);

    db.prepare(`
      UPDATE products
      SET reviews_count = ?, rating = round(?, 1)
      WHERE id = ?
    `).run(stats.count, stats.avg_rating || 5.0, id);

    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(reviewId);

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProductReviews,
  addProductReview,
};
