import { useEffect, useState } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import { getApiUrl } from '../utils/config'

interface OrderItem {
  productId: string
  name: string
  price: number
  qty: number
  image?: string
}

interface Order {
  _id: string
  userId: string
  user?: {
    name: string
    email: string
  }
  items: OrderItem[]
  subtotal?: number
  couponCode?: string
  discountAmount?: number
  total: number
  status: string
  createdAt: string
  shippingAddress: {
    name: string
    address: string
    city: string
    pincode: string
    phone: string
  }
  paymentInfo: {
    method: string
    status: string
    razorpayOrderId?: string
    razorpayPaymentId?: string
  }
}

interface OrderDetailsModalProps {
  orderId: string | null
  isOpen: boolean
  onClose: () => void
  onStatusUpdate?: () => void // Callback to refresh orders list
}

export default function OrderDetailsModal({ orderId, isOpen, onClose, onStatusUpdate }: OrderDetailsModalProps) {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderDetails()
    } else {
      setOrder(null)
    }
  }, [isOpen, orderId])

  const fetchOrderDetails = async () => {
    if (!orderId) return

    try {
      setLoading(true)
      const headers = authService.getAuthHeaders()
      const response = await axios.get(`${getApiUrl()}/admin/orders/${orderId}`, { headers })
      
      // Process order items to ensure image field is available
      const orderData = response.data
      if (orderData.items) {
        orderData.items = orderData.items.map((item: any) => ({
          ...item,
          image: item.image || (item.product?.images && item.product.images.length > 0 ? item.product.images[0] : '')
        }))
      }
      
      setOrder(orderData)
    } catch (error: any) {
      console.error('Error fetching order details:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert('Failed to load order details')
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const updateOrderStatus = async (newStatus: string) => {
    if (!orderId) return

    try {
      setUpdatingStatus(true)
      const headers = authService.getAuthHeaders()
      const response = await axios.put(
        `${getApiUrl()}/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers }
      )

      // Update local order state
      if (order) {
        setOrder({ ...order, status: response.data.status })
      }

      // Notify parent to refresh orders list
      if (onStatusUpdate) {
        onStatusUpdate()
      }

      alert(`✅ Order status updated to ${newStatus}`)
    } catch (error: any) {
      console.error('Error updating order status:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert(`❌ Failed to update order status: ${error.response?.data?.error || error.message}`)
      }
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handlePrintInvoice = () => {
    if (!order) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      alert('Please allow popups to print invoice')
      return
    }

    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - Order #${order._id.slice(-8).toUpperCase()}</title>
          <meta charset="utf-8">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              padding: 30px; 
              max-width: 900px; 
              margin: 0 auto;
              background-color: #fff;
              color: #333;
              line-height: 1.6;
            }
            
            /* Header Branding */
            .brand-header {
              background-color: #000000;
              color: #ffffff;
              padding: 30px;
              border-radius: 8px 8px 0 0;
              border-bottom: 4px solid #b8a78f;
              text-align: center;
              margin-bottom: 30px;
            }
            .brand-header h1 {
              font-size: 32px;
              margin-bottom: 8px;
            }
            .brand-header .tagline {
              color: #b8a78f;
              font-size: 14px;
              font-weight: normal;
            }
            
            /* Invoice Header */
            .invoice-header {
              display: flex;
              justify-content: space-between;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #e5e5e5;
            }
            .invoice-header .left,
            .invoice-header .right {
              flex: 1;
            }
            .invoice-header .right {
              text-align: right;
            }
            .invoice-title {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .order-id {
              font-size: 16px;
              color: #666;
            }
            
            /* Company Info */
            .company-info {
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 6px;
              margin-bottom: 20px;
              border-left: 4px solid #b8a78f;
            }
            .company-info h3 {
              font-size: 14px;
              color: #666;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .company-info p {
              margin: 5px 0;
              font-size: 14px;
            }
            
            /* Info Grid */
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 30px;
            }
            .info-box {
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 6px;
              border-left: 4px solid #b8a78f;
            }
            .info-box h3 {
              font-size: 14px;
              color: #666;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .info-box p {
              margin: 5px 0;
              font-size: 14px;
            }
            .info-box .customer-name {
              font-weight: bold;
              font-size: 16px;
              color: #000;
            }
            
            /* Order Items Table */
            .items-section {
              margin: 30px 0;
            }
            .items-section h2 {
              font-size: 18px;
              margin-bottom: 15px;
              color: #000;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 20px 0;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            thead {
              background-color: #f0f0f0;
            }
            th {
              padding: 12px;
              text-align: left;
              font-weight: bold;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              color: #333;
              border-bottom: 2px solid #ddd;
            }
            td {
              padding: 12px;
              border-bottom: 1px solid #eee;
              font-size: 14px;
            }
            tbody tr:hover {
              background-color: #fafafa;
            }
            
            /* Total Section */
            .totals {
              text-align: right;
              margin-top: 20px;
              padding: 20px;
              background-color: #f9f9f9;
              border-radius: 6px;
            }
            .totals .subtotal {
              font-size: 14px;
              color: #666;
              margin: 8px 0;
            }
            .totals .discount {
              font-size: 14px;
              color: #16a34a;
              margin: 8px 0;
            }
            .totals .discount-code {
              display: inline-block;
              background-color: #dcfce7;
              border: 1px solid #16a34a;
              padding: 2px 8px;
              border-radius: 4px;
              font-family: monospace;
              font-size: 12px;
              margin-right: 8px;
            }
            .totals .total {
              font-size: 20px;
              font-weight: bold;
              color: #000;
              margin-top: 12px;
              padding-top: 12px;
              border-top: 2px solid #ddd;
            }
            
            /* Payment Info */
            .payment-info {
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 6px;
              margin: 30px 0;
              border-left: 4px solid #b8a78f;
            }
            .payment-info h3 {
              font-size: 14px;
              color: #666;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .payment-info p {
              margin: 5px 0;
              font-size: 14px;
            }
            .status-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: bold;
              text-transform: uppercase;
            }
            .status-completed {
              background-color: #dcfce7;
              color: #16a34a;
            }
            .status-pending {
              background-color: #fef3c7;
              color: #d97706;
            }
            
            /* Footer */
            .invoice-footer {
              margin-top: 40px;
              padding: 30px;
              text-align: center;
              background-color: #f9f9f9;
              border-radius: 6px;
              border-top: 4px solid #b8a78f;
            }
            .invoice-footer h3 {
              font-size: 18px;
              color: #000;
              margin-bottom: 10px;
            }
            .invoice-footer p {
              font-size: 14px;
              color: #666;
              margin: 8px 0;
            }
            .invoice-footer .contact-info {
              margin: 15px 0;
              font-size: 13px;
            }
            .invoice-footer .disclaimer {
              margin-top: 20px;
              font-size: 12px;
              color: #999;
            }
            
            @media print {
              body { 
                padding: 0; 
                background-color: white;
              }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <!-- Brand Header -->
          <div class="brand-header">
            <h1>🕯️ Melting Love</h1>
            <p class="tagline">Handcrafted Candles Made with Love</p>
          </div>
          
          <!-- Invoice Header -->
          <div class="invoice-header">
            <div class="left">
              <div class="invoice-title">ORDER INVOICE</div>
              <div class="order-id">#${order._id.slice(-8).toUpperCase()}</div>
              <p style="margin-top: 10px; font-size: 14px; color: #666;">Date: ${formatDate(order.createdAt)}</p>
            </div>
            <div class="right">
              <p style="font-size: 14px; margin-bottom: 5px;"><strong>Status:</strong></p>
              <span class="status-badge ${order.status.toLowerCase() === 'delivered' ? 'status-completed' : 'status-pending'}">
                ${order.status}
              </span>
            </div>
          </div>

          <!-- Company & Customer Info Grid -->
          <div class="info-grid">
            <div class="info-box">
              <h3>From</h3>
              <p><strong>Melting Love</strong></p>
              <p>123 Candle Street</p>
              <p>Mumbai, Maharashtra 400001</p>
              <p>India</p>
              <p style="margin-top: 10px;">Email: support@meltinglove.com</p>
              <p>Phone: +91 123 456 7890</p>
            </div>
            
            <div class="info-box">
              <h3>Bill To</h3>
              <p class="customer-name">${order.shippingAddress?.name || order.user?.name || 'N/A'}</p>
              <p>${order.shippingAddress?.address || 'N/A'}</p>
              <p>${order.shippingAddress?.city || ''} - ${order.shippingAddress?.pincode || ''}</p>
              <p style="margin-top: 10px;">Phone: ${order.shippingAddress?.phone || 'N/A'}</p>
              ${order.user?.email ? `<p>Email: ${order.user.email}</p>` : ''}
            </div>
          </div>

          <!-- Order Items -->
          <div class="items-section">
            <h2>Order Items</h2>
            <table>
              <thead>
                <tr>
                  <th style="width: 50%;">Product</th>
                  <th style="text-align: center; width: 15%;">Quantity</th>
                  <th style="text-align: right; width: 17.5%;">Price</th>
                  <th style="text-align: right; width: 17.5%;">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td><strong>${item.name}</strong></td>
                    <td style="text-align: center;">${item.qty || 0}</td>
                    <td style="text-align: right;">₹${item.price?.toFixed(2) || '0.00'}</td>
                    <td style="text-align: right;">₹${((item.qty || 0) * (item.price || 0)).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <!-- Totals -->
            <div class="totals">
              ${order.subtotal && order.subtotal !== order.total ? `
                <div class="subtotal">Subtotal: ₹${order.subtotal.toFixed(2)}</div>
              ` : ''}
              ${order.couponCode && order.discountAmount ? `
                <div class="discount">
                  <span class="discount-code">${order.couponCode}</span>
                  Discount: -₹${order.discountAmount.toFixed(2)}
                </div>
              ` : ''}
              <div class="total">Total: ₹${order.total?.toFixed(2) || '0.00'}</div>
            </div>
          </div>

          <!-- Payment Information -->
          <div class="payment-info">
            <h3>Payment Information</h3>
            <p><strong>Method:</strong> ${order.paymentInfo?.method?.toUpperCase() || 'N/A'}</p>
            <p><strong>Payment Status:</strong> 
              <span class="status-badge ${order.paymentInfo?.status === 'completed' ? 'status-completed' : 'status-pending'}">
                ${order.paymentInfo?.status || 'pending'}
              </span>
            </p>
            ${order.paymentInfo?.razorpayPaymentId ? `
              <p style="margin-top: 10px;"><strong>Payment ID:</strong> ${order.paymentInfo.razorpayPaymentId}</p>
            ` : ''}
          </div>

          <!-- Footer -->
          <div class="invoice-footer">
            <h3>Thank You for Your Order!</h3>
            <p>We appreciate your business and hope you enjoy your purchase from Melting Love.</p>
            <div class="contact-info">
              <p><strong>For any questions or concerns, please contact us:</strong></p>
              <p>📧 support@meltinglove.com | 📞 +91 123 456 7890</p>
            </div>
            <div class="disclaimer">
              <p>This is a computer-generated invoice and doesn't require a physical signature.</p>
              <p>Generated on: ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
      </html>
    `

    printWindow.document.write(invoiceHTML)
    printWindow.document.close()
    printWindow.focus()
    
    // Wait for content to load, then print
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }

  // Timeline statuses in order
  const getTimelineStatuses = () => {
    return [
      { status: 'pending', label: 'Pending', icon: '⏳' },
      { status: 'confirmed', label: 'Confirmed', icon: '✅' },
      { status: 'shipped', label: 'Shipped', icon: '📦' },
      { status: 'delivered', label: 'Delivered', icon: '🎉' }
    ]
  }

  const getStatusIndex = (status: string) => {
    const statuses = getTimelineStatuses()
    const index = statuses.findIndex(s => s.status === status.toLowerCase())
    return index >= 0 ? index : 0
  }

  const canMarkAsShipped = () => {
    if (!order) return false
    const currentStatus = order.status.toLowerCase()
    return currentStatus === 'pending' || currentStatus === 'confirmed'
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <h2 className="text-2xl font-bold">
              {order ? `Order #${order._id.slice(-8).toUpperCase()}` : 'Order Details'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Loading order details...</p>
              </div>
            ) : order ? (
              <div className="mt-4 space-y-4">
                {/* ORDER INFO */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-semibold">Customer:</p>
                    <p>{order.user?.name || 'N/A'}</p>
                    <p>{order.user?.email || order.userId}</p>
                  </div>

                  <div>
                    <p className="font-semibold">Shipping Address:</p>
                    <p>{order.shippingAddress?.address || 'N/A'}</p>
                    <p>{order.shippingAddress?.city || ''} - {order.shippingAddress?.pincode || ''}</p>
                    {order.shippingAddress?.phone && (
                      <p className="mt-1">Phone: {order.shippingAddress.phone}</p>
                    )}
                  </div>
                </div>

                {/* ITEM LIST */}
                <h3 className="text-lg font-semibold mt-4">Items</h3>
                <table className="w-full text-sm border border-gray-200">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-2 text-left">Product</th>
                      <th className="p-2 text-left">Qty</th>
                      <th className="p-2 text-left">Price</th>
                      <th className="p-2 text-left">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, index) => (
                        <tr key={item.productId || index} className="border-b hover:bg-gray-50">
                          <td className="p-2 flex items-center gap-2">
                            {item.image ? (
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="h-10 w-10 rounded object-cover border border-gray-200"
                                onError={(e) => {
                                  e.target.src = 'https://via.placeholder.com/40x40?text=No+Image'
                                }}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded bg-gray-100 border border-gray-200 flex items-center justify-center">
                                <span className="text-xs text-gray-400">No Image</span>
                              </div>
                            )}
                            <span className="font-medium">{item.name}</span>
                          </td>
                          <td className="p-2">{item.qty || 0}</td>
                          <td className="p-2">₹{item.price?.toFixed(2) || '0.00'}</td>
                          <td className="p-2">₹{((item.qty || 0) * (item.price || 0)).toFixed(2)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-gray-500">
                          No items found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* TOTAL */}
                <div className="text-right mt-4 space-y-1">
                  {order.subtotal && order.subtotal !== order.total && (
                    <div className="text-sm text-gray-600">
                      Subtotal: ₹{order.subtotal.toFixed(2)}
                    </div>
                  )}
                  {order.couponCode && order.discountAmount && (
                    <div className="text-sm text-green-600 flex items-center justify-end gap-2">
                      <span className="px-2 py-1 bg-green-50 border border-green-200 rounded font-mono text-xs">
                        {order.couponCode}
                      </span>
                      <span>Discount: -₹{order.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="text-lg font-semibold">
                    Total: ₹{order.total?.toFixed(2) || '0.00'}
                  </div>
                </div>

                {/* Timeline View */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h3 className="text-lg font-semibold mb-4">Order Timeline</h3>
                  <div className="relative pl-2">
                    {getTimelineStatuses().map((timelineStatus, index) => {
                      const currentIndex = getStatusIndex(order.status)
                      const isCompleted = index <= currentIndex
                      const isCurrent = index === currentIndex
                      const isCancelled = order.status.toLowerCase() === 'cancelled'

                      return (
                        <div key={timelineStatus.status} className="relative flex items-start mb-6">
                          {/* Timeline Line (vertical connector) */}
                          {index < getTimelineStatuses().length - 1 && (
                            <div 
                              className={`absolute left-4 top-8 w-0.5 ${
                                isCompleted && !isCancelled ? 'bg-green-500' : 'bg-gray-300'
                              }`}
                              style={{ height: 'calc(100% + 0.5rem)' }}
                            ></div>
                          )}
                          
                          {/* Status Icon */}
                          <div className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            isCompleted && !isCancelled
                              ? 'bg-green-500 text-white'
                              : isCurrent && !isCancelled
                              ? 'bg-blue-500 text-white ring-2 ring-blue-300'
                              : 'bg-gray-300 text-gray-600'
                          }`}>
                            {isCompleted && !isCancelled ? '✓' : timelineStatus.icon}
                          </div>
                          
                          {/* Status Label */}
                          <div className="ml-4 flex-1">
                            <p className={`font-medium ${
                              isCompleted && !isCancelled
                                ? 'text-green-700'
                                : isCurrent && !isCancelled
                                ? 'text-blue-700'
                                : 'text-gray-500'
                            }`}>
                              {timelineStatus.label}
                            </p>
                            {isCurrent && (
                              <p className="text-xs text-gray-500 mt-1">Current Status</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  
                  {order.status.toLowerCase() === 'cancelled' && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                      ⚠️ This order has been cancelled
                    </div>
                  )}
                </div>

                {/* Additional Info */}
                <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-semibold">Order Status:</p>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full border mt-1 ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">Payment Method:</p>
                    <p className="capitalize">{order.paymentInfo?.method || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="font-semibold">Payment Status:</p>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-1 ${
                      order.paymentInfo?.status === 'completed' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.paymentInfo?.status || 'pending'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">Created Date:</p>
                    <p>{formatDate(order.createdAt)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">Order not found</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center gap-3">
            <div className="flex gap-2">
              {/* Print Invoice Button */}
              <button
                onClick={handlePrintInvoice}
                disabled={!order}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print Invoice
              </button>

              {/* Mark as Shipped Button */}
              {canMarkAsShipped() && (
                <button
                  onClick={() => updateOrderStatus('shipped')}
                  disabled={updatingStatus}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {updatingStatus ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Mark as Shipped
                    </>
                  )}
                </button>
              )}

              {/* Mark as Delivered Button (if shipped) */}
              {order && order.status.toLowerCase() === 'shipped' && (
                <button
                  onClick={() => updateOrderStatus('delivered')}
                  disabled={updatingStatus}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {updatingStatus ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Mark as Delivered
                    </>
                  )}
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

