const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-production-key-change-me-123456';
const JWT_PREVIOUS_SECRETS = process.env.JWT_PREVIOUS_SECRETS ? process.env.JWT_PREVIOUS_SECRETS.split(',') : [];

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh-token-secret-change-me-7890';
const JWT_PREVIOUS_REFRESH_SECRETS = process.env.JWT_PREVIOUS_REFRESH_SECRETS ? process.env.JWT_PREVIOUS_REFRESH_SECRETS.split(',') : [];

/**
 * Verify access token against the primary secret, with fallback to previous secrets.
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    // If invalid signature or expired, attempt previous secrets
    for (const prevSecret of JWT_PREVIOUS_SECRETS) {
      try {
        return jwt.verify(token, prevSecret.trim());
      } catch (subErr) {
        // Keep checking other previous secrets
      }
    }
    throw err; // Re-throw the original verification error if all fallback secrets fail
  }
};

/**
 * Verify refresh token against the primary refresh secret, with fallback.
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET);
  } catch (err) {
    for (const prevSecret of JWT_PREVIOUS_REFRESH_SECRETS) {
      try {
        return jwt.verify(token, prevSecret.trim());
      } catch (subErr) {
        // Keep checking
      }
    }
    throw err;
  }
};

module.exports = {
  verifyAccessToken,
  verifyRefreshToken,
  JWT_SECRET,
  JWT_REFRESH_SECRET
};
