const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_keyid123',
  key_secret: process.env.RAZORPAY_SECRET || 'rzp_test_secret456'
});

module.exports = razorpay;
