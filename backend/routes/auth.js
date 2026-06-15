const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { connectRedis } = require('../utils/redis');

const prisma = new PrismaClient();
const { JWT_SECRET, JWT_REFRESH_SECRET, verifyRefreshToken } = require('../utils/jwtRotation');

// Helper for failed login lockout
const handleFailedLogin = async (redis, email) => {
  const failedAttemptsKey = `failed_attempts:${email}`;
  const currentAttempts = await redis.incr(failedAttemptsKey);
  if (currentAttempts === 1) {
    await redis.expire(failedAttemptsKey, 900); // 15 mins
  }
  if (currentAttempts >= 5) {
    const lockoutKey = `lockout:${email}`;
    await redis.set(lockoutKey, 'locked', { EX: 900 }); // 15 mins
    await redis.del(failedAttemptsKey);
  }
};

// Register User
router.post('/register', async (req, res) => {
  const { name, email, password, role, tenantId } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Missing required registration parameters' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role || 'WAITER',
        tenantId: tenantId || null
      }
    });

    // Strip password hash from response
    const { passwordHash: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: 'Failed to create user account' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const redis = await connectRedis();
    const lockoutKey = `lockout:${email}`;
    const isLocked = await redis.get(lockoutKey);
    if (isLocked) {
      return res.status(403).json({ error: 'Account is locked out due to multiple failed login attempts. Please try again in 15 minutes.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      await handleFailedLogin(redis, email);
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      await handleFailedLogin(redis, email);
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    // Success: Clear failed attempts and lockouts
    await redis.del(`failed_attempts:${email}`);
    await redis.del(lockoutKey);

    // Generate JWT & Refresh Tokens
    const tokenPayload = { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
    const accessToken = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: '7d' });

    // Store refresh token in Redis
    const refreshKey = `refresh_token:${user.id}:${refreshToken}`;
    await redis.set(refreshKey, 'active', { EX: 7 * 24 * 60 * 60 }); // 7 days in seconds

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: 'Authentication request failed' });
  }
});

// Refresh Token with Rotation & Reuse Detection
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token required' });
  }

  try {
    const redis = await connectRedis();
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(403).json({ error: 'Invalid refresh token' });
    }

    const userId = decoded.id;
    const refreshKey = `refresh_token:${userId}:${refreshToken}`;
    const tokenStatus = await redis.get(refreshKey);

    if (!tokenStatus) {
      // Refresh token is not in Redis. This implies reuse or revocation.
      // Revoke all active sessions for this user.
      const pattern = `refresh_token:${userId}:*`;
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(keys);
      }
      return res.status(403).json({ error: 'Refresh token reuse detected. All sessions revoked.' });
    }

    // Rotate token: delete old one
    await redis.del(refreshKey);

    const tokenPayload = { id: decoded.id, email: decoded.email, role: decoded.role, tenantId: decoded.tenantId };
    const newAccessToken = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' });
    const newRefreshToken = jwt.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: '7d' });

    // Store new refresh token
    const newRefreshKey = `refresh_token:${userId}:${newRefreshToken}`;
    await redis.set(newRefreshKey, 'active', { EX: 7 * 24 * 60 * 60 });

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(500).json({ error: 'Refresh request failed' });
  }
});

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        tenantId: true,
        createdAt: true
      }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve profile data' });
  }
});

// Logout User
router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    try {
      const decoded = jwt.decode(refreshToken);
      if (decoded && decoded.id) {
        const redis = await connectRedis();
        const refreshKey = `refresh_token:${decoded.id}:${refreshToken}`;
        await redis.del(refreshKey);
      }
    } catch (err) {
      console.error('Logout revocation error:', err);
    }
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
