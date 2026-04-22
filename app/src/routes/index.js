// ═══════════════════════════════════════════════════════════════
//  ROUTE REGISTRY — All application routes
//  Health · Metrics · Alerts · Failure Simulation · Dashboard
// ═══════════════════════════════════════════════════════════════

const express = require('express');
const router = express.Router();

// Controllers
const { getHealth } = require('../controllers/healthController');
const { getHomePage, getApiInfo, getStatus } = require('../controllers/homeController');
const { getMetrics } = require('../controllers/metricsController');
const { getAlerts, clearAlerts } = require('../controllers/alertController');
const { simulateCrash, simulateDelay, simulateMemoryLeak } = require('../controllers/failureController');

// ─── Dashboard (serves index.html) ───
router.get('/', getHomePage);

// ─── Health check endpoint (used by ALB target group) ───
router.get('/health', getHealth);

// ─── System Metrics ───
router.get('/metrics', getMetrics);

// ─── Alert Engine ───
router.get('/alerts', getAlerts);
router.delete('/alerts', clearAlerts);

// ─── Failure Simulation (Self-Healing Demos) ───
router.get('/simulate/crash', simulateCrash);
router.get('/simulate/delay', simulateDelay);
router.get('/simulate/memory-leak', simulateMemoryLeak);

// ─── API Endpoints ───
router.get('/api/info', getApiInfo);
router.get('/api/status', getStatus);

module.exports = router;
