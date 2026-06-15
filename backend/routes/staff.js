const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireManager } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');

const prisma = new PrismaClient();

// Get Staff list (Protected - Manager only)
router.get('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const staff = await prisma.staff.findMany({
      where: { tenantId: req.tenantId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            role: true
          }
        }
      }
    });
    res.json(staff);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve staff roster' });
  }
});

// Add Staff (Protected)
router.post('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { userId, designation } = req.body;
  if (!userId || !designation) {
    return res.status(400).json({ error: 'userId and designation required' });
  }

  try {
    // Validate target user belongs to this tenant
    const targetUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser || targetUser.tenantId !== req.tenantId) {
      return res.status(400).json({ error: 'Invalid user mapping' });
    }

    const staffMember = await prisma.staff.create({
      data: {
        userId,
        designation,
        tenantId: req.tenantId
      },
      include: {
        user: true
      }
    });
    res.status(201).json(staffMember);
  } catch (err) {
    res.status(500).json({ error: 'Failed to register staff account' });
  }
});

// Delete Staff (Protected)
router.delete('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const existing = await prisma.staff.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Staff record not found' });
    }

    await prisma.staff.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Staff deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete staff record' });
  }
});

module.exports = router;
