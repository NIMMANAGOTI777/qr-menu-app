require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-production-key-change-me-123456';

const seedAndGetCredentials = async () => {
  console.log('Seeding security test data...');

  // 1. Create or Find Tenants
  let tenantA = await prisma.tenant.findUnique({ where: { slug: 'tenant-a' } });
  if (!tenantA) {
    tenantA = await prisma.tenant.create({
      data: {
        name: 'Tenant A Bistro',
        slug: 'tenant-a',
        planId: 'plan-pro',
        status: 'Open'
      }
    });
  }

  let tenantB = await prisma.tenant.findUnique({ where: { slug: 'tenant-b' } });
  if (!tenantB) {
    tenantB = await prisma.tenant.create({
      data: {
        name: 'Tenant B Pizzeria',
        slug: 'tenant-b',
        planId: 'plan-pro',
        status: 'Open'
      }
    });
  }

  // 2. Hash Password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  // 3. Create Managers
  let userA = await prisma.user.findUnique({ where: { email: 'manager.a@test.com' } });
  if (!userA) {
    userA = await prisma.user.create({
      data: {
        name: 'Manager A',
        email: 'manager.a@test.com',
        passwordHash,
        role: 'MANAGER',
        tenantId: tenantA.id
      }
    });
  }

  let userB = await prisma.user.findUnique({ where: { email: 'manager.b@test.com' } });
  if (!userB) {
    userB = await prisma.user.create({
      data: {
        name: 'Manager B',
        email: 'manager.b@test.com',
        passwordHash,
        role: 'MANAGER',
        tenantId: tenantB.id
      }
    });
  }

  // 4. Create Categories
  let catA = await prisma.category.findFirst({ where: { tenantId: tenantA.id } });
  if (!catA) {
    catA = await prisma.category.create({
      data: {
        name: 'Tenant A Food',
        tenantId: tenantA.id
      }
    });
  }

  let catB = await prisma.category.findFirst({ where: { tenantId: tenantB.id } });
  if (!catB) {
    catB = await prisma.category.create({
      data: {
        name: 'Tenant B Food',
        tenantId: tenantB.id
      }
    });
  }

  // 5. Create Menu Items
  let itemA = await prisma.menuItem.findFirst({ where: { tenantId: tenantA.id } });
  if (!itemA) {
    itemA = await prisma.menuItem.create({
      data: {
        name: 'Tenant A Special Pizza',
        description: 'Delicious pizza from A',
        price: 9.99,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591',
        categoryId: catA.id,
        tenantId: tenantA.id
      }
    });
  }

  let itemB = await prisma.menuItem.findFirst({ where: { tenantId: tenantB.id } });
  if (!itemB) {
    itemB = await prisma.menuItem.create({
      data: {
        name: 'Tenant B Special Dessert',
        description: 'Sweet tiramisu from B',
        price: 5.99,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c',
        categoryId: catB.id,
        tenantId: tenantB.id
      }
    });
  }

  // 6. Create Tables
  let tableA = await prisma.table.findFirst({ where: { tenantId: tenantA.id } });
  if (!tableA) {
    tableA = await prisma.table.create({
      data: {
        tableNumber: 'Table A1',
        tenantId: tenantA.id
      }
    });
  }

  let tableB = await prisma.table.findFirst({ where: { tenantId: tenantB.id } });
  if (!tableB) {
    tableB = await prisma.table.create({
      data: {
        tableNumber: 'Table B1',
        tenantId: tenantB.id
      }
    });
  }

  // 7. Create Orders
  let orderA = await prisma.order.findFirst({ where: { tenantId: tenantA.id } });
  if (!orderA) {
    orderA = await prisma.order.create({
      data: {
        tenantId: tenantA.id,
        tableId: tableA.id,
        subtotal: 9.99,
        tax: 0.80,
        total: 10.79,
        items: {
          create: [
            {
              menuItemId: itemA.id,
              quantity: 1,
              price: 9.99
            }
          ]
        }
      }
    });
  }

  let orderB = await prisma.order.findFirst({ where: { tenantId: tenantB.id } });
  if (!orderB) {
    orderB = await prisma.order.create({
      data: {
        tenantId: tenantB.id,
        tableId: tableB.id,
        subtotal: 5.99,
        tax: 0.48,
        total: 6.47,
        items: {
          create: [
            {
              menuItemId: itemB.id,
              quantity: 1,
              price: 5.99
            }
          ]
        }
      }
    });
  }

  // 8. Generate JWTs
  const tokenA = jwt.sign(
    { id: userA.id, email: userA.email, role: userA.role, tenantId: tenantA.id },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const tokenB = jwt.sign(
    { id: userB.id, email: userB.email, role: userB.role, tenantId: tenantB.id },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  console.log('Seeding security test data completed successfully.');

  return {
    tenantA: {
      id: tenantA.id,
      slug: tenantA.slug,
      token: tokenA,
      categoryId: catA.id,
      menuItemId: itemA.id,
      tableId: tableA.id,
      orderId: orderA.id
    },
    tenantB: {
      id: tenantB.id,
      slug: tenantB.slug,
      token: tokenB,
      categoryId: catB.id,
      menuItemId: itemB.id,
      tableId: tableB.id,
      orderId: orderB.id
    }
  };
};

module.exports = { seedAndGetCredentials };
