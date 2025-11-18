import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Orders from './pages/Orders'
import Users from './pages/Users'
import Carousel from './pages/Carousel'
import AnnouncementBarManagement from './pages/AnnouncementBar'
import Coupons from './pages/Coupons'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import { authService } from './utils/auth'

function NavBar() {
  const navigate = useNavigate()
  const user = authService.getCurrentUser()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    authService.logout()
    navigate('/login')
  }

  if (!authService.isAuthenticated()) {
    return null
  }

  return (
    <nav className="shadow-md" style={{ backgroundColor: '#000000' }}>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center flex-shrink-0 min-w-0">
            <img 
              src="/melting_candles_logo.png" 
              alt="Melting Love" 
              className="h-8 w-8 sm:h-10 sm:w-10 object-contain flex-shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white ml-2 truncate">
              <span className="hidden sm:inline">Admin Panel - </span>
              <span className="hidden md:inline">Melting Love</span>
              <span className="md:hidden">Admin</span>
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:ml-6 lg:space-x-4">
            <Link
              to="/"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Dashboard
            </Link>
            <Link
              to="/products"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Products
            </Link>
            <Link
              to="/carousel"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Carousel
            </Link>
            <Link
              to="/announcement"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Announcement
            </Link>
            <Link
              to="/orders"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Orders
            </Link>
            <Link
              to="/coupons"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Coupons
            </Link>
            <Link
              to="/users"
              className="border-transparent text-white hover:border-white hover:text-gray-100 inline-flex items-center px-2 pt-1 border-b-2 text-sm font-medium"
            >
              Users
            </Link>
          </div>

          {/* Right side - User info and buttons */}
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden sm:inline text-xs sm:text-sm text-white truncate max-w-[100px] sm:max-w-none">
              Welcome, {user?.name?.split(' ')[0] || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="text-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap"
              style={{ backgroundColor: '#c97676' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b86565'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#c97676'}
            >
              Logout
            </button>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-white hover:text-gray-100"
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/20" style={{ backgroundColor: '#000000' }}>
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Dashboard
              </Link>
              <Link
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Products
              </Link>
              <Link
                to="/carousel"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Carousel
              </Link>
              <Link
                to="/announcement"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Announcement
              </Link>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Orders
              </Link>
              <Link
                to="/coupons"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Coupons
              </Link>
              <Link
                to="/users"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-white hover:text-gray-100 hover:bg-white/10"
              >
                Users
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <NavBar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carousel"
            element={
              <ProtectedRoute>
                <Carousel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcement"
            element={
              <ProtectedRoute>
                <AnnouncementBarManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coupons"
            element={
              <ProtectedRoute>
                <Coupons />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <Users />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App

