function errorHandler(err, req, res, next) {
  console.error('API Error:', err.message || err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'An unexpected server error occurred',
    error: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
}

module.exports = errorHandler;
