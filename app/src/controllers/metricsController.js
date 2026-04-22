// ═══════════════════════════════════════════════════════════════
//  SYSTEM METRICS ENGINE — Real-time system resource monitoring
//  Exposes CPU load, memory usage, uptime, hostname, environment
// ═══════════════════════════════════════════════════════════════

const os = require('os');
const logger = require('../middleware/logger');

const startTime = Date.now();

/**
 * GET /metrics
 * Returns comprehensive system metrics for the monitoring dashboard
 */
const getMetrics = (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const hours = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = uptimeSeconds % 60;

  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const memUsagePercent = Math.round((usedMem / totalMem) * 100);

  // Calculate CPU usage from load averages
  const cpuCount = os.cpus().length;
  const loadAvg = os.loadavg();
  const cpuUsagePercent = Math.min(100, Math.round((loadAvg[0] / cpuCount) * 100));

  const metrics = {
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptime: {
      formatted: `${hours}h ${minutes}m ${seconds}s`,
      seconds: uptimeSeconds,
      startedAt: new Date(startTime).toISOString()
    },
    cpu: {
      cores: cpuCount,
      model: os.cpus()[0]?.model || 'Unknown',
      usagePercent: cpuUsagePercent,
      loadAverage: {
        '1min': loadAvg[0].toFixed(2),
        '5min': loadAvg[1].toFixed(2),
        '15min': loadAvg[2].toFixed(2)
      }
    },
    memory: {
      totalMB: Math.round(totalMem / 1024 / 1024),
      usedMB: Math.round(usedMem / 1024 / 1024),
      freeMB: Math.round(freeMem / 1024 / 1024),
      usagePercent: memUsagePercent
    },
    host: {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version
    },
    environment: process.env.NODE_ENV || 'development',
    service: process.env.APP_NAME || 'selfheal-cloud'
  };

  logger.info('Metrics collected', {
    event: 'metrics_request',
    cpuUsage: cpuUsagePercent,
    memUsage: memUsagePercent
  });

  res.status(200).json(metrics);
};

module.exports = { getMetrics };
