const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireManager } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');
const { checkTableLimit } = require('../middleware/subscription');

const prisma = new PrismaClient();

// Get Tables list (Public for QR Scan table resolutions)
router.get('/', tenantIsolation, async (req, res) => {
  try {
    const tables = await prisma.table.findMany({
      where: { tenantId: req.tenantId },
      orderBy: { tableNumber: 'asc' }
    });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve tables list' });
  }
});

// Add Table (Protected - Managers only)
router.post('/', authenticateToken, tenantIsolation, requireManager(), checkTableLimit, async (req, res) => {
  const { tableNumber, qrCodeUrl } = req.body;
  if (!tableNumber) {
    return res.status(400).json({ error: 'Table number required' });
  }

  try {
    // Check duplicates
    const duplicate = await prisma.table.findUnique({
      where: {
        tenantId_tableNumber: {
          tenantId: req.tenantId,
          tableNumber
        }
      }
    });

    if (duplicate) {
      return res.status(400).json({ error: 'Table number already exists' });
    }

    const table = await prisma.table.create({
      data: {
        tableNumber,
        qrCodeUrl: qrCodeUrl || `http://localhost:3000/r/${req.tenantId}?t=${tableNumber.replace(/\D/g, '') || tableNumber}`,
        tenantId: req.tenantId
      }
    });
    res.status(201).json(table);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create table record' });
  }
});

// Delete Table (Protected)
router.delete('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const existing = await prisma.table.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Table not found in workspace' });
    }

    await prisma.table.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Table record deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete table record' });
  }
});

module.exports = router;
