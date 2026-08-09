const express = require('express');
const Razorpay = require('razorpay');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const razorpay = new Razorpay({
  key_id: process.env.Razorpay_KEY_ID,
  key_secret: process.env.Razorpay_KEY_SECRET,
});

router.post('/create-order', authMiddleware, async (req, res) => {
  const { amount, currency = 'INR', receipt } = req.body;
  const paymentOrder = await razorpay.orders.create({ amount, currency, receipt, payment_capture: 1 });
  res.json(paymentOrder);
});

module.exports = router;
