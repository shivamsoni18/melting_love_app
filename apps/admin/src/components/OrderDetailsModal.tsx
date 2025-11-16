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
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
            .header { border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
            .header h1 { margin: 0; }
            .info-section { margin-bottom: 20px; }
            .info-section h3 { margin-top: 0; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background-color: #f2f2f2; }
            .total { text-align: right; font-size: 18px; font-weight: bold; margin-top: 20px; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #000; text-align: center; color: #666; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>INVOICE</h1>
            <p><strong>Order ID:</strong> #${order._id.slice(-8).toUpperCase()}</p>
            <p><strong>Date:</strong> ${formatDate(order.createdAt)}</p>
          </div>

          <div class="info-section">
            <h3>Customer Information</h3>
            <p><strong>Name:</strong> ${order.user?.name || 'N/A'}</p>
            <p><strong>Email:</strong> ${order.user?.email || order.userId}</p>
          </div>

          <div class="info-section">
            <h3>Shipping Address</h3>
            <p>${order.shippingAddress?.name || 'N/A'}</p>
            <p>${order.shippingAddress?.address || 'N/A'}</p>
            <p>${order.shippingAddress?.city || ''} - ${order.shippingAddress?.pincode || ''}</p>
            <p>Phone: ${order.shippingAddress?.phone || 'N/A'}</p>
          </div>

          <div class="info-section">
            <h3>Order Items</h3>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td>${item.name}</td>
                    <td>${item.qty || 0}</td>
                    <td>₹${item.price?.toFixed(2) || '0.00'}</td>
                    <td>₹${((item.qty || 0) * (item.price || 0)).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="total">
              <p>Total: ₹${order.total?.toFixed(2) || '0.00'}</p>
            </div>
          </div>

          <div class="info-section">
            <h3>Payment Information</h3>
            <p><strong>Method:</strong> ${order.paymentInfo?.method?.toUpperCase() || 'N/A'}</p>
            <p><strong>Status:</strong> ${order.paymentInfo?.status || 'pending'}</p>
            ${order.paymentInfo?.razorpayPaymentId ? `<p><strong>Payment ID:</strong> ${order.paymentInfo.razorpayPaymentId}</p>` : ''}
          </div>

          <div class="footer">
            <p>Thank you for your business!</p>
            <p>This is a computer-generated invoice.</p>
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
                <div className="text-right text-lg font-semibold mt-4">
                  Total: ₹{order.total?.toFixed(2) || '0.00'}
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

