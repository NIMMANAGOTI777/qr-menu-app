const { createClient } = require('redis');

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const redisClient = createClient({ url: redisUrl });

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err.message);
});

let isConnected = false;
const connectRedis = async () => {
  if (!isConnected) {
    try {
      await redisClient.connect();
      isConnected = true;
      console.log('Shared Redis Client connected successfully');
    } catch (err) {
      console.error('Failed to connect to Redis:', err.message);
    }
  }
  return redisClient;
};

module.exports = {
  redisClient,
  connectRedis
};
