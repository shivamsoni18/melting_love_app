import { getApiUrl } from './config.js';

export const authService = {
  // Register
  async register(name, email, password) {
    const response = await fetch(`${getApiUrl()}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }

    const data = await response.json();
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      // Dispatch event to notify navbar of login
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('userLoggedIn'));
      }
    }
    return data;
  },

  // Login with mobile
  async login(mobile, password) {
    const response = await fetch(`${getApiUrl()}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mobile, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data = await response.json();
    const { user, token, cart } = data;

    if (token) {
      // Step 1: Get guest cart from localStorage BEFORE saving DB cart
      const guestCartData = localStorage.getItem('cart');
      let guestCart = [];
      
      if (guestCartData) {
        try {
          const parsed = JSON.parse(guestCartData);
          // Handle both array format and object format with items
          guestCart = Array.isArray(parsed) ? parsed : (parsed.items || []);
        } catch (e) {
          guestCart = [];
        }
      }

      // Save token and user first
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('cart', JSON.stringify(cart)); // ✅ Save DB cart

      // Step 2: If guestCart has items, merge with user cart
      if (guestCart.length > 0) {
        try {
          const mergeResponse = await fetch(`${getApiUrl()}/cart/merge`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ guestCart })
          });

          if (mergeResponse.ok) {
            const merged = await mergeResponse.json();
            
            // Step 3: Save merged cart to localStorage
            // Backend returns full cart object, extract items array
            const mergedCart = merged.items || merged;
            localStorage.setItem('cart', JSON.stringify(mergedCart));
            
            // Step 4: Dispatch cartUpdated event
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new Event('cartUpdated'));
            }
          }
        } catch (error) {
          console.error('Error merging cart:', error);
          // Continue with login even if merge fails
        }
      }

      // Step 5: Clear guest_user_id (since merged)
      localStorage.removeItem('guest_user_id');

      // Dispatch events to notify components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('userLoggedIn'));
        window.dispatchEvent(new Event('cartUpdated'));
      }
    }
    return data;
  },

  // Logout
  logout() {
    // Clear local storage (local cart only - DB cart is preserved)
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    localStorage.removeItem('guest_user_id');

    // Dispatch events to notify components
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('userLoggedOut'));
      window.dispatchEvent(new Event('cartUpdated'));
    }
  },

  // Get current user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Get token
  getToken() {
    return localStorage.getItem('token');
  },

  // Check if authenticated
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  // Get auth headers
  getAuthHeaders() {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  },
};

