import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';

// Get all coupons (admin)
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error) {
    console.error('Error fetching coupons:', error);
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
};

// Create a new coupon (admin)
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minPurchaseAmount,
      maxDiscountAmount,
      usageLimit,
      validFrom,
      validUntil,
      isActive
    } = req.body;

    // Validate required fields
    if (!code || !description || !discountType || !discountValue || !validFrom || !validUntil) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate discount value
    if (discountType === 'percentage' && (discountValue <= 0 || discountValue > 100)) {
      return res.status(400).json({ error: 'Percentage discount must be between 0 and 100' });
    }

    if (discountType === 'fixed' && discountValue <= 0) {
      return res.status(400).json({ error: 'Fixed discount must be greater than 0' });
    }

    // Validate dates
    const fromDate = new Date(validFrom);
    const untilDate = new Date(validUntil);
    
    if (untilDate <= fromDate) {
      return res.status(400).json({ error: 'Valid until date must be after valid from date' });
    }

    // Check if coupon code already exists
    const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
    if (existingCoupon) {
      return res.status(400).json({ error: 'Coupon code already exists' });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      description,
      discountType,
      discountValue,
      minPurchaseAmount: minPurchaseAmount || 0,
      maxDiscountAmount: maxDiscountAmount || null,
      usageLimit: usageLimit || null,
      validFrom: fromDate,
      validUntil: untilDate,
      isActive: isActive !== undefined ? isActive : true,
      onePerUser: req.body.onePerUser || false
    });

    await coupon.save();
    res.status(201).json(coupon);
  } catch (error) {
    console.error('Error creating coupon:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
};

// Update a coupon (admin)
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Don't allow updating the code
    delete updates.code;
    
    // Don't allow updating usedCount directly
    delete updates.usedCount;

    // Validate discount value if being updated
    if (updates.discountValue !== undefined) {
      const coupon = await Coupon.findById(id);
      const discountType = updates.discountType || coupon.discountType;
      
      if (discountType === 'percentage' && (updates.discountValue <= 0 || updates.discountValue > 100)) {
        return res.status(400).json({ error: 'Percentage discount must be between 0 and 100' });
      }
      
      if (discountType === 'fixed' && updates.discountValue <= 0) {
        return res.status(400).json({ error: 'Fixed discount must be greater than 0' });
      }
    }

    // Validate dates if being updated
    if (updates.validFrom || updates.validUntil) {
      const coupon = await Coupon.findById(id);
      const fromDate = new Date(updates.validFrom || coupon.validFrom);
      const untilDate = new Date(updates.validUntil || coupon.validUntil);
      
      if (untilDate <= fromDate) {
        return res.status(400).json({ error: 'Valid until date must be after valid from date' });
      }
    }

    const coupon = await Coupon.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    
    if (!coupon) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json(coupon);
  } catch (error) {
    console.error('Error updating coupon:', error);
    res.status(500).json({ error: 'Failed to update coupon' });
  }
};

// Delete a coupon (admin)
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    
    if (!coupon) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
};

// Validate and apply coupon (user)
export const validateCoupon = async (req, res) => {
  try {
    const { code, totalAmount } = req.body;
    const userId = req.user._id || req.user.id;

    if (!code || totalAmount === undefined) {
      return res.status(400).json({ error: 'Coupon code and total amount are required' });
    }

    // Find the coupon
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) {
      return res.status(404).json({ error: 'Invalid coupon code' });
    }

    // Check if coupon is still valid (date range)
    const now = new Date();
    if (now < coupon.validFrom) {
      return res.status(400).json({ error: 'Coupon is not yet valid' });
    }
    if (now > coupon.validUntil) {
      return res.status(400).json({ error: 'Coupon has expired' });
    }

    // Check usage limit
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ error: 'Coupon usage limit reached' });
    }

    // Check if coupon is one per user and if user has already used it
    if (coupon.onePerUser) {
      const existingOrder = await Order.findOne({
        userId: userId.toString(),
        couponCode: coupon.code
      });

      if (existingOrder) {
        return res.status(400).json({ error: 'You have already used this coupon' });
      }
    }

    // Check minimum purchase amount
    if (totalAmount < coupon.minPurchaseAmount) {
      return res.status(400).json({ 
        error: `Minimum purchase amount of ₹${coupon.minPurchaseAmount} required` 
      });
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (totalAmount * coupon.discountValue) / 100;
      // Apply max discount cap if exists
      if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    // Ensure discount doesn't exceed total amount
    discountAmount = Math.min(discountAmount, totalAmount);

    const finalAmount = totalAmount - discountAmount;

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      },
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      finalAmount: parseFloat(finalAmount.toFixed(2))
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
};

// Increment coupon usage count (called when order is placed)
export const incrementCouponUsage = async (couponCode) => {
  try {
    if (!couponCode) return;
    
    await Coupon.findOneAndUpdate(
      { code: couponCode.toUpperCase() },
      { $inc: { usedCount: 1 } }
    );
  } catch (error) {
    console.error('Error incrementing coupon usage:', error);
    // Don't throw error - this shouldn't fail the order
  }
};

