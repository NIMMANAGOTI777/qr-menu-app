const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireWaiter, requireKitchen } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');
const { 
  emitOrderCreated, 
  emitOrderAccepted, 
  emitOrderPreparing, 
  emitOrderReady, 
  emitOrderServed 
} = require('../utils/socket');
const { checkOrderLimit, incrementOrderMetric } = require('../middleware/subscription');

const prisma = new PrismaClient();

// Get Orders for Restaurant (Protected - Staff level)
router.get('/', authenticateToken, tenantIsolation, requireWaiter(), async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { tenantId: req.tenantId },
      include: {
        table: true,
        items: {
          include: { menuItem: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

// Create Order (Public for Customers - Tenant aware)
router.post('/', tenantIsolation, checkOrderLimit, async (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  // Resolve table number from headers, query parameters, or request body
  const rawTableNo = req.headers['x-table-number'] || req.query.t || req.body.tableNo || req.body.tableNumber;
  let resolvedTable = null;

  try {
    if (rawTableNo) {
      const cleanNo = String(rawTableNo).trim();
      // Try to match directly
      resolvedTable = await prisma.table.findFirst({
        where: {
          tenantId: req.tenantId,
          tableNumber: {
            equals: cleanNo,
            mode: 'insensitive'
          }
        }
      });

      if (!resolvedTable) {
        // Try to match with "Table " prefix if it was just a number, or vice-versa
        const altNo = cleanNo.toLowerCase().startsWith('table ') ? cleanNo.slice(6).trim() : `Table ${cleanNo}`;
        resolvedTable = await prisma.table.findFirst({
          where: {
            tenantId: req.tenantId,
            tableNumber: {
              equals: altNo,
              mode: 'insensitive'
            }
          }
        });
      }
    } else if (req.body.tableId) {
      // Fallback if tableId was provided directly
      resolvedTable = await prisma.table.findUnique({
        where: { id: req.body.tableId }
      });
    }

    // Reject invalid table numbers
    if (!resolvedTable || resolvedTable.tenantId !== req.tenantId) {
      return res.status(400).json({ error: 'Invalid table' });
    }

    const tableId = resolvedTable.id;

    // Build order items and calculate totals
    const orderItemsData = [];
    let subtotal = 0;

    for (const item of items) {
      const dbItem = await prisma.menuItem.findUnique({ where: { id: item.menuItemId } });
      if (!dbItem || dbItem.tenantId !== req.tenantId || !dbItem.available) {
        return res.status(400).json({ error: `Item ${item.menuItemId} is not available` });
      }
      subtotal += dbItem.price * item.quantity;
      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: dbItem.price
      });
    }

    const tax = parseFloat((subtotal * 0.08).toFixed(2));
    const total = parseFloat((subtotal + tax).toFixed(2));

    // Transaction write
    const newOrder = await prisma.order.create({
      data: {
        tenantId: req.tenantId,
        tableId,
        status: 'PENDING',
        subtotal: parseFloat(subtotal.toFixed(2)),
        tax,
        total,
        items: {
          create: orderItemsData
        }
      },
      include: {
        table: true,
        items: {
          include: { menuItem: true }
        }
      }
    });

    // Socket notify to kitchen
    emitOrderCreated(req.tenantId, newOrder);

    // Evict analytics dashboard cache
    try {
      const { connectRedis } = require('../utils/redis');
      const redis = await connectRedis();
      await redis.del(`analytics:${req.tenantId}:dashboard`);
    } catch (cacheErr) {
      console.warn("Failed to evict analytics cache:", cacheErr.message);
    }

    // Increment usage metric
    await incrementOrderMetric(req.tenantId);

    res.status(201).json(newOrder);
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// Get Single Order (Public/Customer order tracking)
router.get('/:id', async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        table: true,
        items: {
          include: { menuItem: true }
        }
      }
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    console.error("Fetch order error:", err);
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

// Update Order Status (Protected - Kitchen/Waiter/Manager level)
router.patch('/:id/status', authenticateToken, tenantIsolation, requireKitchen(), async (req, res) => {
  const { status } = req.body; // PENDING, ACCEPTED, PREPARING, READY, SERVED, CANCELLED

  if (!status) {
    return res.status(400).json({ error: 'Status required' });
  }

  try {
    const existing = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        table: true,
        items: {
          include: { menuItem: true }
        }
      }
    });

    // Real-time status update broadcasts
    switch (status) {
      case 'ACCEPTED':
        emitOrderAccepted(updatedOrder.id, updatedOrder);
        break;
      case 'PREPARING':
        emitOrderPreparing(updatedOrder.id, updatedOrder);
        break;
      case 'READY':
        emitOrderReady(updatedOrder.id, updatedOrder);
        break;
      case 'SERVED':
      case 'COMPLETED': // fallback
        emitOrderServed(updatedOrder.id, updatedOrder);
        break;
      default:
        break;
    }

    // Evict analytics dashboard cache
    try {
      const { connectRedis } = require('../utils/redis');
      const redis = await connectRedis();
      await redis.del(`analytics:${req.tenantId}:dashboard`);
    } catch (cacheErr) {
      console.warn("Failed to evict analytics cache:", cacheErr.message);
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

module.exports = router;
