const { createClient } = require('redis');
const { PrismaClient } = require('@prisma/client');

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const test = async () => {
  console.log('Testing Redis...');
  const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  console.log('Redis URL:', redisUrl);
  const redis = createClient({ url: redisUrl });
  redis.on('error', err => console.log('Redis error:', err));
  await redis.connect();
  console.log('Redis connected successfully! Ping:', await redis.ping());
  await redis.disconnect();

  console.log('Testing Postgres...');
  console.log('DB URL:', process.env.DATABASE_URL);
  const prisma = new PrismaClient();
  await prisma.$connect();
  console.log('Postgres connected successfully!');
  await prisma.$disconnect();

  console.log('All connections verified!');
  process.exit(0);
};

test().catch(err => {
  console.error('Connection failed:', err);
  process.exit(1);
});
