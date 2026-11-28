const { db } = require('../database/db');

// Register a new user
function register(req, res, next) {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    // Check existing email
    const existing = db.prepare('SELECT id FROM users WHERE lower(email) = lower(?)').get(email.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const userId = 'usr-' + Date.now();
    const insert = db.prepare(`
      INSERT INTO users (id, name, email, password, phone, address, role)
      VALUES (?, ?, ?, ?, ?, ?, 'buyer')
    `);

    insert.run(
      userId,
      name.trim(),
      email.trim().toLowerCase(),
      password,
      phone ? phone.trim() : '+91 98765 00000',
      address ? address.trim() : 'India',
    );

    const user = db.prepare('SELECT id, name, email, phone, address, role FROM users WHERE id = ?').get(userId);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token: userId,
      user
    });
  } catch (error) {
    next(error);
  }
}

// Login
function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const user = db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email.trim());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Direct password match for academic demo
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role
    };

    return res.json({
      success: true,
      message: 'Login successful!',
      token: user.id,
      user: safeUser
    });
  } catch (error) {
    next(error);
  }
}

// Get current user profile
function getMe(req, res, next) {
  try {
    const userId = req.userId || 'usr-demo-01';
    const user = db.prepare('SELECT id, name, email, phone, address, role FROM users WHERE id = ?').get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.'
      });
    }

    return res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe
};
