'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { cartService } from "../lib/cart";
import { optimizeImageUrl } from "../lib/imageUtils";
import { getApiUrl } from "../lib/config.js";
import Navbar from "../components/Navbar";
import HeroCarousel from "../components/HeroCarousel";

// Helper function to validate image URLs
const isValidImageUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  // Check if it's a valid URL (starts with http://, https://, or /)
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/') || url.startsWith('data:');
};

export default function HomePage() {
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartItems, setCartItems] = useState<Record<string, number>>({}); // productId -> quantity
  const [productImageIndex, setProductImageIndex] = useState<Record<string, number>>({}); // productId -> current image index
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12); // 12 products per page for grid layout

  // Load cart items
  const loadCartItems = async () => {
    try {
      const cart = await cartService.getCart();
      // Create a map of productId -> quantity
      const itemsMap: Record<string, number> = {};
      if (cart.items) {
        cart.items.forEach((item: any) => {
          // Handle both 'qty' and 'quantity' field names
          const qty = item.qty || item.quantity || 0;
          itemsMap[item.productId] = qty;
        });
      }
      setCartItems(itemsMap);
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const apiUrl = getApiUrl();
        console.log('Fetching products from:', apiUrl);
        
        const res = await fetch(`${apiUrl}/products`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // Add credentials for CORS if needed
          credentials: 'omit', // Use 'omit' for simple GET requests
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        setAllProducts(data);
        setProducts(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching products:', error);
        console.error('Error details:', {
          message: error.message,
          name: error.name,
          stack: error.stack,
        });
        // Set empty products array on error to prevent UI issues
        setAllProducts([]);
        setProducts([]);
        setLoading(false);
      }
    };
    loadProducts();
    
    // Load cart items once on mount
    // Note: Navbar handles periodic cart count updates, so we don't need to poll here
    loadCartItems();
    
    // Also refresh when user state changes (login/logout) or cart changes
    const handleStorageChange = () => {
      loadCartItems();
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom cart update events (triggered when cart is modified)
    const handleCartUpdate = () => {
      loadCartItems();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  // Get unique categories from products
  const getCategories = () => {
    const categories = ['all', ...new Set(allProducts.map(p => p.category).filter(Boolean))];
    return categories.sort();
  };

  // Filter and search products
  useEffect(() => {
    let filtered = [...allProducts];

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Reset to page 1 when filters change
    setCurrentPage(1);
    setProducts(filtered);
  }, [searchQuery, selectedCategory, allProducts]);

  // Calculate pagination
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = products.slice(startIndex, endIndex);

  if (loading) {
    return (
      <main className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading products...</p>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Hero Carousel */}
      <HeroCarousel />

      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h1 className="text-2xl sm:text-3xl font-bold">Our Products</h1>
          <p className="text-sm text-gray-600">
            {products.length === 0 ? (
              <>No products found{searchQuery && ` matching "${searchQuery}"`}{selectedCategory !== 'all' && ` in ${selectedCategory}`}</>
            ) : (
              <>
                Showing <span className="font-semibold">{paginatedProducts.length}</span> of{' '}
                <span className="font-semibold">{products.length}</span> product{products.length !== 1 ? 's' : ''}
              </>
            )}
          </p>
        </div>

        {/* Category Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              Filter by Category:
            </label>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {getCategories().map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setCurrentPage(1); // Reset to first page when category changes
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-black text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category === 'all' ? 'All Categories' : category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {paginatedProducts.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-600 text-lg">No products found.</p>
          <p className="text-gray-500 text-sm mt-2">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6 px-2">
            {paginatedProducts.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                {/* Offer Strip - Displayed at the very top */}
                {p.offer && p.offer.trim() && (
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-center py-1.5 px-2">
                    <p className="text-xs sm:text-sm font-bold uppercase tracking-wide">
                      🎉 {p.offer}
                    </p>
                  </div>
                )}
                
                {/* Clickable area - Product Image and Details */}
                <Link href={`/products/${p._id}`} className="flex-1 flex flex-col cursor-pointer">
                  {/* Product Image Slider */}
                  <div className="relative h-40 sm:h-44 md:h-48 w-full overflow-hidden group/image-slider">
                  {p.images && p.images.length > 0 && p.images.filter((img: string) => isValidImageUrl(img)).length > 0 ? (
                    <>
                      {(() => {
                        const validImages = p.images.filter((img: string) => isValidImageUrl(img));
                        const currentIndex = productImageIndex[p._id] || 0;
                        const currentImage = validImages[currentIndex];
                        
                        return (
                          <>
                            {/* Low quality placeholder */}
                            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                            
                            {/* Main Image */}
                            <img
                              src={optimizeImageUrl(currentImage, 600)}
                              alt={`${p.name} - Image ${currentIndex + 1}`}
                              className="w-full h-full object-cover relative z-10 transition-opacity duration-300"
                              loading="lazy"
                              onError={(e: any) => {
                                if (!e.target.dataset.errorHandled) {
                                  e.target.dataset.errorHandled = 'true';
                                  e.target.style.display = 'none';
                                  const fallback = e.target.closest('.group\\/image-slider')?.querySelector('.image-fallback') as HTMLElement;
                                  if (fallback) {
                                    fallback.style.display = 'flex';
                                  }
                                }
                              }}
                              onLoad={(e: any) => {
                                // Hide placeholder when image loads
                                const placeholder = e.target.previousElementSibling;
                                if (placeholder) {
                                  placeholder.style.display = 'none';
                                }
                              }}
                            />
                            
                            {/* Navigation Arrows - Only show if multiple images */}
                            {validImages.length > 1 && (
                              <>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setProductImageIndex((prev) => ({
                                      ...prev,
                                      [p._id]: currentIndex === 0 ? validImages.length - 1 : currentIndex - 1
                                    }));
                                  }}
                                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white active:bg-white rounded-full p-1.5 sm:p-2 shadow-lg opacity-100 md:opacity-0 md:group-hover/image-slider:opacity-100 transition-opacity z-20 touch-manipulation"
                                  aria-label="Previous image"
                                >
                                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                  </svg>
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setProductImageIndex((prev) => ({
                                      ...prev,
                                      [p._id]: currentIndex === validImages.length - 1 ? 0 : currentIndex + 1
                                    }));
                                  }}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white active:bg-white rounded-full p-1.5 sm:p-2 shadow-lg opacity-100 md:opacity-0 md:group-hover/image-slider:opacity-100 transition-opacity z-20 touch-manipulation"
                                  aria-label="Next image"
                                >
                                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </button>
                                
                                {/* Image Indicator Dots */}
                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                                  {validImages.map((_: string, idx: number) => (
                                    <button
                                      key={idx}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setProductImageIndex((prev) => ({
                                          ...prev,
                                          [p._id]: idx
                                        }));
                                      }}
                                      className={`w-2 h-2 sm:w-1.5 sm:h-1.5 rounded-full transition-all touch-manipulation ${
                                        idx === currentIndex ? 'bg-white w-5 sm:w-4' : 'bg-white/50'
                                      }`}
                                      aria-label={`Go to image ${idx + 1}`}
                                    />
                                  ))}
                                </div>
                              </>
                            )}
                          </>
                        );
                      })()}
                    </>
                  ) : null}
                  
                  {/* Fallback when no image or image fails */}
                  <div 
                    className={`hidden image-fallback w-full h-full bg-gray-100 flex items-center justify-center`}
                  >
                    <span className="text-gray-400 text-sm">No Image</span>
                  </div>
                  </div>

                  {/* Content */}
                  <div className="p-3 sm:p-4 flex-1">
                    {/* Product Name */}
                    <h3 className="font-semibold text-base sm:text-lg">
                      {p.name}
                    </h3>

                    {/* Price */}
                    <p className="text-gray-700 font-bold mt-1 text-lg sm:text-xl">
                      ₹{p.price?.toFixed(2) || '0.00'}
                    </p>
                  </div>
                </Link>

                {/* Full Width Add to Cart Button - Outside clickable area */}
                <div className="p-3 sm:p-4 pt-0">
                  {p.stock !== undefined && p.stock > 0 ? (
                    cartItems[p._id] && cartItems[p._id] > 0 ? (
                      <div className="w-full flex items-center justify-center gap-3 bg-gray-100 rounded-lg py-2.5">
                        <button
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const currentQty = cartItems[p._id] || 0;
                            if (currentQty > 1) {
                              try {
                                await cartService.updateCartItemQuantity(p._id, currentQty - 1);
                                await loadCartItems();
                              } catch (error) {
                                console.error('Error decreasing quantity:', error);
                              }
                            } else {
                              try {
                                await cartService.removeFromCart(p._id);
                                await loadCartItems();
                              } catch (error) {
                                console.error('Error removing from cart:', error);
                              }
                            }
                          }}
                          className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-base font-bold hover:bg-gray-50 transition shadow-sm"
                          title="Decrease quantity"
                        >
                          -
                        </button>
                        <span className="font-bold text-base min-w-[2rem] text-center">{cartItems[p._id]}</span>
                        <button
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const currentQty = cartItems[p._id] || 0;
                            if (currentQty < p.stock) {
                              try {
                                await cartService.addToCart(p._id, 1);
                                await loadCartItems();
                              } catch (error) {
                                console.error('Error adding to cart:', error);
                              }
                            }
                          }}
                          disabled={(cartItems[p._id] || 0) >= p.stock}
                          className="w-8 h-8 text-white rounded-lg flex items-center justify-center text-base font-bold transition disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
                          style={{ backgroundColor: (cartItems[p._id] || 0) >= p.stock ? undefined : '#000000' }}
                          onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#333333' }}
                          onMouseLeave={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#000000' }}
                          title="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          try {
                            await cartService.addToCart(p._id, 1);
                            await loadCartItems();
                          } catch (error) {
                            console.error('Error adding to cart:', error);
                            alert('Failed to add to cart. Please try again.');
                          }
                        }}
                        className="w-full text-white rounded-lg py-2.5 text-sm font-semibold transition shadow-sm"
                        style={{ backgroundColor: '#000000' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#333333'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#000000'}
                      >
                        Add to Cart
                      </button>
                    )
                  ) : (
                    <button
                      disabled
                      className="w-full bg-gray-300 text-gray-600 cursor-not-allowed rounded-lg py-2.5 text-sm font-semibold"
                    >
                      Out of Stock
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                        className={`px-4 py-2 text-sm border rounded-lg transition-colors ${
                          currentPage === page
                            ? 'text-white border-[#9da8bf]'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                        style={currentPage === page ? { backgroundColor: '#000000' } : {}}
                      >
                        {page}
                      </button>
                    );
                  } else if (
                    page === currentPage - 2 ||
                    page === currentPage + 2
                  ) {
                    return <span key={page} className="px-2">...</span>;
                  }
                  return null;
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}

          {/* Pagination Info */}
          {totalPages > 1 && (
            <div className="mt-4 text-center text-sm text-gray-600">
              Page <span className="font-semibold">{currentPage}</span> of{' '}
              <span className="font-semibold">{totalPages}</span>
            </div>
          )}
        </>
      )}
    </main>
    </>
  );
}
