const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { connectRedis } = require('../utils/redis');

const prisma = new PrismaClient();

// Liveness Probe: Express application responds
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Readiness Probe: External systems (PostgreSQL, Redis) are online and connected
router.get('/ready', async (req, res) => {
  const details = {
    database: 'DOWN',
    redis: 'DOWN',
    timestamp: new Date().toISOString()
  };

  let isHealthy = true;

  // 1. Verify PostgreSQL DB connection
  try {
    await prisma.$queryRaw`SELECT 1`;
    details.database = 'UP';
  } catch (dbErr) {
    details.database = `DOWN: ${dbErr.message}`;
    isHealthy = false;
  }

  // 2. Verify Redis cache connection
  try {
    const redis = await connectRedis();
    const pingResponse = await redis.ping();
    if (pingResponse === 'PONG') {
      details.redis = 'UP';
    } else {
      details.redis = `DOWN: unexpected ping response: ${pingResponse}`;
      isHealthy = false;
    }
  } catch (redisErr) {
    details.redis = `DOWN: ${redisErr.message}`;
    isHealthy = false;
  }

  if (isHealthy) {
    res.status(200).json({
      status: 'READY',
      checks: details
    });
  } else {
    res.status(503).json({
      status: 'NOT_READY',
      checks: details
    });
  }
});

module.exports = router;
