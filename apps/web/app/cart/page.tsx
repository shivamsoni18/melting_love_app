'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cartService } from '../../lib/cart';
import { optimizeImageUrl } from '../../lib/imageUtils';
import { getApiUrl } from '../../lib/config.js';
import Navbar from '../../components/Navbar';

interface CartItem {
  productId: string;
  qty?: number;
  quantity?: number; // Support both field names
  _id?: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  images: string[];
  stock: number;
  category: string;
}

interface CartItemWithProduct extends CartItem {
  product: Product;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadCart();
    
    // Refresh cart when user state changes (login/logout)
    const handleStorageChange = () => {
      loadCart();
    };
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      const cart = await cartService.getCart();
      
      if (!cart.items || cart.items.length === 0) {
        setCartItems([]);
        setLoading(false);
        return;
      }
      
      // Fetch product details for each cart item
      const itemsWithProducts = await Promise.all(
        cart.items.map(async (item: any) => {
          try {
            // Use centralized API URL from config
            const response = await fetch(`${getApiUrl()}/products/${item.productId}`);
            if (response.ok) {
              const product = await response.json();
              // Normalize quantity field
              const normalizedItem = {
                ...item,
                quantity: item.qty || item.quantity || 0,
                product
              };
              return normalizedItem;
            }
            return null;
          } catch (error) {
            console.error(`Error fetching product ${item.productId}:`, error);
            return null;
          }
        })
      );

      // Filter out null items (products that couldn't be fetched)
      setCartItems(itemsWithProducts.filter((item): item is CartItemWithProduct => item !== null));
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeItem(itemId, productId);
      return;
    }

    // Optimistically update UI first
    setCartItems(prevItems => 
      prevItems.map(item => 
        item.productId === productId 
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    setUpdating(itemId);
    try {
      // Update via API/localStorage
      await cartService.updateCartItemQuantity(productId, newQuantity);
      // Only reload if we need to sync with server (optional - comment out for instant updates)
      // await loadCart();
    } catch (error) {
      console.error('Error updating quantity:', error);
      // Revert on error
      await loadCart();
      alert('Failed to update quantity. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId: string, productId: string) => {
    if (!confirm('Are you sure you want to remove this item from your cart?')) {
      return;
    }

    // Optimistically update UI first
    setCartItems(prevItems => 
      prevItems.filter(item => item.productId !== productId)
    );

    setUpdating(itemId);
    try {
      // Remove via API/localStorage
      await cartService.removeFromCart(productId);
      // Only reload if we need to sync with server (optional - comment out for instant updates)
      // await loadCart();
    } catch (error) {
      console.error('Error removing item:', error);
      // Revert on error
      await loadCart();
      alert('Failed to remove item. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const calculateSubtotal = (price: number, quantity: number) => {
    return price * quantity;
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + calculateSubtotal(item.product.price, item.quantity);
    }, 0);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <main className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading cart...</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Shopping Cart</h1>
        <Link
          href="/"
          className="hover:underline"
          style={{ color: '#000000' }}
        >
          ← Continue Shopping
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <svg
            className="mx-auto h-24 w-24 text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some products to get started!</p>
          <Link
            href="/"
            className="inline-block text-white px-6 py-3 rounded-lg transition-colors"
            style={{ backgroundColor: '#9da8bf' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#8a9aaf'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#9da8bf'}
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items Table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider min-w-[200px]">
                        Product
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap min-w-[100px]">
                        Price
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap min-w-[120px]">
                        Quantity
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap min-w-[100px]">
                        Subtotal
                      </th>
                      <th className="px-3 sm:px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap min-w-[80px]">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cartItems.map((item) => (
                      <tr key={item._id || item.productId} className="hover:bg-gray-50">
                        {/* Product Image & Name */}
                        <td className="px-3 sm:px-4 py-4 min-w-[200px]">
                          <div className="flex items-center gap-2 sm:gap-4">
                            {item.product.images && item.product.images.length > 0 && item.product.images[0] ? (
                              <>
                                <img
                                  src={optimizeImageUrl(item.product.images[0], 200)}
                                  alt={item.product.name}
                                  className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                                  loading="lazy"
                                  onError={(e: any) => {
                                    if (!e.target.dataset.errorHandled) {
                                      e.target.dataset.errorHandled = 'true';
                                      e.target.style.display = 'none';
                                      const fallback = e.target.nextElementSibling;
                                      if (fallback && fallback.classList.contains('image-fallback')) {
                                        fallback.style.display = 'flex';
                                      }
                                    }
                                  }}
                                />
                                <div className="hidden image-fallback w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                  <span className="text-xs text-gray-400">No Image</span>
                                </div>
                              </>
                            ) : (
                              <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                <span className="text-xs text-gray-400">No Image</span>
                              </div>
                            )}
                            <div>
                              <Link
                                href={`/products/${item.productId}`}
                                className="font-medium text-gray-900"
                                style={{ color: 'inherit' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#9da8bf'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'inherit'}
                              >
                                {item.product.name}
                              </Link>
                              <p className="text-sm text-gray-500">{item.product.category}</p>
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="px-3 sm:px-4 py-4 whitespace-nowrap min-w-[100px]">
                          <span className="text-gray-900 font-medium text-sm sm:text-base">
                            ₹{item.product.price.toFixed(2)}
                          </span>
                        </td>

                        {/* Quantity Input */}
                        <td className="px-3 sm:px-4 py-4 whitespace-nowrap min-w-[120px]">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <button
                              onClick={() => updateQuantity(item._id || item.productId, item.productId, item.quantity - 1)}
                              disabled={updating === (item._id || item.productId)}
                              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="1"
                              max={item.product.stock}
                              value={item.quantity}
                              onChange={(e) => {
                                const newQty = parseInt(e.target.value) || 1;
                                updateQuantity(item._id || item.productId, item.productId, newQty);
                              }}
              disabled={updating === (item._id || item.productId)}
              className="w-14 sm:w-16 px-1 sm:px-2 py-1 text-center text-sm sm:text-base border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50"
            />
                            <button
                              onClick={() => updateQuantity(item._id || item.productId, item.productId, item.quantity + 1)}
                              disabled={updating === (item._id || item.productId) || item.quantity >= item.product.stock}
                              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              +
                            </button>
                          </div>
                          {item.quantity >= item.product.stock && (
                            <p className="text-xs text-red-600 mt-1">Max stock reached</p>
                          )}
                        </td>

                        {/* Subtotal */}
                        <td className="px-3 sm:px-4 py-4 whitespace-nowrap min-w-[100px]">
                          <span className="text-gray-900 font-semibold text-sm sm:text-base">
                            ₹{calculateSubtotal(item.product.price, item.quantity).toFixed(2)}
                          </span>
                        </td>

                        {/* Remove Button */}
                        <td className="px-3 sm:px-4 py-4 whitespace-nowrap min-w-[80px]">
                          <button
                            onClick={() => removeItem(item._id || item.productId, item.productId)}
                            disabled={updating === (item._id || item.productId)}
                            className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Remove item"
                          >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Items ({totalItems})</span>
                  <span>₹{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span style={{ color: '#b8a78f' }}>Free</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span style={{ color: '#000000' }}>₹{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full text-white py-3 px-6 rounded-lg transition-colors font-semibold text-center block"
                style={{ backgroundColor: '#b8a78f' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a69680'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#b8a78f'}
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/"
                className="w-full mt-3 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors font-medium text-center block"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
    </>
  );
}

