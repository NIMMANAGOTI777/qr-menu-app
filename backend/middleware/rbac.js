const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: Authentication required' });
    }

    const { role } = req.user;
    if (allowedRoles.includes(role)) {
      next();
    } else {
      res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
    }
  };
};

const requireSuperAdmin = () => requireRole(['SUPER_ADMIN']);
const requireManager = () => requireRole(['SUPER_ADMIN', 'MANAGER']);
const requireCashier = () => requireRole(['SUPER_ADMIN', 'MANAGER', 'CASHIER']);
const requireKitchen = () => requireRole(['SUPER_ADMIN', 'MANAGER', 'KITCHEN']);
const requireWaiter = () => requireRole(['SUPER_ADMIN', 'MANAGER', 'WAITER']);

module.exports = {
  requireRole,
  requireSuperAdmin,
  requireManager,
  requireCashier,
  requireKitchen,
  requireWaiter
};
