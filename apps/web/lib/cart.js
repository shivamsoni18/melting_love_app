import { getApiUrl } from './config.js';

// Get auth headers with JWT token
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Check if user is authenticated
const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

export const cartService = {
  // Get cart from API
  async getCart() {
    try {
      // Only call API if user is authenticated
      if (!isAuthenticated()) {
        return this.getCartFromStorage();
      }
      
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/cart`, {
        headers: getAuthHeaders(),
        // credentials not needed when CORS origin is "*"
        credentials: 'omit',
      }).catch((fetchError) => {
        // Handle network errors (CORS, connection refused, etc.)
        console.warn('Cart API request failed:', fetchError.message);
        throw fetchError;
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid, use localStorage
          return this.getCartFromStorage();
        }
        // For other errors, log but don't throw - fallback to localStorage
        console.warn(`Cart API returned ${response.status}:`, await response.text().catch(() => ''));
        return this.getCartFromStorage();
      }

      const cart = await response.json();
      // Save to localStorage as backup (silent to avoid triggering events on read)
      this.saveCartToStorage(cart, true);
      return cart;
    } catch (error) {
      // Handle network errors gracefully (CORS, connection refused, etc.)
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.warn('Cart API unavailable, using localStorage:', error.message);
      } else {
        console.error('Error fetching cart:', error);
      }
      // Fallback to localStorage
      const storageCart = this.getCartFromStorage();
      return storageCart;
    }
  },

  // Add item to cart via API
  async addToCart(productId, quantity = 1) {
    try {
      // Only call API if user is authenticated
      if (!isAuthenticated()) {
        // User not authenticated, using localStorage
        return this.addToCartStorage(productId, quantity);
      }

      const response = await fetch(`${getApiUrl()}/cart`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ productId, qty: quantity }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, use localStorage
          return this.addToCartStorage(productId, quantity);
        }
        // Try to get error message from response
        let errorMessage = 'Failed to add to cart';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const cart = await response.json();
      // Also save to localStorage as backup
      this.saveCartToStorage(cart);
      return cart;
    } catch (error) {
      console.error('Error adding to cart (API):', error);
      // Fallback to localStorage
      return this.addToCartStorage(productId, quantity);
    }
  },

  // LocalStorage fallback methods
  getCartFromStorage() {
    const cartData = localStorage.getItem('cart');
    return cartData ? JSON.parse(cartData) : { items: [] };
  },

  saveCartToStorage(cart, silent = false) {
    localStorage.setItem('cart', JSON.stringify(cart));
    // Dispatch event to notify other components (only if not silent)
    if (!silent && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('cartUpdated'));
    }
  },

  addToCartStorage(productId, quantity = 1) {
    const cart = this.getCartFromStorage();
    if (!cart.items) {
      cart.items = [];
    }
    const existingItem = cart.items.find(
      item => item.productId === productId || item.productId?.toString() === productId
    );

    if (existingItem) {
      // Handle both 'qty' and 'quantity' field names
      existingItem.qty = (existingItem.qty || existingItem.quantity || 0) + quantity;
      if (existingItem.quantity !== undefined) {
        delete existingItem.quantity;
      }
    } else {
      cart.items.push({ productId, qty: quantity });
    }

    this.saveCartToStorage(cart);
    return cart;
  },

  // Get cart count
  async getCartCount() {
    try {
      const cart = await this.getCart();
      if (!cart.items) return 0;
      return cart.items.reduce((total, item) => total + (item.qty || item.quantity || 0), 0);
    } catch (error) {
      const cart = this.getCartFromStorage();
      if (!cart.items) return 0;
      return cart.items.reduce((total, item) => total + (item.qty || item.quantity || 0), 0);
    }
  },

  // Update cart item quantity
  async updateCartItemQuantity(productId, quantity) {
    try {
      // Only call API if user is authenticated
      if (isAuthenticated()) {
        try {
          const response = await fetch(`${getApiUrl()}/cart/items`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ productId, quantity }),
          });

          if (response.ok) {
            const updatedCart = await response.json();
            this.saveCartToStorage(updatedCart);
            return updatedCart;
          } else if (response.status === 401) {
            // Token expired, fall through to localStorage
            console.log('Authentication failed, using localStorage');
          } else {
            // Try to get error message from response (e.g., stock validation errors)
            let errorMessage = 'Failed to update cart item';
            try {
              const errorData = await response.json();
              errorMessage = errorData.error || errorMessage;
            } catch (e) {
              errorMessage = response.statusText || errorMessage;
            }
            throw new Error(errorMessage);
          }
        } catch (apiError) {
          console.log('API update failed, using localStorage');
        }
      }

      // Fallback to localStorage
      const cartStorage = this.getCartFromStorage();
      if (!cartStorage.items) {
        cartStorage.items = [];
      }
      const itemStorage = cartStorage.items.find(
        (i) => i.productId === productId || i.productId?.toString() === productId
      );
      
      if (itemStorage) {
        if (quantity <= 0) {
          cartStorage.items = cartStorage.items.filter(
            (i) => i.productId !== productId && i.productId?.toString() !== productId
          );
        } else {
          itemStorage.qty = quantity;
          if (itemStorage.quantity !== undefined) {
            delete itemStorage.quantity;
          }
        }
        this.saveCartToStorage(cartStorage);
        return cartStorage;
      }

      throw new Error('Item not found');
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  async removeFromCart(productId) {
    try {
      // Only call API if user is authenticated
      if (isAuthenticated()) {
        try {
          const response = await fetch(`${getApiUrl()}/cart/items`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
            body: JSON.stringify({ productId }),
          });

          if (response.ok) {
            const updatedCart = await response.json();
            this.saveCartToStorage(updatedCart);
            return updatedCart;
          } else if (response.status === 401) {
            // Token expired, fall through to localStorage
            console.log('Authentication failed, using localStorage');
          }
        } catch (apiError) {
          console.log('API delete failed, using localStorage');
        }
      }

      // Fallback to localStorage
      const cartStorage = this.getCartFromStorage();
      if (!cartStorage.items) {
        cartStorage.items = [];
      }
      cartStorage.items = cartStorage.items.filter(
        (i) => i.productId !== productId && i.productId?.toString() !== productId
      );
      this.saveCartToStorage(cartStorage);
      return cartStorage;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  },

  // Clear entire cart
  async clearCart() {
    try {
      // Only call API if user is authenticated
      if (isAuthenticated()) {
        try {
          const response = await fetch(`${getApiUrl()}/cart`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          });

          if (response.ok) {
            const clearedCart = await response.json();
            this.saveCartToStorage(clearedCart);
            return clearedCart;
          } else if (response.status === 401) {
            // Token expired, fall through to localStorage
            console.log('Authentication failed, using localStorage');
          }
        } catch (apiError) {
          console.log('API clear failed, using localStorage');
        }
      }

      // Fallback to localStorage
      const emptyCart = { items: [], total: 0 };
      this.saveCartToStorage(emptyCart);
      return emptyCart;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  },

  // Merge guest cart with user cart on login
  async mergeCartOnLogin(userId) {
    try {
      // Merging cart on login
      
      // Get guest cart from localStorage (guest users can't use API)
      const storageCart = this.getCartFromStorage();
      const guestCart = storageCart && storageCart.items && storageCart.items.length > 0 
        ? storageCart 
        : { items: [] };
      
        // Guest cart from localStorage

      // Get user's existing cart from database (now using JWT)
      let userCart;
      try {
        const response = await fetch(`${getApiUrl()}/cart`, {
          headers: getAuthHeaders(),
        });
        if (response.ok) {
          userCart = await response.json();
          // User cart found
        } else {
          userCart = { items: [] };
          // User cart not found, creating new
        }
      } catch (error) {
        // Could not fetch user cart (using guest cart)
        userCart = { items: [] };
      }

      // Merge carts: add guest items to user cart (if guest cart has items)
      if (guestCart.items && guestCart.items.length > 0) {
        // Merging guest items into user cart
        for (const guestItem of guestCart.items) {
          // Handle both 'qty' and 'quantity' field names
          const guestQty = guestItem.qty || guestItem.quantity || 0;
          
          // Check if item already exists in user cart
          const existingItem = userCart.items?.find(
            item => item.productId && item.productId.toString() === guestItem.productId.toString()
          );

          if (existingItem) {
            // Update quantity by adding guest quantity
            const existingQty = existingItem.qty || existingItem.quantity || 0;
            const newQuantity = existingQty + guestQty;
            console.log('➕ Updating existing item:', guestItem.productId, 'quantity:', newQuantity);
            // Update in database
            await fetch(`${getApiUrl()}/cart/items`, {
              method: 'PUT',
              headers: getAuthHeaders(),
              body: JSON.stringify({ 
                productId: existingItem.productId.toString(), 
                quantity: newQuantity 
              }),
            }).catch(err => console.log('Update error:', err));
          } else {
            // Add new item to user cart via API
            console.log('➕ Adding new item:', guestItem.productId, 'quantity:', guestQty);
            await fetch(`${getApiUrl()}/cart`, {
              method: 'POST',
              headers: getAuthHeaders(),
              body: JSON.stringify({ 
                productId: guestItem.productId.toString(), 
                qty: guestQty 
              }),
            }).catch(err => console.log('Add error:', err));
          }
        }
      }

      // Clear localStorage cart to force fresh load from API
      localStorage.removeItem('cart');
      
      // Wait a bit for all API calls to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Load the final user cart from API (now using JWT)
      const finalCart = await this.getCart();
      // Final cart loaded
      this.saveCartToStorage(finalCart);
      return finalCart;
    } catch (error) {
      console.error('❌ Error merging cart on login:', error);
      // Just load user cart normally
      const cart = await this.getCart();
      this.saveCartToStorage(cart);
      return cart;
    }
  },
};

