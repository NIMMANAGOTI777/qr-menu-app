const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors({
  origin: '*', // For demo / local development simplicity
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a restaurant-specific room for real-time kitchen updates
  socket.on('join_restaurant', (restaurantId) => {
    socket.join(restaurantId);
    console.log(`Socket ${socket.id} joined restaurant room: ${restaurantId}`);
  });

  // Join a specific order-tracking room
  socket.on('join_order', (orderId) => {
    socket.join(orderId);
    console.log(`Socket ${socket.id} joined order room: ${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Pass socket.io reference to router helper
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ==========================================
// CUSTOMER APP API ROUTES
// ==========================================

// Get restaurant details and menu items
app.get('/api/customer/r/:slug', (req, res) => {
  const { slug } = req.params;
  const restaurant = db.getRestaurant(slug);
  
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }

  const menu = db.getMenu(restaurant.id);
  res.json({
    restaurant,
    categories: menu.categories,
    menuItems: menu.items,
    reels: menu.reels
  });
});

// Create customer order
app.post('/api/customer/orders', (req, res) => {
  const { restaurantId, tableNo, items } = req.body;
  if (!restaurantId || !tableNo || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const order = db.createOrder(restaurantId, tableNo, items);
  
  // Real-time notifications: send new order event to restaurant portal room
  req.io.to(restaurantId).emit('new_order', order);
  
  res.status(201).json(order);
});

// Get order tracking status
app.get('/api/customer/orders/:id', (req, res) => {
  const order = db.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});


// ==========================================
// RESTAURANT MANAGEMENT PORTAL API ROUTES
// ==========================================

// Get portal dashboard metrics
app.get('/api/portal/dashboard', (req, res) => {
  const { restaurantId } = req.query;
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId required' });

  const stats = db.getDashboardStats(restaurantId);
  res.json(stats);
});

// Get all orders for restaurant
app.get('/api/portal/orders', (req, res) => {
  const { restaurantId } = req.query;
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId required' });

  const orders = db.orders.filter(o => o.restaurantId === restaurantId);
  res.json(orders);
});

// Update order status (real-time notification)
app.patch('/api/portal/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const order = db.updateOrderStatus(req.params.id, status);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  // Real-time status update: notify customer tracking page & portal dashboard
  req.io.to(order.id).emit('order_status_updated', order);
  req.io.to(order.restaurantId).emit('order_updated', order);

  res.json(order);
});

// Get Menu Management
app.get('/api/portal/menu', (req, res) => {
  const { restaurantId } = req.query;
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId required' });
  
  const menu = db.getMenu(restaurantId);
  res.json(menu);
});

// Add Menu Item
app.post('/api/portal/menu/items', (req, res) => {
  const newItem = {
    id: `item-${Math.floor(1000 + Math.random() * 9000)}`,
    ...req.body,
    rating: 5.0,
    available: true
  };
  db.menuItems.push(newItem);
  res.status(201).json(newItem);
});

// Update Menu Item
app.put('/api/portal/menu/items/:id', (req, res) => {
  const index = db.menuItems.findIndex(i => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Item not found' });

  db.menuItems[index] = { ...db.menuItems[index], ...req.body };
  res.json(db.menuItems[index]);
});

// Delete Menu Item
app.delete('/api/portal/menu/items/:id', (req, res) => {
  const index = db.menuItems.findIndex(i => i.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Item not found' });

  const deleted = db.menuItems.splice(index, 1);
  res.json(deleted[0]);
});

// Get staff list
app.get('/api/portal/staff', (req, res) => {
  const { restaurantId } = req.query;
  if (!restaurantId) return res.status(400).json({ error: 'restaurantId required' });

  const staff = db.staff.filter(s => s.restaurantId === restaurantId);
  res.json(staff);
});

// Add staff member
app.post('/api/portal/staff', (req, res) => {
  const newStaff = {
    id: `staff-${Math.floor(100 + Math.random() * 900)}`,
    ...req.body
  };
  db.staff.push(newStaff);
  res.status(201).json(newStaff);
});

// QR code routes
app.get('/api/portal/qr', (req, res) => {
  const { restaurantId } = req.query;
  const qrs = db.qrs.filter(q => q.restaurantId === restaurantId);
  res.json(qrs);
});

app.post('/api/portal/qr', (req, res) => {
  const { restaurantId, tableNo } = req.body;
  const newQR = {
    id: `qr-${Math.floor(100 + Math.random() * 900)}`,
    restaurantId,
    tableNo,
    scans: 0,
    lastScan: null
  };
  db.qrs.push(newQR);
  res.status(201).json(newQR);
});


// ==========================================
// SUPER ADMIN PLATFORM API ROUTES
// ==========================================

// Admin dashboard stats
app.get('/api/admin/dashboard', (req, res) => {
  const stats = db.getAdminStats();
  res.json(stats);
});

// Get all restaurants
app.get('/api/admin/restaurants', (req, res) => {
  res.json(db.getRestaurants());
});

// Approve/suspend restaurant
app.patch('/api/admin/restaurants/:id/status', (req, res) => {
  const { status } = req.body; // e.g. "Open" (Approved) or "Suspended"
  const rest = db.restaurants.find(r => r.id === req.params.id);
  if (!rest) return res.status(404).json({ error: 'Restaurant not found' });

  rest.status = status;
  res.json(rest);
});

// Get plans
app.get('/api/admin/plans', (req, res) => {
  res.json(db.plans);
});

// Add plan
app.post('/api/admin/plans', (req, res) => {
  const newPlan = {
    id: `plan-${req.body.name.toLowerCase().replace(/ /g, '-')}`,
    ...req.body
  };
  db.plans.push(newPlan);
  res.status(201).json(newPlan);
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});
