import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { sendAdminAlert } from '../services/fast2smsAdminService.js';
import { incrementCouponUsage } from './couponController.js';

// Create order
export const createOrder = async (req, res) => {
  try {
    const { items, subtotal, total, couponCode, discountAmount, shippingAddress, paymentInfo } = req.body;
    const userId = req.user._id || req.user.id;

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    if (!total || total <= 0) {
      return res.status(400).json({ error: 'Valid total amount is required' });
    }

    if (!shippingAddress || !shippingAddress.name || !shippingAddress.address || 
        !shippingAddress.city || !shippingAddress.pincode || !shippingAddress.phone) {
      return res.status(400).json({ error: 'Complete shipping address is required' });
    }

    if (!paymentInfo || !paymentInfo.method) {
      return res.status(400).json({ error: 'Payment information is required' });
    }

    // Fetch product details for order items and validate stock
    const orderItems = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.productId);
        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        // Use qty from request, fallback to quantity for backward compatibility
        const qty = item.qty || item.quantity || 1;

        // Check stock availability
        if (product.stock < qty) {
          throw new Error(`Not enough stock for ${product.name}. Available: ${product.stock}, Requested: ${qty}`);
        }

        // Return only the fields needed for order items (no extra fields that might cause validation errors)
        return {
          productId: item.productId,
          name: product.name || item.name || 'Unknown Product',
          price: item.price || product.price || 0,
          qty: qty,
          image: product.images && product.images.length > 0 ? product.images[0] : (item.image || item.images?.[0] || '')
        };
      })
    );

    // ✅ Reduce stock of each product
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        continue; // Skip if product not found (shouldn't happen after validation above)
      }

      // Use qty from request, fallback to quantity for backward compatibility
      const qty = item.qty || item.quantity || 1;

      // Double-check stock availability before reducing
      if (product.stock < qty) {
        return res.status(400).json({
          error: `Not enough stock for ${product.name}. Available: ${product.stock}, Requested: ${qty}`
        });
      }

      // Reduce stock
      product.stock -= qty;
      
      // Prevent negative stock (extra safety check)
      if (product.stock < 0) {
        product.stock = 0;
      }

      // Save updated stock (use $inc to atomically decrement stock)
      await Product.findByIdAndUpdate(
        item.productId, 
        { $inc: { stock: -qty } },
        { new: true }
      );
    }

    // ✅ Create the order (convert userId to string for Order model)
    // Ensure orderItems only contain the exact fields needed (no extra fields)
    const cleanOrderItems = orderItems.map(item => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      qty: item.qty,
      image: item.image || ''
    }));

    const order = await Order.create({
      userId: userId.toString(),
      items: cleanOrderItems,
      subtotal: subtotal || total, // For backward compatibility
      couponCode: couponCode || null,
      discountAmount: discountAmount || 0,
      total,
      shippingAddress,
      paymentInfo: {
        method: paymentInfo.method,
        razorpayOrderId: paymentInfo.razorpayOrderId,
        razorpayPaymentId: paymentInfo.razorpayPaymentId,
        razorpaySignature: paymentInfo.razorpaySignature,
        status: paymentInfo.method === 'cod' ? 'pending' : (paymentInfo.status || 'pending')
      },
      status: 'pending'
    });

    // Increment coupon usage count if coupon was used
    if (couponCode) {
      await incrementCouponUsage(couponCode);
    }

    // Send admin alert via SMS
    try {
      if (process.env.ADMIN_MOBILE) {
        await sendAdminAlert({
          mobile: process.env.ADMIN_MOBILE,
          message: `New Order: ${order._id} | Amount ₹${order.total} | Items ${order.items.length}`
        });
      }
    } catch (alertError) {
      console.error('Failed to send admin alert:', alertError);
      // Don't fail order creation if admin alert fails
    }

    // Clear cart after successful order creation
    try {
      const cartUserId = typeof userId === 'string' ? userId : userId.toString();
      const cart = await Cart.findOne({ userId: cartUserId });
      if (cart) {
        cart.items = [];
        cart.total = 0;
        await cart.save();
      }
    } catch (cartError) {
      console.error('Error clearing cart:', cartError);
      // Don't fail the order if cart clearing fails
    }

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors || {}).map(err => err.message).join(', ');
      return res.status(400).json({ 
        error: `Validation error: ${validationErrors}`,
        details: error.errors 
      });
    }
    
    // Handle stock errors (from our validation)
    if (error.message && (error.message.includes('not found') || error.message.includes('Not enough stock'))) {
      const statusCode = error.message.includes('not found') ? 404 : 400;
      return res.status(statusCode).json({ error: error.message });
    }
    
    // Generic error
    res.status(500).json({ 
      error: 'Failed to create order',
      message: error.message || 'Unknown error occurred'
    });
  }
};

// Get user's orders
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const orders = await Order.find({ userId: userId.toString() })
      .sort({ createdAt: -1 })
      .populate('items.productId', 'name images');
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get single order by ID (user's own order)
export const getOrderById = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: userId.toString() 
    }).populate('items.productId', 'name images');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('items.productId', 'name images');
    
    // Since userId is stored as string, we need to fetch user details separately
    const ordersWithUsers = await Promise.all(
      orders.map(async (order) => {
        try {
          const User = (await import('../models/User.js')).default;
          const user = await User.findById(order.userId).select('name mobile');
          return {
            ...order.toObject(),
            user: user ? { name: user.name, mobile: user.mobile } : null
          };
        } catch (error) {
          return {
            ...order.toObject(),
            user: null
          };
        }
      })
    );
    
    res.json(ordersWithUsers);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// Get single order by ID (admin only - can view any order)
export const getOrderByIdAdmin = async (req, res) => {
  try {
    const orderId = req.params.id || req.params.orderId; // Support both :id and :orderId
    
    const order = await Order.findById(orderId)
      .populate('items.productId', 'name images');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Process order items to include product details and ensure image field is set
    const orderObject = order.toObject();
    const processedItems = orderObject.items.map((item) => {
      // If productId is populated, use its data
      if (item.productId && typeof item.productId === 'object') {
        const product = item.productId;
        return {
          ...item,
          productId: product._id || item.productId,
          name: item.name || product.name,
          price: item.price || product.price,
          // Use image from order item, or first image from product
          image: item.image || (product.images && product.images.length > 0 ? product.images[0] : ''),
          // Keep product reference for frontend
          product: {
            name: product.name,
            images: product.images || []
          }
        };
      }
      return item;
    });

    // Fetch user details
    try {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(order.userId).select('name mobile');
      
      const orderWithUser = {
        ...orderObject,
        items: processedItems,
        user: user ? { name: user.name, mobile: user.mobile } : null
      };
      
      res.json(orderWithUser);
    } catch (error) {
      res.json({
        ...orderObject,
        items: processedItems,
        user: null
      });
    }
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// Update order status (admin only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status',
        validStatuses 
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

// Bulk update order status (admin only)
export const bulkUpdateOrderStatus = async (req, res) => {
  try {
    const { orderIds, status } = req.body;

    // Validate input
    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({ error: 'Order IDs array is required' });
    }

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status',
        validStatuses 
      });
    }

    // Update all orders
    const updateResult = await Order.updateMany(
      { _id: { $in: orderIds } },
      { status },
      { runValidators: true }
    );

    res.json({
      success: true,
      updatedCount: updateResult.modifiedCount,
      message: `Successfully updated ${updateResult.modifiedCount} order(s) to ${status}`
    });
  } catch (error) {
    console.error('Error bulk updating order status:', error);
    res.status(500).json({ error: 'Failed to bulk update order status' });
  }
};

// Cancel order (user can cancel within 24 hours)
export const cancelOrder = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const orderId = req.params.id;

    // Find the order
    const order = await Order.findOne({ 
      _id: orderId, 
      userId: userId.toString() 
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if order is already cancelled
    if (order.status === 'cancelled') {
      return res.status(400).json({ error: 'Order is already cancelled' });
    }

    // Check if order is already shipped or delivered
    if (order.status === 'shipped' || order.status === 'delivered') {
      return res.status(400).json({ 
        error: `Cannot cancel order that is already ${order.status}` 
      });
    }

    // Check if order was placed within the last 24 hours
    const orderCreatedAt = new Date(order.createdAt);
    const now = new Date();
    const hoursSinceOrder = (now - orderCreatedAt) / (1000 * 60 * 60);

    if (hoursSinceOrder > 24) {
      return res.status(400).json({ 
        error: 'Orders can only be cancelled within 24 hours of placement',
        hoursElapsed: Math.floor(hoursSinceOrder)
      });
    }

    // Restore product stock for each item in the order
    for (const item of order.items) {
      try {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: item.qty } },
          { new: true }
        );
      } catch (stockError) {
        console.error(`Failed to restore stock for product ${item.productId}:`, stockError);
        // Continue with cancellation even if stock restoration fails
      }
    }

    // Update order status to cancelled
    order.status = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};

