const client = require('prom-client');

// Collect default metrics (CPU, memory, garbage collection, etc.)
client.collectDefaultMetrics({ register: client.register });

// HTTP Requests total counter
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests processed',
  labelNames: ['method', 'route', 'status']
});

// HTTP Request Duration histogram
const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 1.5, 2, 5, 10]
});

// Database Query Duration gauge
const dbQueryDurationSeconds = new client.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Database query execution duration in seconds',
  labelNames: ['operation']
});

module.exports = {
  register: client.register,
  httpRequestsTotal,
  httpRequestDurationSeconds,
  dbQueryDurationSeconds
};
