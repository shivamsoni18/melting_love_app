import rateLimit from 'express-rate-limit';
import { normalizeIndiaMobile } from '../utils/phone.js';

// Store for mobile-based rate limiting
const mobileRequestStore = new Map();

// Rate limit window: shorter in development for easier testing
const RATE_LIMIT_WINDOW_MS = process.env.NODE_ENV === 'development' 
  ? 2 * 60 * 1000  // 2 minutes in development
  : 10 * 60 * 1000; // 10 minutes in production

// Cleanup old entries (more frequent in development)
const CLEANUP_INTERVAL = process.env.NODE_ENV === 'development' 
  ? 2 * 60 * 1000  // Every 2 minutes in development
  : 10 * 60 * 1000; // Every 10 minutes in production

setInterval(() => {
  const now = Date.now();
  for (const [mobile, data] of mobileRequestStore.entries()) {
    if (now - data.resetTime > RATE_LIMIT_WINDOW_MS) {
      mobileRequestStore.delete(mobile);
    }
  }
}, CLEANUP_INTERVAL);

// IP-based rate limiter (created once, reused)
// More lenient in development mode
const ipLimiter = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: process.env.NODE_ENV === 'development' ? 20 : 5, // 20 requests in dev, 5 in production
  message: { error: 'Too many requests from this IP. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter that checks both IP and mobile number
 * Limits: 
 * - Development: 20 requests per 2 minutes per IP and per mobile number
 * - Production: 5 requests per 10 minutes per IP and per mobile number
 */
export const otpRateLimiter = (req, res, next) => {
  const mobile = req.body?.mobile;

  // Mobile-based rate limiting (check first)
  if (mobile) {
    try {
      const normalizedMobile = normalizeIndiaMobile(mobile);
      const now = Date.now();
      const mobileData = mobileRequestStore.get(normalizedMobile);

      if (mobileData) {
        const timeSinceFirstRequest = now - mobileData.firstRequest;
        if (timeSinceFirstRequest < RATE_LIMIT_WINDOW_MS) {
          // Still within the rate limit window
          // More lenient in development mode
          const maxRequests = process.env.NODE_ENV === 'development' ? 20 : 5;
          if (mobileData.count >= maxRequests) {
            const remainingTime = Math.ceil((RATE_LIMIT_WINDOW_MS - timeSinceFirstRequest) / 1000);
            return res.status(429).json({
              error: `Too many requests for this mobile number. Please try again in ${remainingTime} seconds.`,
              retryAfter: remainingTime
            });
          }
          mobileData.count += 1;
        } else {
          // Reset the counter
          mobileRequestStore.set(normalizedMobile, {
            count: 1,
            firstRequest: now,
            resetTime: now + RATE_LIMIT_WINDOW_MS,
          });
        }
      } else {
        // First request for this mobile
        mobileRequestStore.set(normalizedMobile, {
          count: 1,
          firstRequest: now,
          resetTime: now + RATE_LIMIT_WINDOW_MS,
        });
      }
    } catch (error) {
      // Invalid mobile number, but let IP limiter handle it
    }
  }

  // Apply IP-based rate limiting
  ipLimiter(req, res, next);
};

