// ═══════════════════════════════════════════════════════════════
//  ALERT ENGINE — Intelligent incident detection & alerting
//  Monitors CPU, memory, latency thresholds and logs incidents
// ═══════════════════════════════════════════════════════════════

const os = require('os');
const logger = require('../middleware/logger');

// In-memory alert store (latest 100 alerts)
const MAX_ALERTS = 100;
const alerts = [];

/**
 * Add a new alert to the store
 * Called by other controllers when thresholds are breached
 */
const addAlert = (alert) => {
  const entry = {
    id: `ALR-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    severity: alert.severity || 'info',     // info | warning | critical
    type: alert.type || 'system',           // cpu | memory | crash | performance | system
    title: alert.title || 'System Alert',
    message: alert.message || '',
    source: alert.source || 'alert-engine',
    timestamp: new Date().toISOString(),
    acknowledged: false
  };

  alerts.unshift(entry);

  // Keep only latest MAX_ALERTS
  if (alerts.length > MAX_ALERTS) {
    alerts.length = MAX_ALERTS;
  }

  // Log to CloudWatch via winston
  const logLevel = entry.severity === 'critical' ? 'error' :
                   entry.severity === 'warning' ? 'warn' : 'info';

  logger[logLevel](`ALERT [${entry.severity.toUpperCase()}]: ${entry.title}`, {
    event: 'alert_generated',
    alertId: entry.id,
    severity: entry.severity,
    type: entry.type,
    message: entry.message,
    source: entry.source,
    service: process.env.APP_NAME || 'selfheal-cloud'
  });

  return entry;
};

/**
 * Run periodic system health checks and generate alerts automatically
 */
const runHealthCheck = () => {
  const cpuCount = os.cpus().length;
  const loadAvg = os.loadavg();
  const cpuUsage = Math.min(100, Math.round((loadAvg[0] / cpuCount) * 100));

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const memUsage = Math.round(((totalMem - freeMem) / totalMem) * 100);

  // CPU threshold check
  if (cpuUsage > 80) {
    addAlert({
      severity: 'warning',
      type: 'cpu',
      title: 'High CPU Utilization',
      message: `CPU usage at ${cpuUsage}% — exceeds 80% threshold`,
      source: 'health-monitor'
    });
  }

  // Memory threshold check
  if (memUsage > 85) {
    addAlert({
      severity: 'critical',
      type: 'memory',
      title: 'Critical Memory Usage',
      message: `Memory usage at ${memUsage}% — exceeds 85% threshold`,
      source: 'health-monitor'
    });
  } else if (memUsage > 70) {
    addAlert({
      severity: 'warning',
      type: 'memory',
      title: 'Elevated Memory Usage',
      message: `Memory usage at ${memUsage}% — approaching threshold`,
      source: 'health-monitor'
    });
  }
};

// Run health checks every 30 seconds
setInterval(runHealthCheck, 30000);

// Run initial check after 5 seconds
setTimeout(runHealthCheck, 5000);

/**
 * GET /alerts
 * Returns all alerts with optional filtering
 * Query params: ?severity=critical&type=cpu&limit=20
 */
const getAlerts = (req, res) => {
  let filtered = [...alerts];

  // Filter by severity
  if (req.query.severity) {
    filtered = filtered.filter(a => a.severity === req.query.severity);
  }

  // Filter by type
  if (req.query.type) {
    filtered = filtered.filter(a => a.type === req.query.type);
  }

  // Limit results
  const limit = parseInt(req.query.limit) || 50;
  filtered = filtered.slice(0, limit);

  const summary = {
    critical: alerts.filter(a => a.severity === 'critical').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    info: alerts.filter(a => a.severity === 'info').length
  };

  res.status(200).json({
    totalAlerts: alerts.length,
    filtered: filtered.length,
    summary,
    alerts: filtered,
    timestamp: new Date().toISOString()
  });
};

/**
 * DELETE /alerts
 * Clears all alerts
 */
const clearAlerts = (req, res) => {
  const count = alerts.length;
  alerts.length = 0;

  logger.info('All alerts cleared', {
    event: 'alerts_cleared',
    clearedCount: count,
    service: process.env.APP_NAME || 'selfheal-cloud'
  });

  res.status(200).json({
    status: 'cleared',
    clearedCount: count,
    timestamp: new Date().toISOString()
  });
};

module.exports = { getAlerts, clearAlerts, addAlert };
