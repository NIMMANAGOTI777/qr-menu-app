const { Server } = require('socket.io');
const { createClient } = require('redis');
const { createAdapter } = require('@socket.io/redis-adapter');

let io;

const initSockets = async (server) => {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  // Setup Redis Adapter if REDIS_URL is present
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    try {
      const pubClient = createClient({ url: redisUrl });
      const subClient = pubClient.duplicate();

      pubClient.on('error', (err) => console.error('Socket.IO Redis PubClient Error:', err.message));
      subClient.on('error', (err) => console.error('Socket.IO Redis SubClient Error:', err.message));

      await Promise.all([pubClient.connect(), subClient.connect()]);
      io.adapter(createAdapter(pubClient, subClient));
      console.log('Socket.IO Redis Adapter configured successfully');
    } catch (err) {
      console.error('Failed to configure Redis Adapter. Running with standard memory adapter:', err.message);
    }
  }

  // Socket connection listener
  io.on('connection', (socket) => {
    socket.on('join_tenant', (tenantId) => {
      socket.join(tenantId);
      console.log(`Socket ${socket.id} joined tenant room: ${tenantId}`);
    });

    socket.on('join_order', (orderId) => {
      socket.join(orderId);
      console.log(`Socket ${socket.id} joined order room: ${orderId}`);
    });

    socket.on('disconnect', () => {
      // Clean up
    });
  });

  return io;
};

// Event triggers
const emitOrderCreated = (tenantId, order) => {
  if (io) io.to(tenantId).emit('ORDER_CREATED', order);
};

const emitOrderAccepted = (orderId, order) => {
  if (io) {
    io.to(orderId).emit('ORDER_ACCEPTED', order);
    io.to(order.tenantId).emit('order_updated', order);
  }
};

const emitOrderPreparing = (orderId, order) => {
  if (io) {
    io.to(orderId).emit('ORDER_PREPARING', order);
    io.to(order.tenantId).emit('order_updated', order);
  }
};

const emitOrderReady = (orderId, order) => {
  if (io) {
    io.to(orderId).emit('ORDER_READY', order);
    io.to(order.tenantId).emit('order_updated', order);
  }
};

const emitOrderServed = (orderId, order) => {
  if (io) {
    io.to(orderId).emit('ORDER_SERVED', order);
    io.to(order.tenantId).emit('order_updated', order);
  }
};

const emitOrderCancelled = (orderId, order) => {
  if (io) {
    io.to(orderId).emit('order_status_updated', order);
    io.to(order.tenantId).emit('order_updated', order);
  }
};

module.exports = {
  initSockets,
  emitOrderCreated,
  emitOrderAccepted,
  emitOrderPreparing,
  emitOrderReady,
  emitOrderServed,
  emitOrderCancelled
};
