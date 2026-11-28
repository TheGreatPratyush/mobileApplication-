const { db } = require('../database/db');

// List pending seller verification applications
function getPendingSellers(req, res, next) {
  try {
    const pending = db.prepare(`
      SELECT * FROM seller_verifications
      ORDER BY submitted_at DESC
    `).all();

    return res.json({
      success: true,
      total: pending.length,
      verifications: pending,
    });
  } catch (error) {
    next(error);
  }
}

// Approve or reject seller application
function verifySeller(req, res, next) {
  try {
    const { id } = req.params;
    const { status, reviewer_notes } = req.body; // 'Verified' | 'Rejected'

    if (!['Verified', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Verified or Rejected.',
      });
    }

    const verif = db.prepare('SELECT * FROM seller_verifications WHERE id = ?').get(id);
    if (!verif) {
      return res.status(404).json({
        success: false,
        message: 'Seller verification application not found.',
      });
    }

    // Update verification record
    db.prepare(`
      UPDATE seller_verifications
      SET status = ?, reviewer_notes = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, reviewer_notes || `Marked as ${status} by Department of Posts Evaluator`, id);

    // If verified, ensure seller entry exists and verified flag is set
    if (status === 'Verified') {
      const existingSeller = db.prepare('SELECT id FROM sellers WHERE user_id = ?').get(verif.user_id);
      if (existingSeller) {
        db.prepare("UPDATE sellers SET verified = 1, verification_status = 'Verified' WHERE id = ?").run(existingSeller.id);
      } else {
        const sellerId = 'sel-' + Date.now();
        db.prepare(`
          INSERT INTO sellers (
            id, user_id, name, craft, region, state, rating, verified, verification_status,
            bio, avatar, phone, email, msme_number
          ) VALUES (?, ?, ?, ?, ?, ?, 5.0, 1, 'Verified', ?, ?, ?, ?, ?)
        `).run(
          sellerId,
          verif.user_id,
          verif.business_name,
          verif.cluster_name,
          verif.city || verif.state,
          verif.state,
          verif.description || 'Verified artisan producer',
          'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
          verif.phone,
          verif.email,
          verif.msme_reg_no
        );
      }
    }

    const updated = db.prepare('SELECT * FROM seller_verifications WHERE id = ?').get(id);

    return res.json({
      success: true,
      message: `Seller status updated to ${status}.`,
      verification: updated,
    });
  } catch (error) {
    next(error);
  }
}

// Get diaspora buyer segments & international export analytics
function getBuyerSegments(req, res, next) {
  try {
    const segments = db.prepare('SELECT * FROM buyer_segments').all();
    const orderMetrics = db.prepare(`
      SELECT 
        count(*) as total_orders,
        sum(total) as gross_merchandise_val,
        count(DISTINCT destination_country) as active_countries,
        count(DISTINCT user_id) as total_patrons
      FROM orders
    `).get();

    const countryBreakdown = db.prepare(`
      SELECT destination_country, count(*) as order_count, sum(total) as total_val
      FROM orders
      GROUP BY destination_country
      ORDER BY order_count DESC
    `).all();

    return res.json({
      success: true,
      overview: {
        total_orders: orderMetrics.total_orders,
        gross_merchandise_val: orderMetrics.gross_merchandise_val || 0,
        active_countries: orderMetrics.active_countries,
        total_patrons: orderMetrics.total_patrons,
        postal_network: 'India Post International Air Parcel & EMS Network (219 Countries)',
      },
      segments,
      country_breakdown: countryBreakdown,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPendingSellers,
  verifySeller,
  getBuyerSegments,
};
