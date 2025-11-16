import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { authMiddleware } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';
import { paymentReceiptEmail } from '../emailTemplates/paymentReceiptEmail.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

const router = express.Router();

// Initialize Razorpay instance
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
};

// Create Razorpay order
router.post('/razorpay/create-order', authMiddleware, async (req, res) => {
  try {
    const { amount, currency = 'INR' } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    // Check if Razorpay credentials are configured
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ 
        error: 'Razorpay credentials not configured',
        details: 'Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file'
      });
    }

    // Initialize Razorpay
    const razorpay = getRazorpayInstance();

    // Create order
    // Amount should be in paise (smallest currency unit)
    // For INR: 1 rupee = 100 paise
    const orderAmount = Math.round(amount * 100);

    const orderOptions = {
      amount: orderAmount,
      currency: currency,
      receipt: `receipt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      notes: {
        userId: req.user._id || req.user.id,
        userEmail: req.user.email
      }
    };

    const order = await razorpay.orders.create(orderOptions);

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      status: order.status,
      created_at: order.created_at
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    
    if (error.error) {
      // Razorpay API error
      return res.status(400).json({ 
        error: 'Failed to create payment order',
        details: error.error.description || error.error.message || 'Unknown error'
      });
    }
    
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

// Verify Razorpay payment
router.post('/razorpay/verify', authMiddleware, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validation
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification data is required' });
    }

    // Check if Razorpay credentials are configured
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ 
        error: 'Razorpay credentials not configured',
        details: 'Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file'
      });
    }

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    const isSignatureValid = generated_signature === razorpay_signature;

    if (isSignatureValid) {
      // Optionally fetch payment details from Razorpay
      try {
        const razorpay = getRazorpayInstance();
        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        // Send payment receipt email
        try {
          // Find the order associated with this Razorpay order
          const order = await Order.findOne({ 
            'paymentInfo.razorpayOrderId': razorpay_order_id 
          });
          
          if (order) {
            const user = await User.findById(order.userId).select('name email');
            if (user && user.email) {
              const orderData = {
                orderId: order._id.toString(),
                total: order.total,
                items: order.items
              };
              const paymentData = {
                id: razorpay_payment_id
              };
              await sendEmail({ to: user.email, subject: "Payment Successful ✅", html: paymentReceiptEmail(user.name, orderData, paymentData) });
            }
          }
        } catch (emailError) {
          console.error('Failed to send payment receipt email:', emailError);
          // Don't fail payment verification if email fails
        }

        res.json({
          success: true,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
          signature: razorpay_signature,
          paymentDetails: {
            status: payment.status,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            created_at: payment.created_at
          }
        });
      } catch (fetchError) {
        // If fetching payment details fails, still return success if signature is valid
        console.error('Error fetching payment details:', fetchError);
        res.json({
          success: true,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
          signature: razorpay_signature
        });
      }
    } else {
      res.status(400).json({ 
        error: 'Payment verification failed',
        details: 'Invalid signature'
      });
    }
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

export default router;

