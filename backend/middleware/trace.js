const crypto = require('crypto');
const logger = require('../utils/logger');
const { httpRequestsTotal, httpRequestDurationSeconds } = require('../utils/metrics');

const requestTracer = (req, res, next) => {
  const correlationId = req.headers['x-correlation-id'] || req.headers['x-request-id'] || crypto.randomUUID();
  req.id = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  next();
};

const requestLogger = (req, res, next) => {
  if (req.originalUrl === '/metrics') {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`, {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration
    });
  });
  next();
};

const metricsMiddleware = (req, res, next) => {
  if (req.originalUrl === '/metrics') {
    return next();
  }

  const start = Date.now();
  res.on('finish', () => {
    const durationSeconds = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.originalUrl;
    const status = res.statusCode;

    httpRequestsTotal.inc({ method: req.method, route, status });
    httpRequestDurationSeconds.observe({ method: req.method, route, status }, durationSeconds);
  });
  next();
};

module.exports = {
  requestTracer,
  requestLogger,
  metricsMiddleware
};
