const logger = require('./logger');

// 404 handler
const notFoundHandler = (req, res, next) => {
  logger.warn(`Route not found: ${req.method} ${req.originalUrl}`, {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });
  res.status(404).json({
    status: 'error',
    code: 404,
    message: `Route ${req.originalUrl} not found`
  });
};

// Global error handler
const globalErrorHandler = (err, req, res, next) => {
  logger.error('Unhandled error occurred', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl
  });

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'error',
    code: statusCode,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message
  });
};

module.exports = { notFoundHandler, globalErrorHandler };
