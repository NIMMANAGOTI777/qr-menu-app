require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { spawn } = require('child_process');
const { seedAndGetCredentials } = require('./seedSecurityTest');

const BASE_URL = 'http://localhost:5001';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const runTests = async () => {
  console.log('=== RUNNING TENANT ISOLATION TEST SUITE ===');

  // 1. Seed DB & get tokens/IDs
  const creds = await seedAndGetCredentials();

  // 2. Ensure server is running (with a few retries in case it was just started)
  let healthy = false;
  console.log('Connecting to backend server on port 5001...');
  for (let i = 0; i < 15; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health/live`);
      if (res.status === 200) {
        healthy = true;
        break;
      }
    } catch (err) {
      // wait and retry
    }
    await wait(1000);
  }

  if (!healthy) {
    console.error('❌ Fail: Server not running or unhealthy on port 5001. Please start backend/server.js in WSL first.');
    process.exit(1);
  }
  console.log('Backend server is healthy and ready.');

  let failures = 0;
  const assertStatus = (name, res, expectedStatus) => {
    if (res.status === expectedStatus) {
      console.log(`✅ PASS: ${name} (Status: ${res.status})`);
    } else {
      console.error(`❌ FAIL: ${name} (Expected: ${expectedStatus}, Got: ${res.status})`);
      failures++;
    }
  };

  try {
    const tokenA = creds.tenantA.token;
    const tenantAId = creds.tenantA.id;
    const tenantBId = creds.tenantB.id;

    // --- TEST 1: Tenant A Authorized Access to Tenant A Categories ---
    const t1 = await fetch(`${BASE_URL}/api/categories`, {
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantAId
      }
    });
    assertStatus('Tenant A accessing Tenant A Categories', t1, 200);

    // --- TEST 2: Tenant A accessing Tenant B Categories (Public Endpoint) ---
    const t2 = await fetch(`${BASE_URL}/api/categories`, {
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantBId
      }
    });
    assertStatus('Tenant A accessing Tenant B Categories (Public endpoint allows viewing)', t2, 200);

    // --- TEST 3: Tenant A attempting to create category in Tenant B space ---
    const t3 = await fetch(`${BASE_URL}/api/categories`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantBId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: 'Hacked Category' })
    });
    assertStatus('Tenant A creating category in Tenant B workspace', t3, 403);

    // --- TEST 4: Tenant A attempting to mutate Tenant B category directly ---
    const t4 = await fetch(`${BASE_URL}/api/categories/${creds.tenantB.categoryId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantAId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: 'Hacked Category Title' })
    });
    assertStatus('Tenant A updating Tenant B category directly', t4, 404);

    // --- TEST 5: Tenant A attempting to delete Tenant B category directly ---
    const t5 = await fetch(`${BASE_URL}/api/categories/${creds.tenantB.categoryId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantAId
      }
    });
    assertStatus('Tenant A deleting Tenant B category directly', t5, 404);

    // --- TEST 6: Tenant A attempting to access Tenant B Orders list ---
    const t6 = await fetch(`${BASE_URL}/api/orders`, {
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantBId
      }
    });
    assertStatus('Tenant A retrieving Tenant B orders list', t6, 403);

    // --- TEST 7: Tenant A attempting to update status of Tenant B order ---
    const t7 = await fetch(`${BASE_URL}/api/orders/${creds.tenantB.orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantAId,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: 'ACCEPTED' })
    });
    assertStatus('Tenant A updating Tenant B order status directly', t7, 404);

    // --- TEST 8: Tenant A attempting to access Tenant B Staff ---
    const t8 = await fetch(`${BASE_URL}/api/staff`, {
      headers: {
        'Authorization': `Bearer ${tokenA}`,
        'X-Tenant-ID': tenantBId
      }
    });
    assertStatus('Tenant A retrieving Tenant B staff list', t8, 403);

  } catch (testErr) {
    console.error('Test execution error:', testErr);
    failures++;
  } finally {
    // Clean up
  }

  console.log('===========================================');
  if (failures > 0) {
    console.error(`❌ TENANT ISOLATION TESTS FAILED: ${failures} failure(s) detected.`);
    process.exit(1);
  } else {
    console.log('✅ ALL TENANT ISOLATION TESTS PASSED SUCCESSFULLY.');
    process.exit(0);
  }
};

runTests();
