import { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import OrderDetailsModal from '../components/OrderDetailsModal'
import { getApiUrl } from '../utils/config'

interface Order {
  _id: string
  userId: string
  user?: {
    name: string
    email: string
    mobile: string
  }
  total: number
  status: string
  createdAt: string
  items: any[]
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' }
]

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [allOrders, setAllOrders] = useState<Order[]>([]) // Store all orders for filtering
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set())
  const [bulkUpdating, setBulkUpdating] = useState(false)
  const [bulkStatus, setBulkStatus] = useState<string>('')
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  useEffect(() => {
    fetchOrders()
  }, [])

  // Filter and search orders
  useEffect(() => {
    let filtered = [...allOrders]

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(order => {
        const orderId = order._id.slice(-8).toUpperCase()
        const userName = order.user?.name?.toLowerCase() || ''
        const userEmail = order.user?.email?.toLowerCase() || ''
        const userMobile = order.user?.mobile?.toLowerCase() || ''
        const total = order.total.toString()
        
        return (
          orderId.includes(query) ||
          userName.includes(query) ||
          userEmail.includes(query) ||
          userMobile.includes(query) ||
          total.includes(query)
        )
      })
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status.toLowerCase() === statusFilter.toLowerCase())
    }

    // Reset to page 1 when filters change
    setCurrentPage(1)
    setOrders(filtered)
  }, [searchQuery, statusFilter, allOrders])

  // Calculate pagination
  const totalPages = Math.ceil(orders.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedOrders = orders.slice(startIndex, endIndex)

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const headers = authService.getAuthHeaders()
      const response = await axios.get(`${getApiUrl()}/admin/orders`, { headers })
      // Sort by createdAt (latest first)
      const sortedOrders = response.data.sort((a: Order, b: Order) => {
        const dateA = new Date(a.createdAt || 0).getTime()
        const dateB = new Date(b.createdAt || 0).getTime()
        return dateB - dateA // Latest first
      })
      setAllOrders(sortedOrders)
      setOrders(sortedOrders)
    } catch (error: any) {
      console.error('Error fetching orders:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert('Failed to load orders')
      }
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingStatus(orderId)
      const headers = authService.getAuthHeaders()
      const response = await axios.put(
        `${getApiUrl()}/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers }
      )

      // Update order in local state (both allOrders and orders)
      const updatedStatus = response.data.status
      setAllOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? { ...order, status: updatedStatus } : order
        )
      )
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order._id === orderId ? { ...order, status: updatedStatus } : order
        )
      )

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
      setUpdatingStatus(null)
    }
  }

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrders(prev => {
      const newSet = new Set(prev)
      if (newSet.has(orderId)) {
        newSet.delete(orderId)
      } else {
        newSet.add(orderId)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (selectedOrders.size === paginatedOrders.length) {
      setSelectedOrders(new Set())
    } else {
      setSelectedOrders(new Set(paginatedOrders.map(order => order._id)))
    }
  }

  const bulkUpdateStatus = async () => {
    if (selectedOrders.size === 0) {
      alert('❌ Please select at least one order')
      return
    }

    if (!bulkStatus) {
      alert('❌ Please select a status')
      return
    }

    const confirmMessage = `Update ${selectedOrders.size} order(s) to ${bulkStatus}?`
    if (!window.confirm(confirmMessage)) {
      return
    }

    try {
      setBulkUpdating(true)
      const headers = authService.getAuthHeaders()
      const orderIds = Array.from(selectedOrders)
      
      const response = await axios.put(
        `${getApiUrl()}/admin/orders/bulk-status`,
        { orderIds, status: bulkStatus },
        { headers }
      )

      // Update orders in local state (both allOrders and orders)
      const updatedStatus = bulkStatus
      setAllOrders(prevOrders =>
        prevOrders.map(order =>
          selectedOrders.has(order._id) ? { ...order, status: updatedStatus } : order
        )
      )
      setOrders(prevOrders =>
        prevOrders.map(order =>
          selectedOrders.has(order._id) ? { ...order, status: updatedStatus } : order
        )
      )

      // Clear selection
      setSelectedOrders(new Set())
      setBulkStatus('')

      alert(`✅ ${response.data.updatedCount || selectedOrders.size} order(s) updated to ${bulkStatus}`)
    } catch (error: any) {
      console.error('Error bulk updating order status:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert(`❌ Failed to update orders: ${error.response?.data?.error || error.message}`)
      }
    } finally {
      setBulkUpdating(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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

  const getNextStatuses = (currentStatus: string) => {
    const statusFlow: Record<string, string[]> = {
      pending: ['shipped', 'cancelled'],
      confirmed: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: []
    }
    return statusFlow[currentStatus.toLowerCase()] || []
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2 sm:p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Orders Management</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          {selectedOrders.size > 0 && (
            <div className="flex flex-col sm:flex-row gap-2 flex-1 sm:flex-initial">
              <select
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={bulkUpdating}
              >
                <option value="">Select status...</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={bulkUpdateStatus}
                disabled={bulkUpdating || !bulkStatus}
                className="bg-green-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base whitespace-nowrap"
              >
                {bulkUpdating ? 'Updating...' : `Update ${selectedOrders.size} Order(s)`}
              </button>
              <button
                onClick={() => {
                  setSelectedOrders(new Set())
                  setBulkStatus('')
                }}
                className="bg-gray-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-gray-600 text-sm sm:text-base whitespace-nowrap"
              >
                Clear
              </button>
            </div>
          )}
          <button
            onClick={fetchOrders}
            className="bg-blue-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-blue-700 text-sm sm:text-base w-full sm:w-auto"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Bar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Orders
            </label>
            <input
              type="text"
              placeholder="Search by Order ID, name, email, mobile, or total..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Items Per Page */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Items Per Page
            </label>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value))
                setCurrentPage(1)
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Showing <span className="font-semibold">{paginatedOrders.length}</span> of{' '}
            <span className="font-semibold">{orders.length}</span> orders
            {searchQuery && ` matching "${searchQuery}"`}
            {statusFilter !== 'all' && ` with status "${STATUS_OPTIONS.find(s => s.value === statusFilter)?.label || statusFilter}"`}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-600">
            {allOrders.length === 0 
              ? 'No orders found.' 
              : 'No orders match your search criteria.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full min-w-[800px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-12">
                    <input
                      type="checkbox"
                      checked={selectedOrders.size === paginatedOrders.length && paginatedOrders.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden md:table-cell">
                    Mobile
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden lg:table-cell">
                    Created At
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Update
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedOrders.map((order) => {
                  const nextStatuses = getNextStatuses(order.status)
                  const isSelected = selectedOrders.has(order._id)
                  return (
                    <tr key={order._id} className={`hover:bg-gray-50 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOrder(order._id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          #{order._id.slice(-8).toUpperCase()}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {order.user?.name || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {order.user?.email || order.userId}
                        </div>
                        <div className="text-xs text-gray-500 md:hidden mt-1">
                          {order.user?.mobile || 'N/A'}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden md:table-cell">
                        <div className="text-sm text-gray-900">
                          {order.user?.mobile || 'N/A'}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          ₹{order.total.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        <div className="text-sm text-gray-600">
                          {formatDate(order.createdAt)}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        {nextStatuses.length > 0 ? (
                          <select
                            value={order.status}
                            onChange={(e) => {
                              if (window.confirm(`Change order status to ${e.target.value}?`)) {
                                updateStatus(order._id, e.target.value)
                              }
                            }}
                            disabled={updatingStatus === order._id}
                            className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value={order.status}>{order.status}</option>
                            {nextStatuses.map((status) => (
                              <option key={status} value={status}>
                                {STATUS_OPTIONS.find(s => s.value === status)?.label || status}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-gray-500">No updates available</span>
                        )}
                        {updatingStatus === order._id && (
                          <span className="ml-2 text-xs text-gray-500">Updating...</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setSelectedOrderId(order._id)
                            setIsModalOpen(true)
                          }}
                          className="text-blue-600 hover:text-blue-900 hover:underline font-medium text-sm"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          
          {/* Table Footer with Pagination */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                <p className="text-sm text-gray-600">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(endIndex, orders.length)}</span> of{' '}
                  <span className="font-medium">{orders.length}</span> orders
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Sorted by: Latest first
                </p>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
                              currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {page}
                          </button>
                        )
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return <span key={page} className="px-2">...</span>
                      }
                      return null
                    })}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Pagination */}
      {totalPages > 1 && (
        <div className="md:hidden bg-white rounded-lg shadow-md p-4 mt-4">
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-gray-600 text-center">
              Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
              <span className="font-medium">{Math.min(endIndex, orders.length)}</span> of{' '}
              <span className="font-medium">{orders.length}</span> orders
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <OrderDetailsModal
        orderId={selectedOrderId}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedOrderId(null)
        }}
        onStatusUpdate={fetchOrders}
      />
    </div>
  )
}

