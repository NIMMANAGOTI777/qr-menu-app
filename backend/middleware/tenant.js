const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const tenantIsolation = async (req, res, next) => {
  // Extract tenant ID from header or resolve from host subdomain
  let tenantId = req.headers['x-tenant-id'];

  if (!tenantId) {
    const host = req.headers['host'] || '';
    const parts = host.split('.');
    if (parts.length > 1) {
      const subdomain = parts[0];
      const excluded = ['www', 'localhost', 'api', 'qrcafe', 'admin', '127'];
      if (!excluded.includes(subdomain.toLowerCase())) {
        try {
          const tenant = await prisma.tenant.findFirst({
            where: {
              OR: [
                { slug: subdomain },
                { subdomain: subdomain }
              ]
            }
          });
          if (tenant) {
            tenantId = tenant.id;
          }
        } catch (dbErr) {
          console.warn("Database lookup failed during subdomain tenant resolution:", dbErr.message);
        }
      }
    }
  }

  if (!tenantId) {
    return res.status(400).json({ error: 'Missing X-Tenant-ID header' });
  }

  try {
    // Verify tenant exists (using connection guard fallback)
    let tenantExists = true;
    try {
      const dbTenant = await prisma.tenant.findUnique({
        where: { id: tenantId }
      });
      if (!dbTenant) tenantExists = false;
    } catch (dbError) {
      console.warn("Database connection issue. Defaulting tenant validation check for local mode.");
    }

    if (!tenantExists) {
      return res.status(404).json({ error: 'Tenant workspace not found' });
    }

    // Tenant authorization check: if user is authenticated, ensure they belong to this tenant
    // (Super admins are exempted from tenant constraints to allow cross-tenant moderations)
    if (req.user && req.user.role !== 'SUPER_ADMIN') {
      if (req.user.tenantId !== tenantId) {
        return res.status(403).json({ error: 'Forbidden: Access to this tenant workspace is denied' });
      }
    }

    // Bind tenant context
    req.tenantId = tenantId;
    next();
  } catch (err) {
    console.error("Tenant isolation check error:", err);
    res.status(500).json({ error: 'Internal system tenant verification error' });
  }
};

module.exports = { tenantIsolation };
