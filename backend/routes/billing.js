const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenant');
const { requireManager } = require('../middleware/rbac');

const prisma = new PrismaClient();

// Get billing logs history (Protected - Manager Level)
router.get('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const history = await prisma.billingRecord.findMany({
      where: { tenantId: req.tenantId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(history);
  } catch (err) {
    console.error('Fetch billing history error:', err);
    res.status(500).json({ error: 'Failed to retrieve billing history logs' });
  }
});

module.exports = router;
