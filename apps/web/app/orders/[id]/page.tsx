'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { optimizeImageUrl } from '../../../lib/imageUtils';
import { getApiUrl } from '../../../lib/config.js';

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty?: number;
  quantity?: number; // Support both field names
  images: string[];
}

interface Order {
  _id: string;
  items: OrderItem[];
  subtotal?: number;
  couponCode?: string;
  discountAmount?: number;
  total: number;
  status: string;
  createdAt: string;
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    pincode: string;
    phone: string;
  };
  paymentInfo: {
    method: string;
    status: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  };
}

function OrderDetailsContent() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('User not authenticated');
        setLoading(false);
        return;
      }

      // Use centralized API URL from config
      const response = await fetch(`${getApiUrl()}/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
      } else if (response.status === 401) {
        console.error('Authentication failed');
      } else if (response.status === 404) {
        console.error('Order not found');
      } else {
        console.error('Failed to fetch order');
      }
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const canCancelOrder = () => {
    if (!order) return false;
    
    // Can't cancel if already cancelled, shipped, or delivered
    if (['cancelled', 'shipped', 'delivered'].includes(order.status.toLowerCase())) {
      return false;
    }

    // Check if order was placed within the last 24 hours
    const orderCreatedAt = new Date(order.createdAt);
    const now = new Date();
    const hoursSinceOrder = (now.getTime() - orderCreatedAt.getTime()) / (1000 * 60 * 60);

    return hoursSinceOrder <= 24;
  };

  const handleCancelOrder = async () => {
    if (!order) return;

    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this order? This action cannot be undone.'
    );

    if (!confirmCancel) return;

    try {
      setCancelling(true);
      setCancelMessage(null);

      const token = localStorage.getItem('token');
      if (!token) {
        setCancelMessage({ type: 'error', text: 'You must be logged in to cancel an order' });
        return;
      }

      const response = await fetch(`${getApiUrl()}/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        setCancelMessage({ type: 'success', text: 'Order cancelled successfully!' });
        // Reload order to show updated status
        await loadOrder();
      } else {
        setCancelMessage({ 
          type: 'error', 
          text: data.error || 'Failed to cancel order' 
        });
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      setCancelMessage({ type: 'error', text: 'An error occurred while cancelling the order' });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Order not found</h2>
          <Link
            href="/orders"
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <Link
          href="/orders"
          className="text-blue-600 hover:text-blue-800 inline-block"
        >
          ← Back to Orders
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm print:hidden"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Print Invoice
        </button>
      </div>

      {/* Invoice Header - Branding */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6 border-t-4 border-black">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <img 
              src="/melting_candles_logo.png" 
              alt="Melting Love" 
              className="h-16 w-16 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Melting Love</h1>
              <p className="text-sm text-gray-600">Handcrafted Candles Made with Love</p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <h2 className="text-xl font-semibold text-gray-900">ORDER INVOICE</h2>
            <p className="text-sm text-gray-600">#{order._id.slice(-8).toUpperCase()}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-semibold text-gray-700 mb-1">From:</p>
            <p className="text-gray-900 font-medium">Melting Love</p>
            <p className="text-gray-600">123 Candle Street</p>
            <p className="text-gray-600">Mumbai, Maharashtra 400001</p>
            <p className="text-gray-600">India</p>
            <p className="text-gray-600 mt-1">Email: support@meltinglove.com</p>
            <p className="text-gray-600">Phone: +91 123 456 7890</p>
          </div>
          <div>
            <p className="font-semibold text-gray-700 mb-1">Bill To:</p>
            <p className="text-gray-900 font-medium">{order.shippingAddress.name}</p>
            <p className="text-gray-600">{order.shippingAddress.address}</p>
            <p className="text-gray-600">{order.shippingAddress.city} - {order.shippingAddress.pincode}</p>
            <p className="text-gray-600 mt-1">Phone: {order.shippingAddress.phone}</p>
            <p className="text-gray-600 mt-2">Order Date: {formatDate(order.createdAt)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0">
                  {item.images && item.images.length > 0 && (
                    <>
                      <img
                        src={optimizeImageUrl(item.images[0], 200)}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg border border-gray-200"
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
                      <div className="hidden image-fallback w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center border border-gray-200">
                        <span className="text-xs text-gray-400">No Image</span>
                      </div>
                    </>
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">Quantity: {item.qty || item.quantity || 0}</p>
                    <p className="text-sm font-semibold text-blue-600 mt-1">
                      ₹{item.price.toFixed(2)} × {item.qty || item.quantity || 0} = ₹{(item.price * (item.qty || item.quantity || 0)).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
              <div className="text-gray-600">
                <p className="font-medium text-gray-900 mb-2">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city} - {order.shippingAddress.pincode}</p>
                <p className="mt-2">Phone: {order.shippingAddress.phone}</p>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Order ID</span>
                <span className="font-medium">#{order._id.slice(-8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Order Date</span>
                <span className="font-medium">{formatDate(order.createdAt)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Status</span>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-medium capitalize">{order.paymentInfo?.method || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Payment Status</span>
                <span className={`font-medium capitalize ${
                  order.paymentInfo?.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  {order.paymentInfo?.status || 'pending'}
                </span>
              </div>
              
              {order.paymentInfo?.razorpayPaymentId && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    <p>Payment ID: {order.paymentInfo.razorpayPaymentId.slice(-12)}</p>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-200 pt-3 space-y-2">
                {order.subtotal && order.subtotal !== order.total && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{order.subtotal.toFixed(2)}</span>
                  </div>
                )}
                {order.couponCode && order.discountAmount && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-green-50 border border-green-200 rounded font-mono text-xs">
                        {order.couponCode}
                      </span>
                      Discount
                    </span>
                    <span>-₹{order.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span className="text-blue-600">₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Cancel Message */}
            {cancelMessage && (
              <div className={`mb-4 p-3 rounded-lg border ${
                cancelMessage.type === 'success' 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <p className="text-sm font-medium">{cancelMessage.text}</p>
              </div>
            )}

            {/* Cancel Order Button */}
            {canCancelOrder() && (
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="w-full bg-red-600 text-white py-3 px-6 rounded-lg hover:bg-red-700 transition-colors font-medium mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}

            <Link
              href="/"
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      {/* Invoice Footer - Thank You Message */}
      <div className="bg-white rounded-lg shadow-md p-6 mt-6 text-center border-t-4" style={{ borderTopColor: '#b8a78f' }}>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Thank You for Your Order!</h3>
        <p className="text-gray-600 mb-4">
          We appreciate your business and hope you enjoy your purchase from Melting Love.
        </p>
        <div className="border-t border-gray-200 pt-4 mt-4">
          <p className="text-sm text-gray-600 mb-2">For any questions or concerns, please contact us:</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 text-sm text-gray-700">
            <span className="flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              support@meltinglove.com
            </span>
            <span className="flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              +91 123 456 7890
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          This is a computer-generated invoice and doesn't require a physical signature.
        </p>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          body {
            background: white !important;
          }
          main {
            max-width: 100% !important;
            padding: 20px !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          nav, footer {
            display: none !important;
          }
        }
      `}</style>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      </main>
    }>
      <OrderDetailsContent />
    </Suspense>
  );
}

