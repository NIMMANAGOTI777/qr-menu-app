const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getTenantPlan = async (tenantId) => {
  // Try to query active subscription first
  const subscription = await prisma.subscription.findUnique({
    where: { tenantId }
  });
  if (subscription && subscription.status === 'ACTIVE') {
    return subscription.planId;
  }

  // Fallback to Tenant.planId
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId }
  });
  return tenant ? tenant.planId : 'plan-starter';
};

const checkOrderLimit = async (req, res, next) => {
  try {
    const planId = await getTenantPlan(req.tenantId);
    if (planId === 'plan-starter') {
      const todayStr = new Date().toISOString().slice(0, 10);
      const metric = await prisma.usageMetric.findUnique({
        where: {
          tenantId_date: {
            tenantId: req.tenantId,
            date: todayStr
          }
        }
      });

      if (metric && metric.ordersToday >= 50) {
        return res.status(403).json({ error: 'Order limit exceeded for Starter plan' });
      }
    }
    next();
  } catch (err) {
    console.error('Check order limit error:', err);
    res.status(500).json({ error: 'Failed to verify subscription limits' });
  }
};

const checkTableLimit = async (req, res, next) => {
  try {
    const planId = await getTenantPlan(req.tenantId);
    if (planId === 'plan-starter') {
      const tablesCount = await prisma.table.count({
        where: { tenantId: req.tenantId }
      });

      if (tablesCount >= 5) {
        return res.status(403).json({ error: 'Table limit exceeded for Starter plan' });
      }
    }
    next();
  } catch (err) {
    console.error('Check table limit error:', err);
    res.status(500).json({ error: 'Failed to verify subscription limits' });
  }
};

const incrementOrderMetric = async (tenantId) => {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const tablesCount = await prisma.table.count({ where: { tenantId } });

    await prisma.usageMetric.upsert({
      where: {
        tenantId_date: {
          tenantId,
          date: todayStr
        }
      },
      create: {
        tenantId,
        date: todayStr,
        ordersToday: 1,
        tablesCount
      },
      update: {
        ordersToday: { increment: 1 },
        tablesCount
      }
    });
  } catch (err) {
    console.error('Failed to increment order metric:', err);
  }
};

module.exports = {
  checkOrderLimit,
  checkTableLimit,
  incrementOrderMetric
};
