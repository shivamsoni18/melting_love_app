import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { signup, sendOtp, verifyOtp, sendForgotPasswordOtp, resetPassword, login } from '../controllers/authController.js';
import { otpRateLimiter } from '../middleware/rateLimit.js';
import { normalizeIndiaMobile } from '../utils/phone.js';
import { env } from '../config/env.js';

const router = express.Router();

// Async error handler wrapper to ensure JSON errors are returned
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((error) => {
    if (!res.headersSent) {
      res.status(error.status || 500).json({ error: error.message || 'Server error' });
    }
  });
};

// Send OTP for signup/mobile verification
router.post('/send-otp', otpRateLimiter, asyncHandler(sendOtp));

// Verify OTP
router.post('/verify-otp', asyncHandler(verifyOtp));

// Signup with verified mobile
router.post('/signup', asyncHandler(signup));

// Forgot password - send OTP (simpler route)
router.post('/forgot-password', otpRateLimiter, asyncHandler(sendForgotPasswordOtp));

// Reset password - verify OTP and reset (simpler route)
router.post('/reset-password', otpRateLimiter, asyncHandler(resetPassword));

// Legacy routes (keeping for backward compatibility)
router.post('/forgot-password/send-otp', otpRateLimiter, asyncHandler(sendForgotPasswordOtp));
router.post('/forgot-password/reset', otpRateLimiter, asyncHandler(resetPassword));

// Legacy email-based signup (keeping for backward compatibility)
router.post('/signup-email', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      role: role || 'customer'
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Check if mobile exists (for UI flow)
router.post('/check-mobile', asyncHandler(async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: 'Mobile number is required' });
    }

    // Normalize mobile number
    const normalizedMobile = normalizeIndiaMobile(mobile);

    // Check if user exists
    const user = await User.findOne({ mobile: normalizedMobile });
    
    return res.json({ exists: !!user });
  } catch (error) {
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    throw error;
  }
}));

// Login with mobile
router.post('/login', asyncHandler(login));

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      mobile: req.user.mobile,
      role: req.user.role
    }
  });
});

export default router;

