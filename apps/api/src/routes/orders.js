import express from 'express';
import { 
  createOrder, 
  getUserOrders, 
  getOrderById
} from '../controllers/orderController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All order routes require authentication
router.use(authMiddleware);

// Create order
router.post('/', createOrder);

// Get user's orders
router.get('/', getUserOrders);

// Get single order by ID (user's own order)
router.get('/:id', getOrderById);

export default router;

