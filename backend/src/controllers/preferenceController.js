const { db } = require('../database/db');
const { getIntelligentRecommendations } = require('../services/recommendationEngine');

// Get buyer preferences
function getPreferences(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    let pref = db.prepare('SELECT * FROM buyer_preferences WHERE user_id = ?').get(userId);

    if (!pref) {
      // Return defaults
      pref = {
        user_id: userId,
        destination_country: 'United States',
        preferred_categories: JSON.stringify(['puja-samagri', 'handicrafts']),
        preferred_regions: JSON.stringify(['kumartuli', 'santiniketan', 'joynagar']),
        festival_interests: JSON.stringify(['durga-puja', 'diwali']),
        wedding_interests: 1,
        budget_range: 'mid',
        notifications_enabled: 1,
      };
    }

    return res.json({
      success: true,
      preferences: {
        ...pref,
        preferred_categories: pref.preferred_categories ? JSON.parse(pref.preferred_categories) : [],
        preferred_regions: pref.preferred_regions ? JSON.parse(pref.preferred_regions) : [],
        festival_interests: pref.festival_interests ? JSON.parse(pref.festival_interests) : [],
      },
    });
  } catch (error) {
    next(error);
  }
}

// Update buyer preferences
function updatePreferences(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const {
      destination_country,
      preferred_categories,
      preferred_regions,
      festival_interests,
      wedding_interests,
      budget_range,
      notifications_enabled,
    } = req.body;

    const upsert = db.prepare(`
      INSERT INTO buyer_preferences (
        user_id, destination_country, preferred_categories, preferred_regions,
        festival_interests, wedding_interests, budget_range, notifications_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET
        destination_country = excluded.destination_country,
        preferred_categories = excluded.preferred_categories,
        preferred_regions = excluded.preferred_regions,
        festival_interests = excluded.festival_interests,
        wedding_interests = excluded.wedding_interests,
        budget_range = excluded.budget_range,
        notifications_enabled = excluded.notifications_enabled,
        updated_at = CURRENT_TIMESTAMP
    `);

    upsert.run(
      userId,
      destination_country || 'United States',
      JSON.stringify(preferred_categories || []),
      JSON.stringify(preferred_regions || []),
      JSON.stringify(festival_interests || []),
      wedding_interests ? 1 : 0,
      budget_range || 'mid',
      notifications_enabled !== undefined ? (notifications_enabled ? 1 : 0) : 1
    );

    // Also update country on user table
    if (destination_country) {
      db.prepare('UPDATE users SET country = ? WHERE id = ?').run(destination_country, userId);
    }

    const updated = db.prepare('SELECT * FROM buyer_preferences WHERE user_id = ?').get(userId);

    return res.json({
      success: true,
      message: 'Preferences updated successfully!',
      preferences: {
        ...updated,
        preferred_categories: JSON.parse(updated.preferred_categories || '[]'),
        preferred_regions: JSON.parse(updated.preferred_regions || '[]'),
        festival_interests: JSON.parse(updated.festival_interests || '[]'),
      },
    });
  } catch (error) {
    next(error);
  }
}

// Get intelligent recommendations for user
function getRecommendations(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const result = getIntelligentRecommendations(userId);
    return res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPreferences,
  updatePreferences,
  getRecommendations,
};
