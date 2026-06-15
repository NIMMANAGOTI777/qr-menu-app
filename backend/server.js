const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Initialize Sentry Monitoring conditionally to prevent hangs
let Sentry;
if (process.env.SENTRY_DSN) {
  Sentry = require('@sentry/node');
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

const { initSockets } = require('./utils/socket');
const { connectRedis } = require('./utils/redis');
const { requestTracer, requestLogger, metricsMiddleware } = require('./middleware/trace');
const { register } = require('./utils/metrics');

const authRouter = require('./routes/auth');
const menuRouter = require('./routes/menu');
const categoriesRouter = require('./routes/categories');
const ordersRouter = require('./routes/orders');
const tablesRouter = require('./routes/tables');
const staffRouter = require('./routes/staff');
const analyticsRouter = require('./routes/analytics');
const paymentsRouter = require('./routes/payments');
const plansRouter = require('./routes/plans');
const subscriptionsRouter = require('./routes/subscriptions');
const billingRouter = require('./routes/billing');
const healthRouter = require('./routes/health');

const app = express();

// Trace request and gather metrics at the start
app.use(requestTracer);
app.use(requestLogger);
app.use(metricsMiddleware);

// Security Headers
app.use(helmet());

// Cors setup
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increase max requests to 1000 to allow load tests
  message: { error: 'Too many requests from this IP, please try again after 15 minutes.' },
  skip: (req) => {
    const ip = req.ip || req.connection.remoteAddress || '';
    const isLocal = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
    return isLocal || req.originalUrl.startsWith('/api/health') || req.originalUrl === '/metrics';
  }
});
app.use('/api/', limiter);

// Apply raw body parsing check for Razorpay webhook (needs signature verification before json parsing)
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

const server = http.createServer(app);

// Connect Shared Redis client
connectRedis().then(() => {
  console.log('Main Shared Redis client connected successfully');
}).catch((err) => {
  console.error('Failed to initialize Redis connection for Main App:', err.message);
});

// Initialize Sockets with Redis adapter setup
initSockets(server);

// Bind Route Controllers
app.use('/api/auth', authRouter);
app.use('/api/menu', menuRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/customer/orders', ordersRouter);
app.use('/api/portal/orders', ordersRouter);
app.use('/api/tables', tablesRouter);
app.use('/api/staff', staffRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/plans', plansRouter);
app.use('/api/subscriptions', subscriptionsRouter);
app.use('/api/billing', billingRouter);
app.use('/api/health', healthRouter);

// Expose Prometheus Metrics Endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.setHeader('Content-Type', register.contentType);
    res.send(await register.metrics());
  } catch (err) {
    res.status(500).end(err.message);
  }
});

// Customer Restaurant Data retrieval route
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

app.get('/api/customer/r/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { slug }
    });
    if (!tenant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    const categories = await prisma.category.findMany({
      where: { tenantId: tenant.id },
      orderBy: { sortOrder: 'asc' }
    });

    const menuItems = await prisma.menuItem.findMany({
      where: { tenantId: tenant.id }
    });

    // Generate dynamic reels from menu items with video url
    const reels = menuItems
      .filter(item => item.video)
      .map((item, index) => ({
        id: `reel-${index + 1}`,
        restaurantId: item.tenantId,
        title: `${item.name} Sizzle`,
        videoUrl: item.video,
        likes: 100 + Math.floor(Math.random() * 400),
        itemId: item.id,
        price: item.price
      }));

    // Attach metadata
    const metadata = slug === 'starbucks-mock' ? {
      logo: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=150&auto=format&fit=crop&q=80",
      banner: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=800&auto=format&fit=crop&q=80",
      rating: 4.9,
      address: "456 Coffee Blvd, Espresso District",
      cuisine: "Coffee, Bakery, Desserts",
      phone: "+1 555-0120",
      primaryColor: "#00704a"
    } : {
      logo: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=150&auto=format&fit=crop&q=80",
      banner: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80",
      rating: 4.8,
      address: "123 Foodie Lane, Gourmet Street",
      cuisine: "Cafe, Burgers, Pizza",
      phone: "+1 555-0199",
      primaryColor: "#f59e0b"
    };

    const restaurant = {
      ...tenant,
      ...metadata
    };

    // Category icons map
    const iconMap = {
      'Coffee': '☕',
      'Burgers': '🍔',
      'Pizza': '🍕',
      'Desserts': '🍰',
      'Drinks': '🥤',
      'Espresso Drinks': '☕',
      'Bakery': '🥐'
    };

    const mappedCategories = categories.map(cat => ({
      ...cat,
      icon: iconMap[cat.name] || '🍽️'
    }));

    res.json({
      restaurant,
      categories: mappedCategories,
      menuItems,
      reels
    });
  } catch (err) {
    console.error("Fetch restaurant error:", err);
    res.status(500).json({ error: 'Failed to retrieve restaurant data' });
  }
});

// Base root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'QR Cafe API',
    status: 'running',
    version: '1.0.0'
  });
});

// Base Health Check
app.get('/api/health', (req, res) => {
  res.redirect('/api/health/live');
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Production Backend Server running on port ${PORT}`);
});
