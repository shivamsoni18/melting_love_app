import express from 'express';
import { getAllOrders, updateOrderStatus, getOrderByIdAdmin, bulkUpdateOrderStatus } from '../controllers/orderController.js';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { getAllUsers, createAdminUser } from '../controllers/userController.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// Get dashboard statistics (admin only)
router.get('/dashboard', getDashboardStats);

// Get all orders (admin only)
router.get('/orders', getAllOrders);

// Get single order by ID (admin only)
router.get('/orders/:id', getOrderByIdAdmin);

// Update order status (admin only)
router.put('/orders/:orderId/status', updateOrderStatus);

// Bulk update order status (admin only)
router.put('/orders/bulk-status', bulkUpdateOrderStatus);

// Get all users (admin only)
router.get('/users', getAllUsers);

// Create admin user (admin only)
router.post('/users', createAdminUser);

export default router;

