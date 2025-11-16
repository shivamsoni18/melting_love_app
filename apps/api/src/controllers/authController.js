import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Otp from '../models/Otp.js';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import { normalizeIndiaMobile } from '../utils/phone.js';
import { generateOtp, addMinutes } from '../utils/otp.js';
import { env } from '../config/env.js';
import { sendOtpFast2SMS } from '../services/fast2smsService.js';

/**
 * Send OTP to mobile number
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: 'Mobile number is required' });
    }

    // Normalize mobile number
    const normalizedMobile = normalizeIndiaMobile(mobile);

    // Rate limiting: Check if there's an existing unexpired OTP created < 60 seconds ago
    // More lenient in development mode (30 seconds instead of 60)
    const existingOtp = await Otp.findOne({ mobile: normalizedMobile });
    if (existingOtp) {
      const now = new Date();
      const timeDiff = (now - existingOtp.createdAt) / 1000; // difference in seconds
      const cooldownSeconds = process.env.NODE_ENV === 'development' ? 30 : 60;
      
      if (timeDiff < cooldownSeconds && now < existingOtp.expiresAt) {
        return res.status(429).json({ 
          error: 'Try again shortly',
          retryAfter: Math.ceil(cooldownSeconds - timeDiff)
        });
      }
    }

    // Generate OTP
      const otp = generateOtp();
      const expiresAt = addMinutes(new Date(), env.OTP_EXP_MINUTES);

      // Upsert OTP record (delete existing and create new)
      await Otp.deleteMany({ mobile: normalizedMobile });
      const otpRecord = new Otp({
        mobile: normalizedMobile,
        otp,
        expiresAt
      });
      await otpRecord.save();

      // Send OTP via Fast2SMS (skip promotional route in development to save costs)
      // Only send SMS if DLT is configured (route v3) or in production
      const shouldSendSMS = process.env.NODE_ENV === 'production' || (env.DLT_TEMPLATE_ID && env.DLT_SENDER_ID);
      
      if (shouldSendSMS) {
        try {
          const mobileForSMS = normalizedMobile.slice(-10); // Get last 10 digits
          await sendOtpFast2SMS(mobileForSMS, otp);
        } catch (smsError) {
          console.error('Failed to send OTP via Fast2SMS:', smsError);
          // Don't fail the request if SMS sending fails - OTP is already saved in DB
        }
      } else {
        console.log('Skipping Fast2SMS promotional route in development. Use OTP "111111" for testing.');
      }

      return res.json({ message: 'OTP sent' });
  } catch (error) {
    console.error('Error in sendOtp:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Verify OTP for mobile number
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({ error: 'Mobile number and OTP are required' });
    }

    // Normalize mobile number
    const normalizedMobile = normalizeIndiaMobile(mobile);

    // Development bypass: Accept "111111" as valid OTP (even without OTP record)
    // Check if not production (allows development, test, or undefined NODE_ENV)
    const isDevBypass = process.env.NODE_ENV !== 'production' && otp?.trim() === '111111';
    
    if (!isDevBypass) {
      // Manual OTP verification
      const otpRecord = await Otp.findOne({ mobile: normalizedMobile }).sort({ createdAt: -1 });
      
      if (!otpRecord) {
        return res.status(400).json({ error: 'OTP not found' });
      }

      // Check if expired
      const now = new Date();
      if (now > otpRecord.expiresAt) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ error: 'OTP has expired' });
      }

      // Check OTP mismatch
      if (otpRecord.otp !== otp) {
        otpRecord.attempts += 1;
        await otpRecord.save();

        if (otpRecord.attempts > 5) {
          await Otp.deleteOne({ _id: otpRecord._id });
          return res.status(429).json({ error: 'Maximum attempts exceeded. Please request a new OTP' });
        }

        return res.status(400).json({ error: 'Invalid OTP' });
      }

      // Success: delete all OTPs for that mobile
      await Otp.deleteMany({ mobile: normalizedMobile });
    } else {
      // Development bypass: Clean up any existing OTP records
      await Otp.deleteMany({ mobile: normalizedMobile });
    }

    return res.json({ verified: true });
  } catch (error) {
    console.error('Error in verifyOtp:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Signup with OTP verification
 * Flow: User provides name, mobile, password, and OTP
 * Backend verifies OTP, creates user, and returns JWT
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const signup = async (req, res) => {
  try {
    const { name, password, mobile, otp } = req.body;

    console.log('[SIGNUP] Request body:', { name, mobile, hasPassword: !!password, hasOtp: !!otp, otpValue: otp });

    // Check each field individually for better error messages (handle empty strings)
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!password || password.trim() === '') {
      return res.status(400).json({ error: 'Password is required' });
    }
    if (!mobile || mobile.trim() === '') {
      return res.status(400).json({ error: 'Mobile number is required' });
    }
    if (!otp || otp.trim() === '') {
      return res.status(400).json({ error: 'OTP is required' });
    }

    // Normalize mobile number
    let normalizedMobile;
    try {
      normalizedMobile = normalizeIndiaMobile(mobile);
    } catch (error) {
      console.error('[SIGNUP] Mobile normalization error:', error.message);
      return res.status(400).json({ error: error.message || 'Invalid mobile number' });
    }

    // Development bypass: Accept "111111" as valid OTP (even without OTP record)
    // Check if not production (allows development, test, or undefined NODE_ENV)
    const isDevBypass = process.env.NODE_ENV !== 'production' && otp?.trim() === '111111';
    console.log('[SIGNUP] OTP verification:', { 
      otp, 
      otpTrimmed: otp?.trim(),
      nodeEnv: process.env.NODE_ENV, 
      isDevBypass,
      isNotProduction: process.env.NODE_ENV !== 'production'
    });
    
    if (!isDevBypass) {
      // Verify OTP first
      const otpRecord = await Otp.findOne({ mobile: normalizedMobile }).sort({ createdAt: -1 });
      
      if (!otpRecord) {
        console.log('[SIGNUP] No OTP record found for mobile:', normalizedMobile);
        return res.status(400).json({ error: 'OTP not found. Please request a new OTP.' });
    }

      // Check if expired
      const now = new Date();
      if (now > otpRecord.expiresAt) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
      }

      // Check OTP mismatch
      if (otpRecord.otp !== otp) {
        otpRecord.attempts += 1;
        await otpRecord.save();

        if (otpRecord.attempts > 5) {
          await Otp.deleteOne({ _id: otpRecord._id });
          return res.status(429).json({ error: 'Maximum attempts exceeded. Please request a new OTP' });
        }

        return res.status(400).json({ error: 'Invalid OTP' });
      }

      // OTP verified successfully - delete OTP record
      await Otp.deleteMany({ mobile: normalizedMobile });
    } else {
      // Development bypass: Clean up any existing OTP records
      await Otp.deleteMany({ mobile: normalizedMobile });
    }

    // Check for duplicate mobile
    const existingUser = await User.findOne({ mobile: normalizedMobile });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists with this mobile' });
    }

    // Hash password with bcrypt (as per requirement)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User with isMobileVerified:true
    // Explicitly set email to undefined (not null) to avoid unique index conflicts
    // Create with temporary password to pass validation, then update with hashed password
    const userData = {
      name: name.trim(),
      mobile: normalizedMobile,
      password: 'temppass123', // Temporary to pass minlength validation
      isMobileVerified: true,
      role: 'customer'
    };
    // Don't include email field at all (undefined) to work with sparse unique index
    const user = new User(userData);
    
    // Save user (this will trigger pre-save hook which hashes 'temp')
    try {
      await user.save();
    } catch (saveError) {
      // Handle duplicate key errors (email or mobile)
      if (saveError.code === 11000) {
        console.error('[SIGNUP] Duplicate key error:', {
          keyPattern: saveError.keyPattern,
          keyValue: saveError.keyValue,
          message: saveError.message
        });
        
        // If it's a mobile duplicate, we should have caught this earlier, but handle it anyway
        if (saveError.keyPattern?.mobile) {
          return res.status(409).json({ error: 'User already exists with this mobile' });
        }
        
        // If it's an email duplicate (with null), check if user actually exists by mobile
        if (saveError.keyPattern?.email) {
          const existingUser = await User.findOne({ mobile: normalizedMobile });
          if (existingUser) {
            return res.status(409).json({ error: 'User already exists with this mobile' });
          }
          // This is a database index configuration issue
          // The email index should be sparse to allow multiple null values
          console.error('[SIGNUP] Database index issue: email unique index is not sparse');
          return res.status(500).json({ 
            error: 'Database configuration error. Please contact support.',
            details: 'Email index configuration issue'
          });
        }
      }
      // Re-throw other errors to be handled by outer catch
      throw saveError;
    }
    
    // Update password directly using MongoDB update to bypass pre-save hook
    // This ensures we use the password hashed in the controller as required
    await User.collection.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } }
    );

    // Issue JWT (7d) with { userId:user._id, role:'customer' }
    const token = jwt.sign(
      { userId: user._id, role: 'customer' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Return { user:{id,name,mobile}, token }
    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        mobile: user.mobile
      },
      token
    });
  } catch (error) {
    console.error('Error in signup:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }

    // Handle duplicate key error (MongoDB unique constraint)
    if (error.code === 11000) {
      return res.status(409).json({ error: 'User already exists with this mobile' });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Send OTP for forgot password
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: 'Mobile number is required' });
    }

    // Normalize mobile number
    const normalizedMobile = normalizeIndiaMobile(mobile);

    // Check if user exists
    const user = await User.findOne({ mobile: normalizedMobile });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If a user exists with this mobile, an OTP will be sent' });
    }

    // Rate limiting: Check if there's an existing unexpired OTP created < 60 seconds ago
    // More lenient in development mode (30 seconds instead of 60)
    const existingOtp = await Otp.findOne({ mobile: normalizedMobile });
    if (existingOtp) {
      const now = new Date();
      const timeDiff = (now - existingOtp.createdAt) / 1000; // difference in seconds
      const cooldownSeconds = process.env.NODE_ENV === 'development' ? 30 : 60;
      
      if (timeDiff < cooldownSeconds && now < existingOtp.expiresAt) {
        return res.status(429).json({ 
          error: 'Try again shortly',
          retryAfter: Math.ceil(cooldownSeconds - timeDiff)
        });
      }
    }

    // Generate OTP
    const otp = generateOtp();
    const expiresAt = addMinutes(new Date(), env.OTP_EXP_MINUTES);

    // Upsert OTP record (delete existing and create new)
    await Otp.deleteMany({ mobile: normalizedMobile });
    const otpRecord = new Otp({
      mobile: normalizedMobile,
      otp,
      expiresAt
    });
    await otpRecord.save();

    // Send OTP via Fast2SMS (skip promotional route in development to save costs)
    // Only send SMS if DLT is configured (route v3) or in production
    const shouldSendSMS = process.env.NODE_ENV === 'production' || (env.DLT_TEMPLATE_ID && env.DLT_SENDER_ID);
    
    if (shouldSendSMS) {
      try {
        const mobileForSMS = normalizedMobile.slice(-10); // Get last 10 digits
        await sendOtpFast2SMS(mobileForSMS, otp);
      } catch (smsError) {
        console.error('Failed to send OTP via Fast2SMS:', smsError);
        // Don't fail the request if SMS sending fails - OTP is already saved in DB
      }
    } else {
      console.log('Skipping Fast2SMS promotional route in development. Use OTP "111111" for testing.');
    }

    return res.json({ message: 'If a user exists with this mobile, an OTP will be sent' });
  } catch (error) {
    console.error('Error in sendForgotPasswordOtp:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Reset password after OTP verification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const resetPassword = async (req, res) => {
  try {
    const { mobile, otp, newPassword } = req.body;

    if (!mobile || !otp || !newPassword) {
      return res.status(400).json({ error: 'Mobile number, OTP, and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Normalize mobile number
    const normalizedMobile = normalizeIndiaMobile(mobile);

    // Development bypass: Accept "111111" as valid OTP (even without OTP record)
    // Check if not production (allows development, test, or undefined NODE_ENV)
    const isDevBypass = process.env.NODE_ENV !== 'production' && otp?.trim() === '111111';
    
    if (!isDevBypass) {
      // Verify OTP
      const otpRecord = await Otp.findOne({ mobile: normalizedMobile }).sort({ createdAt: -1 });
      
      if (!otpRecord) {
        return res.status(400).json({ error: 'OTP not found' });
      }

      // Check if expired
      const now = new Date();
      if (now > otpRecord.expiresAt) {
        await Otp.deleteOne({ _id: otpRecord._id });
        return res.status(400).json({ error: 'OTP has expired' });
      }

      // Check OTP mismatch
      if (otpRecord.otp !== otp) {
        otpRecord.attempts += 1;
        await otpRecord.save();

        if (otpRecord.attempts > 5) {
          await Otp.deleteOne({ _id: otpRecord._id });
          return res.status(429).json({ error: 'Maximum attempts exceeded. Please request a new OTP' });
        }

        return res.status(400).json({ error: 'Invalid OTP' });
      }

      // OTP verified - delete OTP record
      await Otp.deleteMany({ mobile: normalizedMobile });
    } else {
      // Development bypass: Clean up any existing OTP records
      await Otp.deleteMany({ mobile: normalizedMobile });
    }

    // Find user
    const user = await User.findOne({ mobile: normalizedMobile });
    if (!user) {
      await Otp.deleteMany({ mobile: normalizedMobile });
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await User.collection.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } }
    );

    // Delete OTP record
    await Otp.deleteMany({ mobile: normalizedMobile });

    return res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error in resetPassword:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Login with mobile/email and password
 * Supports both mobile and email login for admin users
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const login = async (req, res) => {
  try {
    const { mobile, email, password } = req.body;

    // Check if password is provided
    if (!password) {
      return res.status(400).json({ error: 'Password is required' });
    }

    // Check if either mobile or email is provided
    if (!mobile && !email) {
      return res.status(400).json({ error: 'Mobile number or email is required' });
    }

    let user;

    // Try to find user by email first (for admin login)
    if (email) {
      user = await User.findOne({ email: email.toLowerCase().trim() });
    }

    // If not found by email, try mobile
    if (!user && mobile) {
      try {
        // Normalize mobile number
        const normalizedMobile = normalizeIndiaMobile(mobile);
        user = await User.findOne({ mobile: normalizedMobile });
      } catch (error) {
        // If mobile normalization fails, user will be null
        // This will result in "Invalid credentials" below
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Fetch user's cart from database with populated product details
    const cart = await Cart.findOne({ userId: user._id }).populate('items.productId');

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      },
      token,
      cart: cart ? cart.items : []
    });
  } catch (error) {
    console.error('Error in login:', error);
    
    // Handle validation errors from normalizeIndiaMobile
    if (error.message === 'Invalid Indian mobile') {
      return res.status(400).json({ error: error.message });
    }
    
    return res.status(500).json({ error: 'Server error' });
  }
};

