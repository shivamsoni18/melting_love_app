import express from 'express';
import {
  getAnnouncementBar,
  updateAnnouncementBar,
  resetAnnouncementBar,
} from '../controllers/announcementBarController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public route - get announcement bar settings
router.get('/', getAnnouncementBar);

// Admin routes - require authentication
router.put('/', authMiddleware, updateAnnouncementBar);
router.post('/reset', authMiddleware, resetAnnouncementBar);

export default router;

