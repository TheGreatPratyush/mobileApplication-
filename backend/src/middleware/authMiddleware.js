// Simple authentication middleware for academic demo
// Allows token-based bearer auth or fallback to demo user
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    // In our student demo, token can be encoded or simple userId
    req.userId = token;
    return next();
  }
  
  // Also support custom header or default to demo user for simple testing
  const customUserId = req.headers['x-user-id'];
  if (customUserId) {
    req.userId = customUserId;
    return next();
  }

  // Fallback to demo user if unauthenticated for friendly demo experience
  req.userId = 'usr-demo-01';
  next();
}

module.exports = {
  authenticate
};
