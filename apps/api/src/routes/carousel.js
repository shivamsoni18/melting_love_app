import express from 'express';
import {
  createCarouselSlide,
  getAllCarouselSlides,
  getActiveCarouselSlides,
  getCarouselSlideById,
  updateCarouselSlide,
  deleteCarouselSlide,
} from '../controllers/carouselController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public route - get active slides only
router.get('/active', getActiveCarouselSlides);

// Admin routes - require authentication
router.get('/', authMiddleware, getAllCarouselSlides);
router.get('/:id', authMiddleware, getCarouselSlideById);
router.post('/', authMiddleware, createCarouselSlide);
router.put('/:id', authMiddleware, updateCarouselSlide);
router.delete('/:id', authMiddleware, deleteCarouselSlide);

export default router;

