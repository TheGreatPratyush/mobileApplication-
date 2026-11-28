const app = require('./app');
const { initializeDatabase } = require('./database/db');

const PORT = process.env.PORT || 5001;

// Initialize database schema and initial seed data
try {
  initializeDatabase();
  console.log('✅ SQLite database initialized and seeded successfully.');
} catch (error) {
  console.error('❌ Database initialization failed:', error);
  process.exit(1);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 BharatBazaar Backend Server running on port ${PORT}`);
  console.log(`📍 Local URL: http://localhost:${PORT}`);
  console.log(`📍 Network URL: http://127.0.0.1:${PORT}`);
});
