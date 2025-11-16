'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { cartService } from '../../../lib/cart';
import { optimizeImageUrl } from '../../../lib/imageUtils';
import { getApiUrl } from '../../../lib/config.js';
import Navbar from '../../../components/Navbar';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [cartQuantity, setCartQuantity] = useState(0);
  const loadingCartQuantityRef = useRef(false);

  // Load cart quantity for this product
  const loadCartQuantity = async () => {
    // Prevent multiple simultaneous calls
    if (loadingCartQuantityRef.current) return;
    
    loadingCartQuantityRef.current = true;
    try {
      const cart = await cartService.getCart();
      if (cart.items && productId) {
        const item = cart.items.find((item: any) => item.productId === productId);
        const qty = item ? (item.qty || item.quantity || 0) : 0;
        setCartQuantity(qty);
      }
    } catch (error) {
      console.error('Error loading cart quantity:', error);
    } finally {
      loadingCartQuantityRef.current = false;
    }
  };

  useEffect(() => {
    if (productId) {
      // Use centralized API URL from config
      fetch(`${getApiUrl()}/products/${productId}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error('Product not found');
          }
          return res.json();
        })
        .then((data) => {
          setProduct(data);
          setLoading(false);
        })
        .catch((error) => {
          console.error('Error fetching product:', error);
          setLoading(false);
        });
    }
  }, [productId]);

  // Load cart quantity when product is loaded
  useEffect(() => {
    if (product && productId) {
      loadCartQuantity();
    }
  }, [product, productId]);

  // Listen for cart updates
  useEffect(() => {
    const handleCartUpdate = () => {
      loadCartQuantity();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    window.addEventListener('storage', handleCartUpdate);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
      window.removeEventListener('storage', handleCartUpdate);
    };
  }, [product, productId]);

  const handleAddToCart = async () => {
    if (!product || !product.stock || product.stock === 0) {
      return;
    }

    setAddingToCart(true);
    setCartMessage('');

    try {
      await cartService.addToCart(product._id, 1);
      await loadCartQuantity();
      setCartMessage(`${product.name} added to cart!`);
      
      // Clear message after 3 seconds
      setTimeout(() => setCartMessage(''), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setCartMessage('Failed to add to cart. Please try again.');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleIncreaseQuantity = async () => {
    if (!product || cartQuantity >= product.stock) {
      return;
    }

    setAddingToCart(true);
    try {
      await cartService.addToCart(product._id, 1);
      await loadCartQuantity();
    } catch (error) {
      console.error('Error increasing quantity:', error);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleDecreaseQuantity = async () => {
    if (!product || cartQuantity <= 0) {
      return;
    }

    setAddingToCart(true);
    try {
      if (cartQuantity > 1) {
        await cartService.updateCartItemQuantity(product._id, cartQuantity - 1);
      } else {
        await cartService.removeFromCart(product._id);
      }
      await loadCartQuantity();
    } catch (error) {
      console.error('Error decreasing quantity:', error);
    } finally {
      setAddingToCart(false);
    }
  };

  const handlePreviousImage = () => {
    if (product.images && product.images.length > 0) {
      setSelectedImageIndex((prev) => 
        prev === 0 ? product.images.length - 1 : prev - 1
      );
    }
  };

  const handleNextImage = () => {
    if (product.images && product.images.length > 0) {
      setSelectedImageIndex((prev) => 
        prev === product.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  if (loading) {
    return (
      <main className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg mb-4">Product not found</p>
          <Link
            href="/"
            className="text-blue-600 hover:underline"
          >
            ← Back to Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center hover:underline mb-6"
        style={{ color: '#000000' }}
      >
        <span className="mr-2">←</span> Back to Products
      </Link>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Offer Strip - Displayed at the very top */}
        {product.offer && product.offer.trim() && (
          <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-center py-2.5 px-4">
            <p className="text-sm sm:text-base md:text-lg font-bold uppercase tracking-wide">
              🎉 {product.offer} 🎉
            </p>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
          {/* Product Images with Slider */}
          <div>
            {product.images && product.images.length > 0 ? (
              <>
                {/* Main Image with Navigation */}
                <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden mb-4 group">
                  <img
                    src={optimizeImageUrl(product.images[selectedImageIndex], 800)}
                    alt={product.name}
                    className="w-full h-full object-cover transition-opacity duration-300"
                    loading="lazy"
                    onError={(e: any) => {
                      // Prevent infinite loop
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
                  <div className="hidden image-fallback absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-400">No Image Available</span>
                  </div>
                  
                  {/* Navigation Arrows (only show if multiple images) */}
                  {product.images.length > 1 && (
                    <>
                      <button
                        onClick={handlePreviousImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100"
                        aria-label="Previous image"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100"
                        aria-label="Next image"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      
                      {/* Image Counter */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                        {selectedImageIndex + 1} / {product.images.length}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail Gallery */}
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {product.images.map((image: string, index: number) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`relative w-full h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImageIndex === index
                            ? 'ring-2'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        style={selectedImageIndex === index ? { borderColor: '#000000', ringColor: '#cccccc' } : {}}
                      >
                        <img
                          src={optimizeImageUrl(image, 150)}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e: any) => {
                            if (!e.target.dataset.errorHandled) {
                              e.target.dataset.errorHandled = 'true';
                              e.target.style.display = 'none';
                            }
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">No Image Available</span>
              </div>
            )}

            {/* Product Videos */}
            {product.videos && product.videos.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">Product Videos</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {product.videos.map((video: string, index: number) => (
                    <div key={index} className="relative rounded-lg overflow-hidden bg-black">
                      <video
                        src={video}
                        controls
                        className="w-full h-56 rounded-lg"
                        preload="metadata"
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

            {product.description && (
              <p className="text-gray-600 mb-6">{product.description}</p>
            )}

            <div className="mb-6">
              <span className="inline-block px-3 py-1 rounded-full text-sm font-medium mb-4" style={{ backgroundColor: '#f0f0f0', color: '#000000' }}>
                {product.category || 'Uncategorized'}
              </span>
            </div>

            <div className="mb-6">
              <p className="text-4xl font-bold mb-2" style={{ color: '#000000' }}>
                ₹{product.price?.toFixed(2) || '0.00'}
              </p>
              {/* Stock Display */}
              <p className={`text-sm ${
                product.stock > 0 ? 'text-gray-500' : 'text-red-600 font-medium'
              }`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
              </p>
            </div>

            {/* Add to Cart / Quantity Controls */}
            <div className="mt-auto">
              {cartMessage && (
                <div className={`mb-4 p-3 rounded-lg ${
                  cartMessage.includes('Failed') 
                    ? 'bg-red-100 text-red-700 border border-red-300' 
                    : 'bg-green-100 text-green-700 border border-green-300'
                }`}>
                  {cartMessage}
                </div>
              )}
              
              {product.stock === 0 ? (
                <button
                  disabled
                  className="w-full py-3 px-6 rounded-lg bg-gray-300 cursor-not-allowed text-gray-500 font-semibold text-lg"
                >
                  Out of Stock
                </button>
              ) : cartQuantity > 0 ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-2 border border-gray-200">
                    <button
                      onClick={handleDecreaseQuantity}
                      disabled={addingToCart}
                      className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center text-lg font-bold hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="font-semibold text-lg min-w-[2rem] text-center">
                      {cartQuantity}
                    </span>
                    <button
                      onClick={handleIncreaseQuantity}
                      disabled={addingToCart || cartQuantity >= product.stock}
                      className="w-10 h-10 text-white rounded-lg flex items-center justify-center text-lg font-bold transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                      style={{ backgroundColor: (addingToCart || cartQuantity >= product.stock) ? undefined : '#b8a78f' }}
                      onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#a69680' }}
                      onMouseLeave={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.backgroundColor = '#b8a78f' }}
                      title="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-1">
                      {cartQuantity} {cartQuantity === 1 ? 'item' : 'items'} in cart
                    </p>
                    {cartQuantity >= product.stock && (
                      <p className="text-xs text-orange-600">Maximum stock reached</p>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className={`w-full py-3 px-6 rounded-lg transition-colors font-semibold text-lg flex items-center justify-center gap-2 text-white ${addingToCart ? 'opacity-75 cursor-not-allowed' : ''}`}
                  style={{ backgroundColor: addingToCart ? '#b8a78f' : '#b8a78f' }}
                  onMouseEnter={(e) => { if (!addingToCart) e.currentTarget.style.backgroundColor = '#a69680' }}
                  onMouseLeave={(e) => { if (!addingToCart) e.currentTarget.style.backgroundColor = '#b8a78f' }}
                >
                  {addingToCart ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </>
                  ) : (
                    'Add to Cart'
                  )}
                </button>
              )}
            </div>

            {/* Product Details */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h2 className="text-lg font-semibold mb-4">Product Details</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm text-gray-500">Category</dt>
                  <dd className="text-sm font-medium">{product.category || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Stock</dt>
                  <dd className="text-sm font-medium">{product.stock || 0}</dd>
                </div>
                {product.createdAt && (
                  <div>
                    <dt className="text-sm text-gray-500">Added</dt>
                    <dd className="text-sm font-medium">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}

