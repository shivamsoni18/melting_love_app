import { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import { getApiUrl } from '../utils/config'

interface User {
  _id: string
  name: string
  mobile: string
  role?: string
  createdAt: string
}

interface CreateAdminFormData {
  name: string
  mobile: string
  password: string
  confirmPassword: string
}

const ROLE_OPTIONS = [
  { value: 'all', label: 'All Roles' },
  { value: 'customer', label: 'Customer' },
  { value: 'admin', label: 'Admin' }
]

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([]) // Store all users for filtering
  const [loading, setLoading] = useState(true)
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Create admin modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [step, setStep] = useState(1) // 1: Form, 2: OTP Verification
  const [otp, setOtp] = useState('')
  const [resendTimer, setResendTimer] = useState(0)
  const [formData, setFormData] = useState<CreateAdminFormData>({
    name: '',
    mobile: '',
    password: '',
    confirmPassword: ''
  })

  useEffect(() => {
    fetchUsers()
  }, [])

  // Timer for resend OTP
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendTimer])

  // Filter and search users
  useEffect(() => {
    let filtered = [...allUsers]

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(user => {
        const userName = user.name?.toLowerCase() || ''
        const userMobile = user.mobile?.toLowerCase() || ''
        
        return (
          userName.includes(query) ||
          userMobile.includes(query)
        )
      })
    }

    // Apply role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => (user.role || 'customer').toLowerCase() === roleFilter.toLowerCase())
    }

    // Reset to page 1 when filters change
    setCurrentPage(1)
    setUsers(filtered)
  }, [searchQuery, roleFilter, allUsers])

  // Calculate pagination
  const totalPages = Math.ceil(users.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedUsers = users.slice(startIndex, endIndex)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const headers = authService.getAuthHeaders()
      const response = await axios.get(`${getApiUrl()}/admin/users`, { headers })
      // Sort by createdAt (latest first) - backend already sorts, but ensure consistency
      const sortedUsers = response.data.sort((a: User, b: User) => {
        const dateA = new Date(a.createdAt || 0).getTime()
        const dateB = new Date(b.createdAt || 0).getTime()
        return dateB - dateA // Latest first
      })
      setAllUsers(sortedUsers)
      setUsers(sortedUsers)
    } catch (error: any) {
      console.error('Error fetching users:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert('Failed to load users')
      }
    } finally {
      setLoading(false)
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

  // Handle mobile input - only allow 10 digits
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
    setFormData({ ...formData, mobile: value })
  }

  // Handle OTP input - only allow 6 digits
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    setOtp(value)
  }

  // Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match')
      return
    }

    // Validate password length
    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long')
      return
    }

    // Validate mobile format
    if (formData.mobile.length !== 10) {
      alert('Mobile number must be 10 digits')
      return
    }

    try {
      setCreating(true)
      // Normalize mobile with country code for India
      const normalizedMobile = `91${formData.mobile}`
      
      await axios.post(`${getApiUrl()}/auth/send-otp`, {
        mobile: normalizedMobile
      })

      alert('✅ OTP sent successfully to +91 ' + formData.mobile)
      setStep(2)
      setResendTimer(60)
    } catch (error: any) {
      console.error('Error sending OTP:', error)
      const errorMessage = error.response?.data?.error || 'Failed to send OTP'
      alert(`❌ ${errorMessage}`)
    } finally {
      setCreating(false)
    }
  }

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0) return

    try {
      setCreating(true)
      const normalizedMobile = `91${formData.mobile}`
      
      await axios.post(`${getApiUrl()}/auth/send-otp`, {
        mobile: normalizedMobile
      })

      alert('✅ OTP resent successfully')
      setResendTimer(60)
    } catch (error: any) {
      console.error('Error resending OTP:', error)
      const errorMessage = error.response?.data?.error || 'Failed to resend OTP'
      alert(`❌ ${errorMessage}`)
    } finally {
      setCreating(false)
    }
  }

  // Step 2: Verify OTP and Create Admin
  const handleVerifyAndCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      alert('Please enter 6-digit OTP')
      return
    }

    try {
      setCreating(true)
      const normalizedMobile = `91${formData.mobile}`
      const headers = authService.getAuthHeaders()

      // First verify OTP
      const verifyResponse = await axios.post(`${getApiUrl()}/auth/verify-otp`, {
        mobile: normalizedMobile,
        otp: otp
      })

      if (!verifyResponse.data.verified) {
        throw new Error('OTP verification failed')
      }

      // If verified, create admin user
      await axios.post(
        `${getApiUrl()}/admin/users`,
        {
          name: formData.name,
          mobile: normalizedMobile,
          password: formData.password
        },
        { headers }
      )

      alert('✅ Admin user created successfully!')
      
      // Reset form
      setFormData({
        name: '',
        mobile: '',
        password: '',
        confirmPassword: ''
      })
      setOtp('')
      setStep(1)
      setShowCreateModal(false)
      
      // Refresh users list
      await fetchUsers()
    } catch (error: any) {
      console.error('Error verifying OTP or creating admin:', error)
      const errorMessage = error.response?.data?.error || 'Failed to verify OTP or create admin'
      alert(`❌ ${errorMessage}`)
    } finally {
      setCreating(false)
    }
  }

  const handleCloseModal = () => {
    setShowCreateModal(false)
    setStep(1)
    setOtp('')
    setResendTimer(0)
    setFormData({
      name: '',
      mobile: '',
      password: '',
      confirmPassword: ''
    })
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2 sm:p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Users Management</h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-green-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-green-700 text-sm sm:text-base w-full sm:w-auto"
          >
            + Create Admin
          </button>
          <button
            onClick={fetchUsers}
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
              Search Users
            </label>
            <input
              type="text"
              placeholder="Search by name or mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Role
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {ROLE_OPTIONS.map((option) => (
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
            Showing <span className="font-semibold">{paginatedUsers.length}</span> of{' '}
            <span className="font-semibold">{users.length}</span> users
            {searchQuery && ` matching "${searchQuery}"`}
            {roleFilter !== 'all' && ` with role "${ROLE_OPTIONS.find(r => r.value === roleFilter)?.label || roleFilter}"`}
          </p>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 sm:p-12 text-center">
          <p className="text-gray-600">
            {allUsers.length === 0 
              ? 'No users found.' 
              : 'No users match your search criteria.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full min-w-[600px]">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Mobile
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden lg:table-cell">
                    Role
                  </th>
                  <th className="px-3 sm:px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden lg:table-cell">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {user.name}
                      </div>
                      <div className="text-xs text-gray-500 lg:hidden mt-1">
                        Role: {(user.role || 'customer').charAt(0).toUpperCase() + (user.role || 'customer').slice(1)}
                      </div>
                      <div className="text-xs text-gray-500 lg:hidden mt-1">
                        {formatDate(user.createdAt)}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {user.mobile || 'N/A'}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${
                        (user.role || 'customer') === 'admin' 
                          ? 'bg-purple-100 text-purple-800 border-purple-200' 
                          : 'bg-gray-100 text-gray-800 border-gray-200'
                      }`}>
                        {(user.role || 'customer').charAt(0).toUpperCase() + (user.role || 'customer').slice(1)}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <div className="text-sm text-gray-600">
                        {formatDate(user.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Table Footer with Pagination */}
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                <p className="text-sm text-gray-600">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(endIndex, users.length)}</span> of{' '}
                  <span className="font-medium">{users.length}</span> users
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
              <span className="font-medium">{Math.min(endIndex, users.length)}</span> of{' '}
              <span className="font-medium">{users.length}</span> users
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

      {/* Create Admin Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  {step === 1 ? 'Create Admin User' : 'Verify Mobile Number'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                  disabled={creating}
                >
                  ×
                </button>
              </div>

              {step === 1 ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Enter full name"
                    disabled={creating}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={formData.mobile}
                      onChange={handleMobileChange}
                      maxLength={10}
                      className="w-full px-3 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="9876543210"
                      disabled={creating}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter 10-digit mobile number
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Minimum 6 characters"
                    disabled={creating}
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Re-enter password"
                    disabled={creating}
                    minLength={6}
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> An OTP will be sent to the mobile number for verification.
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    disabled={creating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    disabled={creating}
                  >
                    {creating ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                </div>
              </form>
              ) : (
                <form onSubmit={handleVerifyAndCreateAdmin} className="space-y-4">
                  <div className="text-center mb-4">
                    <p className="text-sm text-gray-600">
                      OTP sent to <span className="font-semibold">+91 {formData.mobile}</span>
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Enter OTP <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={otp}
                      onChange={handleOtpChange}
                      maxLength={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-center text-2xl tracking-widest"
                      placeholder="123456"
                      disabled={creating}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter 6-digit OTP
                    </p>
                  </div>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendTimer > 0 || creating}
                      className="text-green-600 hover:underline disabled:text-gray-400 disabled:cursor-not-allowed text-sm"
                    >
                      {resendTimer > 0
                        ? `Resend OTP in ${resendTimer}s`
                        : 'Resend OTP'}
                    </button>
                  </div>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1)
                        setOtp('')
                        setResendTimer(0)
                      }}
                      disabled={creating}
                      className="text-gray-600 hover:underline text-sm disabled:opacity-50"
                    >
                      Change Mobile Number
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      <strong>Note:</strong> The admin user will be created after OTP verification.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                      disabled={creating}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      disabled={creating || otp.length !== 6}
                    >
                      {creating ? 'Verifying...' : 'Verify & Create Admin'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

