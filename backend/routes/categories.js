const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireManager } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');

const prisma = new PrismaClient();

// Get categories for tenant (Public for customers)
router.get('/', tenantIsolation, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { tenantId: req.tenantId },
      orderBy: { sortOrder: 'asc' }
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Add Category (Protected - Managers only)
router.post('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { name, image, sortOrder } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Category name required' });
  }

  try {
    const category = await prisma.category.create({
      data: {
        name,
        image: image || null,
        sortOrder: sortOrder ? parseInt(sortOrder) : 0,
        tenantId: req.tenantId
      }
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Update Category (Protected)
router.put('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { name, image, sortOrder } = req.body;
  try {
    // Ensure category belongs to tenant
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Category not found in workspace' });
    }

    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        image: image !== undefined ? image : undefined,
        sortOrder: sortOrder !== undefined ? parseInt(sortOrder) : undefined
      }
    });
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete Category (Protected)
router.delete('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const existing = await prisma.category.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Category not found in workspace' });
    }

    await prisma.category.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

module.exports = router;
