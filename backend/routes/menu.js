const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { requireManager } = require('../middleware/rbac');
const { tenantIsolation } = require('../middleware/tenant');

const prisma = new PrismaClient();

// Get menu items (Public)
router.get('/', tenantIsolation, async (req, res) => {
  try {
    const items = await prisma.menuItem.findMany({
      where: { tenantId: req.tenantId }
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

// Add Menu Item (Protected)
router.post('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { name, description, price, categoryId, image, video, available, featured } = req.body;

  if (!name || !price || !categoryId || !image) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  try {
    // Verify category exists and belongs to the tenant
    const cat = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!cat || cat.tenantId !== req.tenantId) {
      return res.status(400).json({ error: 'Invalid category mapping' });
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        description: description || '',
        price: parseFloat(price),
        categoryId,
        image,
        video: video || null,
        available: available !== undefined ? available : true,
        featured: featured !== undefined ? featured : false,
        tenantId: req.tenantId
      }
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create menu item' });
  }
});

// Update Menu Item (Protected)
router.put('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { name, description, price, categoryId, image, video, available, featured } = req.body;
  try {
    const existing = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Menu item not found in workspace' });
    }

    if (categoryId) {
      const cat = await prisma.category.findUnique({ where: { id: categoryId } });
      if (!cat || cat.tenantId !== req.tenantId) {
        return res.status(400).json({ error: 'Invalid category mapping' });
      }
    }

    const item = await prisma.menuItem.update({
      where: { id: req.params.id },
      data: {
        name: name || undefined,
        description: description !== undefined ? description : undefined,
        price: price !== undefined ? parseFloat(price) : undefined,
        categoryId: categoryId || undefined,
        image: image || undefined,
        video: video !== undefined ? video : undefined,
        available: available !== undefined ? available : undefined,
        featured: featured !== undefined ? featured : undefined
      }
    });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

// Delete Menu Item (Protected)
router.delete('/:id', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    const existing = await prisma.menuItem.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.tenantId !== req.tenantId) {
      return res.status(404).json({ error: 'Menu item not found in workspace' });
    }

    await prisma.menuItem.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

module.exports = router;
