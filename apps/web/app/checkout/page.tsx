'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cartService } from '../../lib/cart';
import { authService } from '../../lib/auth';
import { optimizeImageUrl } from '../../lib/imageUtils';
import { getApiUrl } from '../../lib/config.js';
import Navbar from '../../components/Navbar';

interface CartItem {
  productId: string;
  quantity: number;
  qty?: number; // Support both field names for backward compatibility
  product?: {
    _id: string;
    name: string;
    price: number;
    images: string[];
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    address: '',
    city: '',
    pincode: '',
    phone: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountAmount: number;
    finalAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    // Check authentication
    if (!authService.isAuthenticated()) {
      // Store the intended destination
      sessionStorage.setItem('redirectAfterAuth', '/checkout');
      router.push('/auth');
      return;
    }
    loadCart();
  }, [router]);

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
            const response = await fetch(`${getApiUrl()}/products/${item.productId}`);
            if (response.ok) {
              const product = await response.json();
              // Normalize quantity field (handle both 'qty' and 'quantity')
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

      setCartItems(itemsWithProducts.filter((item): item is CartItem => item !== null));
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingAddress(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!shippingAddress.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!shippingAddress.address.trim()) {
      newErrors.address = 'Address is required';
    }
    if (!shippingAddress.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!shippingAddress.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(shippingAddress.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits';
    }
    if (!shippingAddress.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d{10}$/.test(shippingAddress.phone)) {
      newErrors.phone = 'Phone must be 10 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateSubtotal = () => {
    const total = cartItems.reduce((sum, item) => {
      const price = item.product?.price || 0;
      const quantity = item.quantity || 0;
      return sum + (price * quantity);
    }, 0);
    return isNaN(total) ? 0 : total;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    if (appliedCoupon) {
      return appliedCoupon.finalAmount;
    }
    return subtotal;
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const token = localStorage.getItem('token');
      const subtotal = calculateSubtotal();
      
      const response = await fetch(`${getApiUrl()}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code: couponCode.toUpperCase(),
          totalAmount: subtotal
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setCouponError(errorData.error || 'Failed to validate coupon');
        setCouponSuccess('');
        setAppliedCoupon(null);
        setValidatingCoupon(false);
        return;
      }

      const data = await response.json();
      setAppliedCoupon({
        code: data.coupon.code,
        description: data.coupon.description,
        discountAmount: data.discountAmount,
        finalAmount: data.finalAmount
      });
      setCouponError('');
      setCouponSuccess(`Coupon "${data.coupon.code}" applied successfully! You saved ₹${data.discountAmount.toFixed(2)}`);
      setValidatingCoupon(false);
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setCouponSuccess('');
      }, 5000);
    } catch (error: any) {
      console.error('Error validating coupon:', error);
      setCouponError('An error occurred while validating the coupon. Please try again.');
      setAppliedCoupon(null);
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
    setCouponSuccess('');
  };

  const handleRazorpayPayment = async (orderId: string, amount: number) => {
    return new Promise((resolve, reject) => {
      // Check if Razorpay is already loaded
      if ((window as any).Razorpay) {
        openRazorpayCheckout(orderId, amount, resolve, reject);
        return;
      }

      // Load Razorpay script dynamically
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        openRazorpayCheckout(orderId, amount, resolve, reject);
      };
      script.onerror = () => reject(new Error('Failed to load Razorpay'));
      document.body.appendChild(script);
    });
  };

  const openRazorpayCheckout = (orderId: string, amount: number, resolve: any, reject: any) => {
    // @ts-ignore - Razorpay is loaded dynamically
    const Razorpay = (window as any).Razorpay;
    
    const options = {
      key: 'rzp_test_1DP5mmOlF5G5ag', // Test key - replace with your Razorpay key
      amount: amount * 100, // Amount in paise
      currency: 'INR',
      name: 'Melting Love',
      description: 'Order Payment',
      order_id: orderId,
      handler: function (response: any) {
        resolve(response);
      },
      prefill: {
        name: shippingAddress.name,
        contact: shippingAddress.phone,
        email: ''
      },
      theme: {
        color: '#000000'
      },
      modal: {
        ondismiss: function() {
          reject(new Error('Payment cancelled'));
        }
      }
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      return;
    }

    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setProcessing(true);

    try {
      const total = calculateTotal();
      
      // Validate total
      if (isNaN(total) || total <= 0) {
        alert('Invalid cart total. Please refresh the page and try again.');
        setProcessing(false);
        return;
      }
      
      // Check if user is authenticated (required for orders)
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to place an order.');
        router.push('/auth');
        setProcessing(false);
        return;
      }
      
      // Get auth headers for API calls
      const authHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      let paymentInfo: any = {
        method: paymentMethod,
        status: 'pending'
      };

      // Handle Razorpay payment
      if (paymentMethod === 'razorpay') {
        try {
          // Create Razorpay order
          const orderResponse = await fetch(`${getApiUrl()}/payments/razorpay/create-order`, {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
              amount: total,
              currency: 'INR'
            })
          });

          if (!orderResponse.ok) {
            // Try to get error message from response
            let errorMessage = 'Failed to create payment order';
            try {
              const errorData = await orderResponse.json();
              errorMessage = errorData.error || errorData.details || errorMessage;
            } catch (e) {
              // If response is not JSON, use status text
              errorMessage = orderResponse.statusText || errorMessage;
            }
            throw new Error(errorMessage);
          }

          const razorpayOrder = await orderResponse.json();

          // Open Razorpay checkout
          const paymentResponse: any = await handleRazorpayPayment(razorpayOrder.id, total);

          // Verify payment
          const verifyResponse = await fetch(`${getApiUrl()}/payments/razorpay/verify`, {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature
            })
          });

          if (!verifyResponse.ok) {
            throw new Error('Payment verification failed');
          }

          paymentInfo = {
            method: 'razorpay',
            razorpayOrderId: paymentResponse.razorpay_order_id,
            razorpayPaymentId: paymentResponse.razorpay_payment_id,
            razorpaySignature: paymentResponse.razorpay_signature,
            status: 'completed'
          };
        } catch (error: any) {
          console.error('Razorpay payment error:', error);
          if (error.message !== 'Payment cancelled') {
            alert(`Payment failed: ${error.message}`);
          }
          setProcessing(false);
          return;
        }
      }

      // Create order
      const orderItems = cartItems.map(item => ({
        productId: item.productId,
        name: item.product?.name || 'Unknown Product',
        price: item.product?.price || 0,
        qty: item.qty || item.quantity || 1, // Use qty for backend, support both field names
        images: item.product?.images || []
      }));

      const subtotal = calculateSubtotal();
      const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;

      const orderResponse = await fetch(`${getApiUrl()}/orders`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          items: orderItems,
          subtotal,
          total,
          couponCode: appliedCoupon?.code || null,
          discountAmount,
          shippingAddress,
          paymentInfo
        })
      });

      if (!orderResponse.ok) {
        // Try to get error message from response
        let errorMessage = 'Failed to create order';
        try {
          const errorData = await orderResponse.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = orderResponse.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const order = await orderResponse.json();

      // Clear cart
      await cartService.clearCart();

      // Redirect to success page
      router.push(`/order/success?orderId=${order._id}`);
    } catch (error: any) {
      console.error('Error placing order:', error);
      alert(`Failed to place order: ${error.message}`);
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <main className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your cart is empty</h2>
          <Link
          href="/"
          className="hover:underline"
          style={{ color: '#000000' }}
        >
          ← Continue Shopping
        </Link>
        </div>
      </main>
    );
  }

  const total = calculateTotal();

  return (
    <>
      <Navbar />
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shipping Address Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={shippingAddress.name}
                  onChange={handleAddressChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={shippingAddress.address}
                  onChange={handleAddressChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.address ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Street address"
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={shippingAddress.city}
                    onChange={handleAddressChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${
                      errors.city ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="City"
                  />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={shippingAddress.pincode}
                    onChange={handleAddressChange}
                    maxLength={6}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${
                      errors.pincode ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="6 digit pincode"
                  />
                  {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={shippingAddress.phone}
                  onChange={handleAddressChange}
                  maxLength={10}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="10 digit phone number"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            <div className="space-y-3">
              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  className="mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">Razorpay (Online Payment)</div>
                  <div className="text-sm text-gray-500">Pay securely with Razorpay</div>
                </div>
              </label>

              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mr-3"
                />
                <div className="flex-1">
                  <div className="font-medium">Cash on Delivery</div>
                  <div className="text-sm text-gray-500">Pay when you receive</div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex gap-3">
                  {item.product?.images && item.product.images.length > 0 && (
                    <>
                      <img
                        src={optimizeImageUrl(item.product.images[0], 200)}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded border"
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
                      <div className="hidden image-fallback w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-xs text-gray-400">No Image</span>
                      </div>
                    </>
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product?.name || 'Product'}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    <p className="text-sm font-semibold" style={{ color: '#000000' }}>
                      ₹{(item.product?.price || 0) * item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Section */}
            <div className="border-t border-gray-200 pt-4 mb-4">
              <h3 className="text-sm font-semibold mb-2">Apply Coupon</h3>
              {!appliedCoupon ? (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        setCouponError('');
                      }}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                      disabled={validatingCoupon}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={validatingCoupon || !couponCode.trim()}
                      className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {validatingCoupon ? 'Validating...' : 'Apply'}
                    </button>
                  </div>
                  {couponSuccess && (
                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-600 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                        </svg>
                        <span>{couponSuccess}</span>
                      </p>
                    </div>
                  )}
                  {couponError && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-600 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                        </svg>
                        <span>{couponError}</span>
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-green-800 text-sm">{appliedCoupon.code}</p>
                      <p className="text-xs text-green-600">{appliedCoupon.description}</p>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-red-500 hover:text-red-700 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{calculateSubtotal().toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{appliedCoupon.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span style={{ color: '#b8a78f' }}>Free</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                <span>Total</span>
                <span style={{ color: '#000000' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={processing}
              className="w-full mt-6 text-white py-3 px-6 rounded-lg transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: processing ? undefined : '#b8a78f' }}
              onMouseEnter={(e) => { if (!processing) e.currentTarget.style.backgroundColor = '#a69680' }}
              onMouseLeave={(e) => { if (!processing) e.currentTarget.style.backgroundColor = '#b8a78f' }}
            >
              {processing ? 'Processing...' : paymentMethod === 'razorpay' ? 'Pay Now' : 'Place Order'}
            </button>

            <Link
              href="/cart"
              className="block w-full mt-3 text-center hover:underline"
              style={{ color: '#000000' }}
            >
              ← Back to Cart
            </Link>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}

