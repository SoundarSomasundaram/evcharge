require('dotenv').config();
const express = require('express');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Routes
app.use('/api', analyticsRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'EV Charging Analytics API',
    version: '1.0.0',
    endpoints: {
      'GET /api/health': 'Health check',
      'GET /api/session-summary': 'Session statistics (completed, cancelled, in-progress)',
      'GET /api/energy-analytics': 'Energy consumption metrics',
      'GET /api/station-analytics': 'Charging station usage statistics',
      'GET /api/user-analytics': 'User behavior and activity metrics',
      'GET /api/ai-insights': 'AI-generated insights based on data analysis',
      'GET /api/comprehensive-report': 'Complete analytics + AI insights in one call',
      'POST /api/ai-insights': 'Custom AI analysis',
    },
    docs: 'Visit /api/health for service status',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({
    success: false,
    error: err.message,
  });
});

// Start server (0.0.0.0 required for cloud hosts like Render)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║   EV Charging Analytics API                        ║
║   🚀 Server running on http://localhost:${PORT}     ║
║                                                    ║
║   📚 API Endpoints:                                ║
║   • GET  /api/session-summary                      ║
║   • GET  /api/energy-analytics                     ║
║   • GET  /api/station-analytics                    ║
║   • GET  /api/user-analytics                       ║
║   • GET  /api/ai-insights                          ║
║   • GET  /api/comprehensive-report                 ║
║   • GET  /api/health                               ║
║                                                    ║
║   🤖 AI Provider: Google Gemini                    ║
║   📊 Data Source: GetTruePower API                 ║
╚════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
