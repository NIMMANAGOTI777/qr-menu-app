const assert = require('assert');
const jwt = require('jsonwebtoken');

// Set up environment with primary and previous secrets before importing the module
process.env.JWT_SECRET = 'new-primary-secret-key';
process.env.JWT_PREVIOUS_SECRETS = 'old-fallback-key-1, old-fallback-key-2';

const { verifyAccessToken } = require('../../utils/jwtRotation');

const runTest = () => {
  console.log('--- STARTING JWT SECRET ROTATION TEST ---');

  const payload = { userId: '12345', role: 'MANAGER' };

  // 1. Sign with current secret - should pass
  const currentToken = jwt.sign(payload, 'new-primary-secret-key');
  try {
    const decoded = verifyAccessToken(currentToken);
    assert.strictEqual(decoded.userId, '12345');
    console.log('✅ Pass: Current key token verified successfully.');
  } catch (err) {
    console.error('❌ Fail: Current key token verification failed:', err.message);
    process.exit(1);
  }

  // 2. Sign with a fallback secret (key-1) - should pass via fallback
  const fallback1Token = jwt.sign(payload, 'old-fallback-key-1');
  try {
    const decoded = verifyAccessToken(fallback1Token);
    assert.strictEqual(decoded.userId, '12345');
    console.log('✅ Pass: Fallback key 1 token verified successfully.');
  } catch (err) {
    console.error('❌ Fail: Fallback key 1 token verification failed:', err.message);
    process.exit(1);
  }

  // 3. Sign with a fallback secret (key-2) - should pass via fallback
  const fallback2Token = jwt.sign(payload, 'old-fallback-key-2');
  try {
    const decoded = verifyAccessToken(fallback2Token);
    assert.strictEqual(decoded.userId, '12345');
    console.log('✅ Pass: Fallback key 2 token verified successfully.');
  } catch (err) {
    console.error('❌ Fail: Fallback key 2 token verification failed:', err.message);
    process.exit(1);
  }

  // 4. Sign with an untrusted secret - should fail
  const untrustedToken = jwt.sign(payload, 'untrusted-secret-key');
  try {
    verifyAccessToken(untrustedToken);
    console.error('❌ Fail: Untrusted token verification succeeded but should have failed.');
    process.exit(1);
  } catch (err) {
    console.log('✅ Pass: Untrusted key token rejected correctly.');
  }

  console.log('--- JWT SECRET ROTATION TEST COMPLETED SUCCESSFULLY ---\n');
};

runTest();
