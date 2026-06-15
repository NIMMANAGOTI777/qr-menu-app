const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'qr-cafe-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, stack, requestId }) => {
          const reqIdStr = requestId ? ` [ReqID: ${requestId}]` : '';
          return `${timestamp} [${level}]${reqIdStr}: ${stack || message}`;
        })
      )
    })
  ]
});

module.exports = logger;
