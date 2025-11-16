import express from 'express';
import { 
  getCart, 
  addToCart, 
  updateCartItem, 
  removeCartItem, 
  clearCart,
  getCartTotal,
  mergeCart
} from '../controllers/cartController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All cart routes require authentication
router.use(authMiddleware);

// Get or create cart for user
router.get('/', getCart);

// Get cart total
router.get('/total', getCartTotal);

// Add item to cart
router.post('/', addToCart);

// Update cart item quantity
router.put('/items', updateCartItem);

// Remove item from cart
router.delete('/items', removeCartItem);

// Clear cart
router.delete('/', clearCart);

// Merge guest cart with user cart
router.post('/merge', authMiddleware, mergeCart);

export default router;

