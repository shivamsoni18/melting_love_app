import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// Get or create cart for user
export const getCart = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = await Cart.create({ userId, items: [], total: 0 });
    }

    // ✅ Remove items that are out of stock
    if (cart.items && cart.items.length > 0) {
      const itemsToKeep = [];
      const removedItems = [];

      for (const item of cart.items) {
        try {
          const product = await Product.findById(item.productId);
          
          // Remove item if product doesn't exist or is out of stock
          if (!product || product.stock === 0) {
            removedItems.push({
              productId: item.productId,
              name: product?.name || 'Unknown Product',
              reason: !product ? 'Product not found' : 'Out of stock'
            });
            continue; // Skip this item
          }

          // Also update quantity if it exceeds available stock
          if (item.qty > product.stock) {
            // Reduce quantity to available stock
            item.qty = product.stock;
            // Update price in case it changed
            item.price = product.price;
          } else {
            // Update price in case it changed
            item.price = product.price;
          }

          itemsToKeep.push(item);
        } catch (error) {
          console.error(`Error checking product ${item.productId}:`, error);
          // If we can't check the product, keep it in cart (don't remove)
          itemsToKeep.push(item);
        }
      }

      // Update cart with filtered items
      cart.items = itemsToKeep;
      
      // Save cart if items were removed
      if (removedItems.length > 0) {
        await cart.save();
        console.log(`Removed ${removedItems.length} out-of-stock items from cart for user ${userId}`);
      }
    }
    
    res.json(cart);
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const { productId, qty } = req.body;
    
    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const userId = req.user._id || req.user.id;
    const quantity = qty || 1;

    // Fetch product to get price and stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check stock availability
    if (product.stock <= 0) {
      return res.status(400).json({ error: 'Product is out of stock' });
    }

    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = await Cart.create({ userId, items: [], total: 0 });
    }

    // Check if product already in cart
    const existingItem = cart.items.find(
      item => item.productId.toString() === productId
    );

    // Calculate total quantity after adding
    const currentQty = existingItem ? existingItem.qty : 0;
    const newQty = currentQty + quantity;

    // Validate stock availability
    if (newQty > product.stock) {
      return res.status(400).json({ 
        error: `Not enough stock available. Available: ${product.stock}, Requested: ${newQty}` 
      });
    }

    if (existingItem) {
      // Update quantity and price (in case price changed)
      existingItem.qty = newQty;
      existingItem.price = product.price;
    } else {
      // Add new item
      cart.items.push({ 
        productId, 
        qty: quantity,
        price: product.price 
      });
    }

    await cart.save(); // This will auto-calculate total
    res.json(cart);
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Failed to add item to cart' });
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({ error: 'Product ID and quantity are required' });
    }

    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const item = cart.items.find(
      item => item.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      cart.items = cart.items.filter(
        item => item.productId.toString() !== productId
      );
    } else {
      // Fetch product to check stock
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Validate stock availability
      if (quantity > product.stock) {
        return res.status(400).json({ 
          error: `Not enough stock available. Available: ${product.stock}, Requested: ${quantity}` 
        });
      }

      // Update quantity
      item.qty = quantity;
      // Refresh price from product (in case it changed)
      item.price = product.price;
    }

    await cart.save(); // This will auto-calculate total
    res.json(cart);
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
};

// Remove item from cart
export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    cart.items = cart.items.filter(
      item => item.productId.toString() !== productId
    );

    await cart.save(); // This will auto-calculate total
    res.json(cart);
  } catch (error) {
    console.error('Error removing cart item:', error);
    res.status(500).json({ error: 'Failed to remove cart item' });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    cart.items = [];
    cart.total = 0;
    await cart.save();
    res.json(cart);
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};

// Get cart total
export const getCartTotal = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const cart = await Cart.findOne({ userId });

    if (!cart) {
      return res.json({ total: 0, itemCount: 0 });
    }

    const itemCount = cart.items.reduce((sum, item) => sum + item.qty, 0);
    res.json({ 
      total: cart.total || 0, 
      itemCount 
    });
  } catch (error) {
    console.error('Error calculating cart total:', error);
    res.status(500).json({ error: 'Failed to calculate cart total' });
  }
};

// Merge guest cart with user cart
export const mergeCart = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { guestCart } = req.body;

    // Validate guestCart
    if (!Array.isArray(guestCart)) {
      return res.status(400).json({ error: 'guestCart must be an array' });
    }

    // Step 1: Fetch user cart from DB
    let userCart = await Cart.findOne({ userId });
    
    if (!userCart) {
      userCart = await Cart.create({ userId, items: [], total: 0 });
    }

    // Step 2: Create a map for fast merging (key: productId as string, value: cart item)
    const cartMap = new Map();
    
    // Step 3: For each item in DB cart → add to map
    for (const item of userCart.items) {
      const productIdStr = item.productId.toString();
      cartMap.set(productIdStr, {
        productId: item.productId,
        qty: item.qty,
        price: item.price
      });
    }

    // Step 4: For each item in guestCart
    for (const guestItem of guestCart) {
      const { productId, qty } = guestItem;

      if (!productId || !qty || qty <= 0) {
        continue; // Skip invalid items
      }

      // Fetch product to get price and validate stock
      const product = await Product.findById(productId);
      if (!product) {
        console.warn(`Product ${productId} not found, skipping`);
        continue;
      }

      if (product.stock <= 0) {
        console.warn(`Product ${productId} is out of stock, skipping`);
        continue;
      }

      const productIdStr = productId.toString();
      const existingItem = cartMap.get(productIdStr);

      if (existingItem) {
        // If exists → sum quantities
        const newQty = existingItem.qty + qty;
        
        // Validate stock availability
        if (newQty > product.stock) {
          // Cap at available stock
          existingItem.qty = product.stock;
        } else {
          existingItem.qty = newQty;
        }
        
        // Update price in case it changed
        existingItem.price = product.price;
      } else {
        // Else → add as new
        const finalQty = qty > product.stock ? product.stock : qty;
        cartMap.set(productIdStr, {
          productId: productId,
          qty: finalQty,
          price: product.price
        });
      }
    }

    // Step 5: Convert map back to array and save merged cart to DB
    userCart.items = Array.from(cartMap.values());
    await userCart.save(); // This will auto-calculate total

    // Step 6: Return merged cart in response
    res.json(userCart);
  } catch (error) {
    console.error('Error merging cart:', error);
    res.status(500).json({ error: 'Failed to merge cart' });
  }
};

