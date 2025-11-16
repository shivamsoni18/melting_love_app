import express from "express";
import { createProduct, getProducts, getProductById, updateProduct, deleteProduct } from "../controllers/productController.js";
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all products
router.get("/", getProducts);

// Get single product by ID
router.get("/:id", getProductById);

// Create new product (protected - admin only)
router.post("/", authMiddleware, adminMiddleware, createProduct);

// Update product (protected - admin only)
router.put("/:id", authMiddleware, adminMiddleware, updateProduct);

// Delete product (protected - admin only)
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

export default router;
