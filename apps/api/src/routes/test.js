import express from 'express';
import { sendOtpFast2SMS } from '../services/fast2smsService.js';

const router = express.Router();

router.get("/otp", async (req, res) => {
  try {
    await sendOtpFast2SMS("8866469131", "123456");
    res.json({ success: true });
  } catch (error) {
    console.error('Test OTP error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

