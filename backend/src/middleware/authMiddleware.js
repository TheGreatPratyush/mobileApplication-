const { db } = require('../database/db');

// Authentication middleware for academic evaluation & demo
// Resolves user from Bearer token / header or falls back to demo buyer
function authenticate(req, res, next) {
  let userId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    userId = authHeader.split(' ')[1];
  } else if (req.headers['x-user-id']) {
    userId = req.headers['x-user-id'];
  }

  if (userId) {
    const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(userId);
    if (user) {
      req.userId = user.id;
      req.user = user;
      req.userRole = user.role;
      return next();
    }
  }

  // Fallback to demo buyer if unauthenticated for friendly demo evaluation flow
  const defaultUser = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get('usr-demo-01');
  req.userId = defaultUser ? defaultUser.id : 'usr-demo-01';
  req.user = defaultUser || { id: 'usr-demo-01', name: 'Priya Sharma', role: 'buyer' };
  req.userRole = req.user.role;
  next();
}

// Role-based authorization guard
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Action requires one of [${allowedRoles.join(', ')}] role(s). Current user role is '${req.user ? req.user.role : 'unauthenticated'}'.`,
      });
    }
    next();
  };
}

module.exports = {
  authenticate,
  requireRole,
};
