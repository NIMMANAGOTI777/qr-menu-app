require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const runAudit = async () => {
  console.log('=== RUNNING POSTGRESQL QUERY PERFORMANCE AUDIT ===');
  
  try {
    // 1. Get a sample Tenant ID and Category ID for parameters
    const tenant = await prisma.tenant.findFirst();
    if (!tenant) {
      console.warn('⚠️ No tenants found. Please seed the DB first.');
      process.exit(0);
    }
    
    const tenantId = tenant.id;
    console.log(`Auditing queries using Tenant ID: ${tenantId}`);

    // --- Query 1: Fetch categories for tenant ---
    console.log('\n--- EXPLAIN ANALYZE: Fetch Categories ---');
    const plan1 = await prisma.$queryRawUnsafe(
      `EXPLAIN ANALYZE SELECT * FROM "Category" WHERE "tenantId" = $1 ORDER BY "sortOrder" ASC;`,
      tenantId
    );
    plan1.forEach(row => console.log(row['QUERY PLAN']));

    // --- Query 2: Fetch menu items for tenant ---
    console.log('\n--- EXPLAIN ANALYZE: Fetch Menu Items ---');
    const plan2 = await prisma.$queryRawUnsafe(
      `EXPLAIN ANALYZE SELECT * FROM "MenuItem" WHERE "tenantId" = $1;`,
      tenantId
    );
    plan2.forEach(row => console.log(row['QUERY PLAN']));

    // --- Query 3: Fetch active orders count ---
    console.log('\n--- EXPLAIN ANALYZE: Fetch Active Orders ---');
    const plan3 = await prisma.$queryRawUnsafe(
      `EXPLAIN ANALYZE SELECT count(*) FROM "Order" WHERE "tenantId" = $1;`,
      tenantId
    );
    plan3.forEach(row => console.log(row['QUERY PLAN']));
    
  } catch (err) {
    console.error('❌ DB Audit Failed:', err);
  } finally {
    await prisma.$disconnect();
    console.log('\n=== DB PERFORMANCE AUDIT COMPLETED ===');
  }
};

runAudit();
