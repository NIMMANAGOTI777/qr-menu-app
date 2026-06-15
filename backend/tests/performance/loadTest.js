require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const os = require('os');
const { seedAndGetCredentials } = require('../security/seedSecurityTest');

const BASE_URL = 'http://localhost:5001';

const getSystemStats = () => {
  const cpus = os.cpus();
  const load = os.loadavg();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const memoryUsage = process.memoryUsage();

  return {
    cpuModel: cpus[0].model,
    cpuCount: cpus.length,
    loadAverage: load,
    systemMemoryFreePercent: ((freeMem / totalMem) * 100).toFixed(2) + '%',
    processMemoryRssMb: (memoryUsage.rss / 1024 / 1024).toFixed(2) + ' MB',
    processMemoryHeapTotalMb: (memoryUsage.heapTotal / 1024 / 1024).toFixed(2) + ' MB',
    processMemoryHeapUsedMb: (memoryUsage.heapUsed / 1024 / 1024).toFixed(2) + ' MB'
  };
};

const runConcurrentLoad = async (label, concurrency, durationSeconds, tenantId, menuItemId) => {
  console.log(`\n=== Starting Load Test: ${label} (${concurrency} Concurrent Users) ===`);
  const initialStats = getSystemStats();
  console.log('Initial Process/System Memory:', initialStats.processMemoryRssMb);

  const endTime = Date.now() + (durationSeconds * 1000);
  let totalRequests = 0;
  let successRequests = 0;
  let errorRequests = 0;
  const latencies = [];

  const makeRequest = async () => {
    // 80% Read (menu/categories), 20% Write (place order)
    const isWrite = Math.random() < 0.20;
    const url = isWrite ? `${BASE_URL}/api/orders` : `${BASE_URL}/api/menu`;
    const method = isWrite ? 'POST' : 'GET';
    
    const headers = {
      'X-Tenant-ID': tenantId,
      'Content-Type': 'application/json'
    };
    
    let body = null;
    if (isWrite) {
      body = JSON.stringify({
        tableNo: 'Table A1',
        items: [{ menuItemId: menuItemId, quantity: 1 }]
      });
    }

    const start = Date.now();
    try {
      const fetchOpts = { method, headers };
      if (body) fetchOpts.body = body;
      
      const res = await fetch(url, fetchOpts);
      const duration = Date.now() - start;
      latencies.push(duration);
      totalRequests++;
      
      if (res.status === 200 || res.status === 201) {
        successRequests++;
      } else {
        errorRequests++;
      }
    } catch (err) {
      const duration = Date.now() - start;
      latencies.push(duration);
      totalRequests++;
      errorRequests++;
    }
  };

  // Keep concurrency constant
  const workers = [];
  for (let i = 0; i < concurrency; i++) {
    workers.push((async () => {
      while (Date.now() < endTime) {
        await makeRequest();
        // Subtle delay to avoid overwhelming node client thread pool itself
        await new Promise(r => setTimeout(r, 2));
      }
    })());
  }

  await Promise.all(workers);
  const totalDuration = durationSeconds;
  
  // Calculations
  const rps = (totalRequests / totalDuration).toFixed(2);
  const errorRate = ((errorRequests / totalRequests) * 100).toFixed(2) + '%';
  
  latencies.sort((a, b) => a - b);
  const avgLatency = (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2);
  const p50 = latencies[Math.floor(latencies.length * 0.50)] || 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
  
  const finalStats = getSystemStats();

  console.log(`Results for ${label}:`);
  console.log(`- Total Requests: ${totalRequests}`);
  console.log(`- Requests/sec: ${rps}`);
  console.log(`- Avg Latency: ${avgLatency} ms`);
  console.log(`- p50 Latency: ${p50} ms`);
  console.log(`- p95 Latency: ${p95} ms`);
  console.log(`- p99 Latency: ${p99} ms`);
  console.log(`- Error Rate: ${errorRate}`);
  console.log(`- CPU Load Averages: ${finalStats.loadAverage.join(', ')}`);
  console.log(`- Final Process Memory (RSS): ${finalStats.processMemoryRssMb}`);
  console.log(`- Heap Used: ${finalStats.processMemoryHeapUsedMb}`);

  return {
    label,
    requests: totalRequests,
    rps,
    avgLatency,
    p50,
    p95,
    p99,
    errorRate,
    heapUsed: finalStats.processMemoryHeapUsedMb
  };
};

const main = async () => {
  const creds = await seedAndGetCredentials();
  const tenantId = creds.tenantA.id;
  const menuItemId = creds.tenantA.menuItemId;

  console.log('Verifying server health before load tests...');
  try {
    const health = await fetch(`${BASE_URL}/api/health/live`);
    if (health.status !== 200) {
      throw new Error('Server unhealthy');
    }
  } catch (err) {
    console.error('❌ Load test failed: backend server is not running on port 5001.');
    process.exit(1);
  }

  // Run 500 concurrent user load test for 10 seconds
  const test500 = await runConcurrentLoad('500 Concurrent Users', 500, 10, tenantId, menuItemId);
  
  // Run 1000 concurrent user load test for 10 seconds
  const test1000 = await runConcurrentLoad('1000 Concurrent Users', 1000, 10, tenantId, menuItemId);

  console.log('\n=== ALL HTTP LOAD TESTS COMPLETED ===');
  process.exit(0);
};

main().catch(err => {
  console.error('Load testing script error:', err);
  process.exit(1);
});
