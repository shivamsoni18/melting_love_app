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
      <div className="mb-6">
        <Link
          href="/orders"
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
        >
          ← Back to Orders
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold">Order Details</h1>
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

              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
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

