'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '../lib/auth';

interface NavbarProps {
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  selectedCategory?: string;
  setSelectedCategory?: (category: string) => void;
  categories?: string[];
}

export default function Navbar({ 
  searchQuery = '', 
  setSearchQuery, 
  selectedCategory = 'all', 
  setSelectedCategory,
  categories = []
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [cartCount, setCartCount] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  
  const isHomePage = pathname === '/';

  useEffect(() => {
    // Mark as mounted to prevent hydration mismatch
    setMounted(true);
    setUser(authService.getCurrentUser());
    loadCartCount();
    
    // Listen for cart updates to update count instantly
    const handleCartUpdate = () => {
      loadCartCount();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    // Listen for storage changes (login/logout) to update user state instantly
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user' || e.key === 'token') {
        setUser(authService.getCurrentUser());
        // Also refresh cart count when user state changes
        loadCartCount();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom login event (for same-tab login)
    const handleUserLogin = () => {
      setUser(authService.getCurrentUser());
      loadCartCount();
    };
    window.addEventListener('userLoggedIn', handleUserLogin);
    
    // Listen for custom logout event (for same-tab logout)
    const handleUserLogout = () => {
      setUser(null);
      loadCartCount();
    };
    window.addEventListener('userLoggedOut', handleUserLogout);
    
    // Refresh cart count periodically (every 30 seconds instead of 2 seconds)
    const interval = setInterval(loadCartCount, 30000);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userLoggedIn', handleUserLogin);
      window.removeEventListener('userLoggedOut', handleUserLogout);
    };
  }, []);

  const loadCartCount = () => {
    try {
      // Read cart directly from localStorage
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // Handle both array format (from login) and object format (from cart service)
      let count = 0;
      if (Array.isArray(cart)) {
        // Cart is an array of items - sum quantities if available, otherwise use length
        count = cart.reduce((total, item) => total + (item.qty || item.quantity || 1), 0);
      } else if (cart && cart.items && Array.isArray(cart.items)) {
        // Cart is an object with items array
        count = cart.items.reduce((total, item) => total + (item.qty || item.quantity || 0), 0);
      }
      
      setCartCount(count);
    } catch (error) {
      console.error('Error loading cart count:', error);
      setCartCount(0);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    // Cart count will be updated via cartUpdated event
    loadCartCount();
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="shadow-md relative z-50" style={{ backgroundColor: '#000000' }}>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-18 md:h-20">
          {/* Left Section - Burger Menu */}
          <div className="flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white hover:text-gray-200 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Center Section - Logo and App Name */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2 sm:gap-3">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
              <img 
                src="/melting_candles_logo.png" 
                alt="Melting Love" 
                width={56}
                height={56}
                className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 object-contain flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                fetchPriority="high"
              />
              <span className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white whitespace-nowrap">
                Melting Love
              </span>
            </Link>
          </div>

          {/* Right Section - Search Icon and Cart */}
          <div className="flex items-center gap-2 md:gap-3 lg:gap-4">
            {/* Search Icon - Only on homepage */}
            {isHomePage && setSearchQuery && setSelectedCategory && (
              <button
                onClick={() => setSearchExpanded(!searchExpanded)}
                className="p-2 text-white hover:text-gray-200 transition-colors"
                aria-label="Toggle search"
                title={searchExpanded ? "Close search" : "Search"}
              >
                {searchExpanded ? (
                  // Close icon (X)
                  <svg
                    className="w-5 h-5 md:w-6 md:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  // Search icon
                  <svg
                    className="w-5 h-5 md:w-6 md:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                )}
              </button>
            )}

            {/* Cart Icon - Always visible */}
            <Link
              href="/cart"
              className="relative p-2 text-white hover:text-gray-200 transition-colors"
              title="Shopping Cart"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center" style={{ backgroundColor: '#c97676' }}>
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Panel - Expands below navbar when search icon is clicked */}
        {searchExpanded && isHomePage && setSearchQuery && setSelectedCategory && (
          <div className="border-t border-white/20 py-3 px-3 sm:px-4" style={{ backgroundColor: '#000000' }}>
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3">
              {/* Search Input */}
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2.5 bg-white/90 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 text-sm placeholder-gray-500"
                autoFocus
              />
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2.5 bg-white/90 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 text-sm min-w-[150px]"
              >
                <option value="all">All Categories</option>
                {categories.filter(cat => cat !== 'all').map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-white/20" style={{ backgroundColor: '#000000' }}>
            <div className="px-4 py-3 space-y-3">
              {!mounted ? (
                <Link
                  href="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full bg-white text-gray-800 text-center px-4 py-2 rounded-lg hover:bg-gray-100 text-sm font-medium"
                >
                  Login / Sign Up
                </Link>
              ) : user ? (
                <>
                  <Link
                    href="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-white hover:text-gray-200 transition-colors py-2 text-sm font-medium"
                  >
                    Orders
                  </Link>
                  <div className="text-sm text-white py-2 border-t border-white/20">
                    Welcome, {user.name}
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-white text-center px-4 py-2 rounded-lg text-sm"
                    style={{ backgroundColor: '#c97676' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b86565'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#c97676'}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full bg-white text-gray-800 text-center px-4 py-2 rounded-lg hover:bg-gray-100 text-sm font-medium"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

