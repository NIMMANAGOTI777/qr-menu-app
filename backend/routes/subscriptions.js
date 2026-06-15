const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenant');
const { requireManager } = require('../middleware/rbac');

const prisma = new PrismaClient();

// Get active subscription (Protected - Manager Level)
router.get('/', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  try {
    let subscription = await prisma.subscription.findUnique({
      where: { tenantId: req.tenantId }
    });

    if (!subscription) {
      // Create a default subscription matching the tenant's planId
      const tenant = await prisma.tenant.findUnique({
        where: { id: req.tenantId }
      });
      
      const planId = tenant ? tenant.planId : 'plan-starter';
      const now = new Date();
      const end = new Date();
      end.setMonth(now.getMonth() + 1);

      subscription = await prisma.subscription.create({
        data: {
          tenantId: req.tenantId,
          planId,
          status: 'ACTIVE',
          currentPeriodStart: now,
          currentPeriodEnd: end
        }
      });
    }

    res.json(subscription);
  } catch (err) {
    console.error('Fetch subscription error:', err);
    res.status(500).json({ error: 'Failed to retrieve subscription data' });
  }
});

// Upgrade or Downgrade Subscription (Protected - Manager Level)
router.post('/upgrade', authenticateToken, tenantIsolation, requireManager(), async (req, res) => {
  const { planId } = req.body;

  if (!planId) {
    return res.status(400).json({ error: 'planId required' });
  }

  // Verify plan exists
  const plan = await prisma.subscriptionPlan.findUnique({
    where: { id: planId }
  });

  if (!plan) {
    return res.status(404).json({ error: 'Subscription plan not found' });
  }

  try {
    const now = new Date();
    const end = new Date();
    end.setMonth(now.getMonth() + 1);

    // Upsert the subscription
    const updatedSubscription = await prisma.subscription.upsert({
      where: { tenantId: req.tenantId },
      update: {
        planId,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: end
      },
      create: {
        tenantId: req.tenantId,
        planId,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: end
      }
    });

    // Sync Tenant model's planId
    await prisma.tenant.update({
      where: { id: req.tenantId },
      data: { planId }
    });

    // Log a billing ledger entry
    await prisma.billingRecord.create({
      data: {
        tenantId: req.tenantId,
        amount: plan.price,
        planId,
        status: 'PAID'
      }
    });

    res.json({
      success: true,
      message: `Successfully updated subscription to ${plan.name}`,
      subscription: updatedSubscription
    });
  } catch (err) {
    console.error('Update subscription error:', err);
    res.status(500).json({ error: 'Failed to update subscription plan' });
  }
});

module.exports = router;
