const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireManager } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');
const { connectRedis } = require('../utils/redis');

const prisma = new PrismaClient();

// Helper to fetch dashboard metrics
async function getDashboardData(tenantId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 1. Revenue today
  const revenueTodayAggregation = await prisma.order.aggregate({
    where: {
      tenantId,
      status: 'SERVED',
      createdAt: { gte: today }
    },
    _sum: { total: true }
  });
  const revenueToday = revenueTodayAggregation._sum.total || 0;

  // 2. Orders today count
  const ordersTodayCount = await prisma.order.count({
    where: {
      tenantId,
      createdAt: { gte: today }
    }
  });

  // 3. Pending orders count
  const pendingOrdersCount = await prisma.order.count({
    where: {
      tenantId,
      status: { in: ['PENDING', 'ACCEPTED', 'PREPARING', 'READY'] }
    }
  });

  // 4. Completed orders count
  const completedOrdersCount = await prisma.order.count({
    where: {
      tenantId,
      status: 'SERVED'
    }
  });

  // 5. Customer count today (estimate using order count today)
  const customerCountToday = await prisma.order.count({
    where: {
      tenantId,
      createdAt: { gte: today }
    }
  });

  // 6. Top selling items
  const topSellingGroup = await prisma.orderItem.groupBy({
    by: ['menuItemId'],
    where: {
      order: {
        tenantId,
        status: 'SERVED'
      }
    },
    _sum: { quantity: true },
    orderBy: {
      _sum: { quantity: 'desc' }
    },
    take: 4
  });

  let topSellingItems = [];
  if (topSellingGroup.length > 0) {
    const itemIds = topSellingGroup.map(g => g.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: itemIds } },
      select: { id: true, name: true }
    });
    topSellingItems = topSellingGroup.map(g => {
      const item = menuItems.find(m => m.id === g.menuItemId);
      return {
        name: item ? item.name : 'Unknown Item',
        quantity: g._sum.quantity || 0
      };
    });
  }

  return {
    revenueToday: parseFloat(revenueToday.toFixed(2)),
    ordersTodayCount,
    pendingOrdersCount,
    completedOrdersCount,
    customerCountToday,
    topSellingItems
  };
}

// Get analytics stats - legacy base route (Protected - Manager only)
router.get('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const cacheKey = `analytics:${req.tenantId}:dashboard`;
  try {
    const redis = await connectRedis();
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }
  } catch (cacheErr) {
    console.warn("Redis analytics cache read failed:", cacheErr.message);
  }

  try {
    const result = await getDashboardData(req.tenantId);
    try {
      const redis = await connectRedis();
      await redis.set(cacheKey, JSON.stringify(result), { EX: 300 });
    } catch (cacheErr) {
      console.warn("Redis analytics cache write failed:", cacheErr.message);
    }
    res.json(result);
  } catch (err) {
    console.error("Legacy analytics route error:", err);
    res.status(500).json({ error: 'Failed to aggregate analytics' });
  }
});

// GET /dashboard (Protected - Manager only)
router.get('/dashboard', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const cacheKey = `analytics:${req.tenantId}:dashboard`;
  try {
    const redis = await connectRedis();
    const cachedData = await redis.get(cacheKey);
    if (cachedData) {
      return res.json(JSON.parse(cachedData));
    }
  } catch (cacheErr) {
    console.warn("Redis analytics cache read failed:", cacheErr.message);
  }

  try {
    const result = await getDashboardData(req.tenantId);
    try {
      const redis = await connectRedis();
      await redis.set(cacheKey, JSON.stringify(result), { EX: 300 });
    } catch (cacheErr) {
      console.warn("Redis analytics cache write failed:", cacheErr.message);
    }
    res.json(result);
  } catch (err) {
    console.error("Dashboard analytics error:", err);
    res.status(500).json({ error: 'Failed to aggregate dashboard analytics' });
  }
});

// GET /revenue (Protected - Manager only)
router.get('/revenue', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const totalRevenueAggregation = await prisma.order.aggregate({
      where: {
        tenantId: req.tenantId,
        status: 'SERVED'
      },
      _sum: { total: true }
    });
    const totalRevenue = totalRevenueAggregation._sum.total || 0;

    // Last 7 days daily history
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentOrders = await prisma.order.findMany({
      where: {
        tenantId: req.tenantId,
        status: 'SERVED',
        createdAt: { gte: sevenDaysAgo }
      },
      select: { total: true, createdAt: true }
    });

    const dailyRevenue = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dailyRevenue[dateStr] = 0;
    }

    recentOrders.forEach(o => {
      const dateStr = o.createdAt.toISOString().split('T')[0];
      if (dailyRevenue[dateStr] !== undefined) {
        dailyRevenue[dateStr] += o.total;
      }
    });

    const revenueHistory = Object.keys(dailyRevenue).map(date => ({
      date,
      amount: parseFloat(dailyRevenue[date].toFixed(2))
    })).reverse();

    res.json({
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      revenueHistory
    });
  } catch (err) {
    console.error("Revenue analytics error:", err);
    res.status(500).json({ error: 'Failed to aggregate revenue analytics' });
  }
});

// GET /customers (Protected - Manager only)
router.get('/customers', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const orderStats = await prisma.order.aggregate({
      where: {
        tenantId: req.tenantId,
        status: 'SERVED'
      },
      _count: { id: true },
      _avg: { total: true }
    });

    res.json({
      totalCustomersEstimate: orderStats._count.id,
      averageOrderValue: parseFloat((orderStats._avg.total || 0).toFixed(2))
    });
  } catch (err) {
    console.error("Customer analytics error:", err);
    res.status(500).json({ error: 'Failed to aggregate customer analytics' });
  }
});

// GET /orders (Protected - Manager only)
router.get('/orders', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const totalOrders = await prisma.order.count({
      where: { tenantId: req.tenantId }
    });
    const completedOrders = await prisma.order.count({
      where: { tenantId: req.tenantId, status: 'SERVED' }
    });
    const cancelledOrders = await prisma.order.count({
      where: { tenantId: req.tenantId, status: 'CANCELLED' }
    });

    res.json({
      totalOrders,
      completedOrders,
      cancelledOrders
    });
  } catch (err) {
    console.error("Orders analytics error:", err);
    res.status(500).json({ error: 'Failed to aggregate orders analytics' });
  }
});

module.exports = router;
