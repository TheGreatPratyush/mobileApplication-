const { db } = require('../database/db');

// Submit seller onboarding request
function onboardSeller(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const {
      business_name,
      contact_person,
      email,
      phone,
      state,
      district,
      city,
      address,
      seller_type,
      cluster_name,
      msme_reg_no,
      product_categories,
      description,
    } = req.body;

    if (!business_name || !contact_person || !email || !state || !cluster_name) {
      return res.status(400).json({
        success: false,
        message: 'Business name, contact person, email, state, and artisan cluster are required.',
      });
    }

    const verifId = 'verif-' + Date.now();
    const insert = db.prepare(`
      INSERT INTO seller_verifications (
        id, user_id, business_name, contact_person, email, phone, state, district,
        city, address, seller_type, cluster_name, msme_reg_no, product_categories,
        description, status, reviewer_notes, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Review', 'Awaiting review by Department of Posts Evaluator', CURRENT_TIMESTAMP)
    `);

    insert.run(
      verifId,
      userId,
      business_name.trim(),
      contact_person.trim(),
      email.trim(),
      phone ? phone.trim() : '+91 98765 00000',
      state.trim(),
      district ? district.trim() : '',
      city ? city.trim() : '',
      address ? address.trim() : '',
      seller_type || 'Artisan Cooperative',
      cluster_name.trim(),
      msme_reg_no ? msme_reg_no.trim() : 'N/A',
      JSON.stringify(product_categories || []),
      description ? description.trim() : ''
    );

    // Update user role to seller
    db.prepare("UPDATE users SET role = 'seller' WHERE id = ?").run(userId);

    const created = db.prepare('SELECT * FROM seller_verifications WHERE id = ?').get(verifId);

    return res.status(201).json({
      success: true,
      message: 'Artisan seller onboarding application submitted successfully!',
      verification: created,
    });
  } catch (error) {
    next(error);
  }
}

// Get seller status for current user
function getSellerStatus(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';

    // Check seller table
    const seller = db.prepare('SELECT * FROM sellers WHERE user_id = ?').get(userId);
    // Check verifications table
    const verification = db.prepare('SELECT * FROM seller_verifications WHERE user_id = ? ORDER BY submitted_at DESC').get(userId);

    return res.json({
      success: true,
      is_seller: !!seller || (verification && verification.status === 'Verified'),
      verification_status: seller ? seller.verification_status : (verification ? verification.status : 'Not Submitted'),
      seller,
      verification,
    });
  } catch (error) {
    next(error);
  }
}

// Seller Dashboard stats (products listed, orders, dispatch queue)
function getSellerDashboard(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const seller = db.prepare('SELECT * FROM sellers WHERE user_id = ?').get(userId) || db.prepare('SELECT * FROM sellers LIMIT 1').get();

    const products = db.prepare('SELECT * FROM products WHERE artisan_id = ?').all(seller.id);
    const orderItems = db.prepare(`
      SELECT oi.*, o.status as order_status, o.created_at, o.destination_country, o.tracking_number
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE oi.seller_name LIKE ? OR oi.product_id IN (SELECT id FROM products WHERE artisan_id = ?)
      ORDER BY o.created_at DESC
    `).all(`%${seller.name.split(' ')[0]}%`, seller.id);

    return res.json({
      success: true,
      seller,
      stats: {
        total_products: products.length,
        total_orders: orderItems.length,
        active_dispatches: orderItems.filter((i) => ['Confirmed', 'Processing', 'Shipped'].includes(i.order_status)).length,
        rating: seller.rating,
      },
      products,
      orders: orderItems,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  onboardSeller,
  getSellerStatus,
  getSellerDashboard,
};
