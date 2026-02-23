const express = require('express');
const cors = require('cors');
const WebSocket = require('ws');
const http = require('http');
require('dotenv').config();

const deploymentRoutes = require('./routes/deploymentRoutes');
const metricsRoutes = require('./routes/metricsRoutes');
const alertRoutes = require('./routes/alertRoutes');
const authRoutes = require('./routes/authRoutes');
const DeploymentService = require('./services/deploymentService');
const MetricsService = require('./services/metricsService');
const AlertService = require('./services/alertService');
const WebSocketService = require('./services/websocketService');
const AuthService = require('./services/authService');
const { authenticate } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Initialize services
const wsService = new WebSocketService(wss);
const alertService = new AlertService(wsService);
const metricsService = new MetricsService(wsService);
const deploymentService = new DeploymentService(metricsService, alertService, wsService);
const authService = new AuthService();

// Make services available to routes
app.locals.deploymentService = deploymentService;
app.locals.metricsService = metricsService;
app.locals.alertService = alertService;
app.locals.authService = authService;

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);

// Protected routes (authentication required)
app.use('/api/deployments', authenticate(authService), deploymentRoutes);
app.use('/api/metrics', authenticate(authService), metricsRoutes);
app.use('/api/alerts', authenticate(authService), alertRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// WebSocket connection handling
wsService.initialize();

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server running`);
  console.log(`🎯 Canary deployment system ready`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
