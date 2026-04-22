// ═══════════════════════════════════════════════════════════════
//  SELFHEAL-CLOUD — Production Server
//  Self-Healing Monitoring Platform with Incident Detection
// ═══════════════════════════════════════════════════════════════

const express = require('express');
const path = require('path');
const logger = require('./src/middleware/logger');
const { notFoundHandler, globalErrorHandler } = require('./src/middleware/errorHandler');
const routes = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    };

    if (res.statusCode >= 400) {
      logger.warn('Request completed with error', logData);
    } else if (req.originalUrl !== '/health') {
      // Skip health check logs to reduce noise
      logger.info('Request completed', logData);
    }
  });
  next();
});

// ─── Static Files ───
app.use(express.static(path.join(__dirname, 'public')));

// ─── Routes ───
app.use('/', routes);

// ─── Error Handling ───
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ─── Start Server ───
const server = app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 SelfHeal-Cloud server started`, {
    event: 'server_start',
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    pid: process.pid,
    service: process.env.APP_NAME || 'selfheal-cloud'
  });
});

// ─── Graceful Shutdown ───
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received — starting graceful shutdown`, {
    event: 'graceful_shutdown',
    signal,
    service: process.env.APP_NAME || 'selfheal-cloud'
  });

  server.close(() => {
    logger.info('HTTP server closed — all connections drained', {
      event: 'server_closed',
      service: process.env.APP_NAME || 'selfheal-cloud'
    });
    process.exit(0);
  });

  // Force shutdown after 30 seconds if connections won't drain
  setTimeout(() => {
    logger.error('Forced shutdown — connections did not drain in time', {
      event: 'forced_shutdown',
      service: process.env.APP_NAME || 'selfheal-cloud'
    });
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// ─── Unhandled Error Safety Nets ───
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION — process will exit', {
    event: 'uncaught_exception',
    error: err.message,
    stack: err.stack,
    service: process.env.APP_NAME || 'selfheal-cloud'
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION', {
    event: 'unhandled_rejection',
    reason: reason?.message || String(reason),
    service: process.env.APP_NAME || 'selfheal-cloud'
  });
});

module.exports = app;
