const ioClient = require('socket.io-client');
const { seedAndGetCredentials } = require('../security/seedSecurityTest');

const BASE_URL = 'http://localhost:5001';
const CONCURRENT_CLIENTS = 500;

const runSocketStress = async () => {
  console.log(`=== STARTING SOCKET.IO STRESS TEST (${CONCURRENT_CLIENTS} Connections) ===`);
  const creds = await seedAndGetCredentials();
  const tenantId = creds.tenantA.id;

  const clients = [];
  let connectedCount = 0;
  let errorCount = 0;
  let messageCount = 0;
  const startConnectTime = Date.now();

  const connectClient = (index) => {
    return new Promise((resolve) => {
      const socket = ioClient(BASE_URL, {
        transports: ['websocket'],
        forceNew: true,
        reconnection: false
      });

      socket.on('connect', () => {
        connectedCount++;
        socket.emit('join_tenant', tenantId);
        resolve(socket);
      });

      socket.on('connect_error', () => {
        errorCount++;
        resolve(null);
      });

      socket.on('ORDER_CREATED', () => {
        messageCount++;
      });

      socket.on('order_updated', () => {
        messageCount++;
      });

      clients.push(socket);
    });
  };

  console.log(`Spawning ${CONCURRENT_CLIENTS} websocket clients...`);
  const promises = [];
  for (let i = 0; i < CONCURRENT_CLIENTS; i++) {
    promises.push(connectClient(i));
    // Small stagger to avoid throttling during TCP handshake
    if (i % 50 === 0) {
      await new Promise(r => setTimeout(r, 20));
    }
  }

  await Promise.all(promises);
  const connectDuration = Date.now() - startConnectTime;

  console.log(`Websocket Connection Results:`);
  console.log(`- Established Connections: ${connectedCount}`);
  console.log(`- Connection Errors: ${errorCount}`);
  console.log(`- Connection Duration: ${connectDuration} ms (Avg ${(connectDuration / CONCURRENT_CLIENTS).toFixed(2)} ms/client)`);

  // Trigger a dummy REST order to trigger a broadcast event to all clients
  console.log('\nSending REST order request to trigger real-time broadcast...');
  const orderRes = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: {
      'X-Tenant-ID': tenantId,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      tableNo: 'Table A1',
      items: [{ menuItemId: creds.tenantA.menuItemId, quantity: 1 }]
    })
  });

  if (orderRes.status === 201) {
    console.log('Order created successfully via API. Waiting 3 seconds for Socket.IO event delivery...');
    await new Promise(r => setTimeout(r, 3000));
    console.log(`- Broadcast Events Received by clients: ${messageCount} (Expected: ~${connectedCount})`);
  } else {
    console.error('❌ Failed to trigger order creation API');
  }

  // Cleanup
  console.log('\nDisconnecting all websocket clients...');
  clients.forEach(socket => {
    if (socket && socket.connected) {
      socket.disconnect();
    }
  });

  console.log('=== SOCKET.IO STRESS TEST COMPLETED ===');
  process.exit(errorCount > 10 ? 1 : 0);
};

runSocketStress().catch(err => {
  console.error('Socket.IO stress test failed:', err);
  process.exit(1);
});
