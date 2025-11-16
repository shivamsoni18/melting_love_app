import { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import { uploadImages } from '../utils/uploadImage'
import { getApiUrl } from '../utils/config'
import { prepareVideoForUpload, uploadVideoToCloudinary, validateVideoDuration } from '../utils/videoCompression'

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys & Games',
  'Health & Beauty',
  'Automotive',
  'Food & Beverages',
  'Other'
]

export default function Products() {
  const [products, setProducts] = useState([])
  const [allProducts, setAllProducts] = useState([]) // Store all products for filtering
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [selectedImages, setSelectedImages] = useState([])
  const [imagePreviewUrls, setImagePreviewUrls] = useState([])
  const [existingImageUrls, setExistingImageUrls] = useState([]) // For existing product images
  const [selectedVideos, setSelectedVideos] = useState([])
  const [videoPreviewUrls, setVideoPreviewUrls] = useState([])
  const [existingVideoUrls, setExistingVideoUrls] = useState([]) // For existing product videos
  const [uploadProgress, setUploadProgress] = useState({ uploading: false, progress: 0, message: '' })
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    images: '',
    videos: '',
    offer: ''
  })

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${getApiUrl()}/products`)
      // Sort by createdAt (latest first)
      const sortedProducts = response.data.sort((a, b) => {
        const dateA = new Date(a.createdAt || a.created_at || 0)
        const dateB = new Date(b.createdAt || b.created_at || 0)
        return dateB - dateA // Latest first
      })
      setAllProducts(sortedProducts)
      setProducts(sortedProducts)
    } catch (error) {
      console.error('Error fetching products:', error)
      alert('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  // Get unique categories from products
  const getCategories = () => {
    const categories = ['all', ...new Set(allProducts.map(p => p.category).filter(Boolean))]
    return categories.sort()
  }

  // Filter and search products
  useEffect(() => {
    let filtered = [...allProducts]

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Apply category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory)
    }

    // Reset to page 1 when filters change
    setCurrentPage(1)
    setProducts(filtered)
  }, [searchQuery, selectedCategory, allProducts])

  // Calculate pagination
  const totalPages = Math.ceil(products.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedProducts = products.slice(startIndex, endIndex)

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  // Handle form input change
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle image file selection
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setSelectedImages(files)
    
    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file))
    setImagePreviewUrls(previews)
  }

  // Handle video selection
  const handleVideoChange = async (e) => {
    const files = Array.from(e.target.files)
    
    try {
      // Validate each video
      for (const file of files) {
        const duration = await validateVideoDuration(file)
        if (duration > 15.5) {
          alert(`❌ Video "${file.name}" is ${duration.toFixed(1)}s long. Maximum duration is 15 seconds.`)
          e.target.value = '' // Clear the file input
          return
        }
      }
      
      setSelectedVideos(files)
      
      // Create preview URLs
      const previews = files.map(file => URL.createObjectURL(file))
      setVideoPreviewUrls(previews)
    } catch (error) {
      alert(`❌ Error validating videos: ${error.message}`)
      e.target.value = ''
    }
  }

  // Remove selected image (new upload)
  const removeImage = (index) => {
    const newImages = selectedImages.filter((_, i) => i !== index)
    const newPreviews = imagePreviewUrls.filter((_, i) => i !== index)
    setSelectedImages(newImages)
    setImagePreviewUrls(newPreviews)
    
    // Revoke object URLs to free memory
    URL.revokeObjectURL(imagePreviewUrls[index])
  }

  // Remove selected video (new upload)
  const removeVideo = (index) => {
    const newVideos = selectedVideos.filter((_, i) => i !== index)
    const newPreviews = videoPreviewUrls.filter((_, i) => i !== index)
    setSelectedVideos(newVideos)
    setVideoPreviewUrls(newPreviews)
    
    // Revoke object URLs to free memory
    URL.revokeObjectURL(videoPreviewUrls[index])
  }

  // Remove existing image (from product)
  const removeExistingImage = (index) => {
    const newUrls = existingImageUrls.filter((_, i) => i !== index)
    setExistingImageUrls(newUrls)
    
    // Update formData.images to reflect removed image
    const updatedImages = existingImageUrls
      .filter((_, i) => i !== index)
      .concat(imagePreviewUrls.map(() => '')) // Keep placeholders for new images
      .filter(url => url)
    
    setFormData(prev => ({
      ...prev,
      images: updatedImages.join(', ')
    }))
  }

  // Remove existing video (from product)
  const removeExistingVideo = (index) => {
    const newUrls = existingVideoUrls.filter((_, i) => i !== index)
    setExistingVideoUrls(newUrls)
    
    // Update formData.videos to reflect removed video
    const updatedVideos = existingVideoUrls
      .filter((_, i) => i !== index)
      .concat(videoPreviewUrls.map(() => '')) // Keep placeholders for new videos
      .filter(url => url)
    
    setFormData(prev => ({
      ...prev,
      videos: updatedVideos.join(', ')
    }))
  }

  // Upload images to Cloudinary
  const uploadImagesToCloudinary = async (files) => {
    setUploadProgress({ uploading: true, progress: 0, message: 'Uploading images...' })
    
    try {
      const urls = await uploadImages(files)
      setUploadProgress({ uploading: false, progress: 100, message: 'Upload complete!' })
      return urls
    } catch (error) {
      setUploadProgress({ uploading: false, progress: 0, message: '' })
      throw error
    }
  }

  // Upload videos to Cloudinary
  const uploadVideosToCloudinary = async (files) => {
    setUploadProgress({ uploading: true, progress: 0, message: 'Processing videos...' })
    
    try {
      const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
      const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
      
      if (!CLOUDINARY_CLOUD_NAME || !UPLOAD_PRESET) {
        throw new Error('Cloudinary configuration missing. Please check your .env file.')
      }

      const uploadPromises = files.map(async (file, index) => {
        // Validate and compress video
        const compressedVideo = await prepareVideoForUpload(file)
        
        setUploadProgress({ 
          uploading: true, 
          progress: (index / files.length) * 50, 
          message: `Uploading video ${index + 1} of ${files.length}...` 
        })
        
        // Upload to Cloudinary
        const url = await uploadVideoToCloudinary(
          compressedVideo,
          CLOUDINARY_CLOUD_NAME,
          UPLOAD_PRESET,
          (progress) => {
            setUploadProgress({ 
              uploading: true, 
              progress: ((index / files.length) * 50) + (progress * 0.5 / files.length), 
              message: `Uploading video ${index + 1} of ${files.length}... ${Math.round(progress)}%` 
            })
          }
        )
        
        return url
      })

      const urls = await Promise.all(uploadPromises)
      setUploadProgress({ uploading: false, progress: 100, message: 'Videos uploaded!' })
      return urls
    } catch (error) {
      setUploadProgress({ uploading: false, progress: 0, message: '' })
      throw error
    }
  }

  // Handle form submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.name || !formData.description || !formData.price || !formData.category) {
      alert('Please fill in all required fields (Name, Description, Price, Category)')
      return
    }

    try {
      let imageUrls = []
      let videoUrls = []
      
      // Combine existing images (if editing) with new uploads
      if (existingImageUrls.length > 0) {
        imageUrls = [...existingImageUrls]
      }
      
      // If new images are selected, upload them to Cloudinary
      if (selectedImages.length > 0) {
        try {
          const newImageUrls = await uploadImagesToCloudinary(selectedImages)
          imageUrls = [...imageUrls, ...newImageUrls]
        } catch (uploadError) {
          alert(`❌ Image upload failed: ${uploadError.message}\n\nPlease check your Cloudinary configuration or try again.`)
          return
        }
      }
      
      // Fallback: if no existing images and no new uploads, check URL input
      if (imageUrls.length === 0 && formData.images) {
        imageUrls = formData.images.split(',').map(img => img.trim()).filter(img => img.length > 0)
      }

      // Combine existing videos (if editing) with new uploads
      if (existingVideoUrls.length > 0) {
        videoUrls = [...existingVideoUrls]
      }
      
      // If new videos are selected, upload them to Cloudinary
      if (selectedVideos.length > 0) {
        try {
          const newVideoUrls = await uploadVideosToCloudinary(selectedVideos)
          videoUrls = [...videoUrls, ...newVideoUrls]
        } catch (uploadError) {
          alert(`❌ Video upload failed: ${uploadError.message}\n\nPlease ensure videos are max 15 seconds and try again.`)
          return
        }
      }
      
      // Fallback: if no existing videos and no new uploads, check URL input
      if (videoUrls.length === 0 && formData.videos) {
        videoUrls = formData.videos.split(',').map(vid => vid.trim()).filter(vid => vid.length > 0)
      }

      // Prepare product data matching API format
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category.trim(),
        stock: parseInt(formData.stock) || 0,
        images: imageUrls,
        videos: videoUrls,
        offer: formData.offer.trim()
      }

      // Validate price
      if (isNaN(productData.price) || productData.price <= 0) {
        alert('Please enter a valid price')
        return
      }

      const headers = authService.getAuthHeaders()
      
      if (editingProduct) {
        // Update existing product
        const response = await axios.put(`${getApiUrl()}/products/${editingProduct._id}`, productData, { headers })
        alert(`✅ Product "${response.data.name}" updated successfully!`)
      } else {
        // Create new product
        const response = await axios.post(`${getApiUrl()}/products`, productData, { headers })
        alert(`✅ Product "${response.data.name}" created successfully!`)
      }

      // Clean up object URLs before clearing
      imagePreviewUrls.forEach(url => URL.revokeObjectURL(url))
      videoPreviewUrls.forEach(url => URL.revokeObjectURL(url))
      
      // Reset form and refresh list
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        images: '',
        videos: '',
        offer: ''
      })
      setSelectedImages([])
      setImagePreviewUrls([])
      setExistingImageUrls([])
      setSelectedVideos([])
      setVideoPreviewUrls([])
      setExistingVideoUrls([])
      setUploadProgress({ uploading: false, progress: 0, message: '' })
      setShowForm(false)
      setEditingProduct(null)
      fetchProducts() // Refresh product list
    } catch (error) {
      console.error('Error saving product:', error)
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else if (error.response?.data?.error) {
        // Show specific API error message
        alert(`❌ Error: ${error.response.data.error}`)
      } else if (error.response?.status === 400) {
        alert('❌ Validation error: Please check all required fields are filled correctly')
      } else {
        alert(`❌ Failed to save product: ${error.message || 'Unknown error'}`)
      }
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      const headers = authService.getAuthHeaders()
      await axios.delete(`${getApiUrl()}/products/${id}`, { headers })
      alert('✅ Product deleted successfully!')
      fetchProducts() // Refresh product list
    } catch (error) {
      console.error('Error deleting product:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('❌ Unauthorized. Please login again.')
        window.location.href = '/login'
      } else {
        alert(`❌ Failed to delete product: ${error.response?.data?.error || error.message}`)
      }
    }
  }

  // Handle edit
  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || '',
      stock: product.stock || '',
      images: product.images ? product.images.join(', ') : '',
      videos: product.videos ? product.videos.join(', ') : '',
      offer: product.offer || ''
    })
    // Set existing images and videos for preview
    setExistingImageUrls(product.images || [])
    setExistingVideoUrls(product.videos || [])
    // Reset new uploads when editing
    setSelectedImages([])
    setImagePreviewUrls([])
    setSelectedVideos([])
    setVideoPreviewUrls([])
    setShowForm(true)
  }

  // Cancel form
  const handleCancel = () => {
    setShowForm(false)
    setEditingProduct(null)
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      images: '',
      videos: '',
      offer: ''
    })
    // Clean up object URLs before clearing
    if (imagePreviewUrls.length > 0) {
      imagePreviewUrls.forEach(url => URL.revokeObjectURL(url))
    }
    if (videoPreviewUrls.length > 0) {
      videoPreviewUrls.forEach(url => URL.revokeObjectURL(url))
    }
    setSelectedImages([])
    setImagePreviewUrls([])
    setExistingImageUrls([])
    setSelectedVideos([])
    setVideoPreviewUrls([])
    setExistingVideoUrls([])
    setUploadProgress({ uploading: false, progress: 0, message: '' })
  }

  return (
    <div className="p-2 sm:p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Products Management</h1>
          {/* Refresh Button */}
          <button
            onClick={() => fetchProducts()}
            disabled={loading}
            className="bg-gray-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base w-fit"
            title="Refresh product list and stock values"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="hidden sm:inline">Refreshing...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Refresh</span>
              </>
            )}
          </button>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-blue-700 text-sm sm:text-base whitespace-nowrap w-full sm:w-auto"
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search Bar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Products
            </label>
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {getCategories()
                .filter(cat => cat !== 'all')
                .map((category) => (
                  <option key={category} value={category}>
                    {category}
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
            Showing <span className="font-semibold">{paginatedProducts.length}</span> of{' '}
            <span className="font-semibold">{products.length}</span> products
            {searchQuery && ` matching "${searchQuery}"`}
            {selectedCategory !== 'all' && ` in ${selectedCategory}`}
          </p>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 border">
          <h2 className="text-xl font-semibold mb-4">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter product description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Price *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Stock *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Product Videos (Optional, Max 15s)</label>
              <input
                type="file"
                accept="video/*"
                multiple
                onChange={handleVideoChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Select videos (max 15 seconds each). Videos will be validated and compressed before upload.
              </p>
              
              {/* Existing Videos Preview (when editing) */}
              {existingVideoUrls.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Existing Videos:</p>
                  <div className="grid grid-cols-2 gap-4">
                    {existingVideoUrls.map((videoUrl, index) => (
                      <div key={index} className="relative">
                        <video
                          src={videoUrl}
                          controls
                          className="w-full h-40 rounded-lg border bg-black"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingVideo(index)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700"
                        >
                          ×
                        </button>
                        <p className="text-xs text-gray-500 mt-1">Existing Video {index + 1}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Video Previews (from file upload) */}
              {videoPreviewUrls.length > 0 && (
                <div className="mt-4">
                  {existingVideoUrls.length > 0 && <p className="text-sm font-medium mb-2">New Videos (ready to upload):</p>}
                  <div className="grid grid-cols-2 gap-4">
                    {videoPreviewUrls.map((previewUrl, index) => (
                      <div key={index} className="relative">
                        <video
                          src={previewUrl}
                          controls
                          className="w-full h-40 rounded-lg border bg-black"
                        />
                        <button
                          type="button"
                          onClick={() => removeVideo(index)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700"
                          disabled={uploadProgress.uploading}
                        >
                          ×
                        </button>
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {selectedVideos[index]?.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fallback URL input (only shown when no videos exist) */}
              {!editingProduct && videoPreviewUrls.length === 0 && existingVideoUrls.length === 0 && (
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-1">Or enter video URLs (comma-separated)</label>
                  <input
                    type="text"
                    name="videos"
                    value={formData.videos}
                    onChange={handleChange}
                    placeholder="https://example.com/video1.mp4, https://example.com/video2.mp4"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Special Offer (Optional)</label>
              <input
                type="text"
                name="offer"
                value={formData.offer}
                onChange={handleChange}
                placeholder="e.g., Buy 1 Get 1 Free, 50% Off, Limited Time Offer"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter a special offer to display on the product card (leave empty for no offer)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Product Images</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Select multiple images from your device. You can select multiple files at once.
              </p>
              
              {/* Existing Images Preview (when editing) */}
              {existingImageUrls.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Existing Images:</p>
                  <div className="grid grid-cols-3 gap-4">
                    {existingImageUrls.map((imageUrl, index) => (
                      <div key={index} className="relative">
                        <img
                          src={imageUrl}
                          alt={`Existing ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/300x300?text=Image+Not+Found'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700"
                        >
                          ×
                        </button>
                        <p className="text-xs text-gray-500 mt-1">Existing Image {index + 1}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Progress */}
              {uploadProgress.uploading && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-900">{uploadProgress.message}</p>
                      <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* New Image Previews (from file upload) */}
              {imagePreviewUrls.length > 0 && (
                <div className="mt-4">
                  {existingImageUrls.length > 0 && <p className="text-sm font-medium mb-2">New Images (ready to upload):</p>}
                  <div className="grid grid-cols-3 gap-4">
                    {imagePreviewUrls.map((previewUrl, index) => (
                      <div key={index} className="relative">
                        <img
                          src={previewUrl}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-700"
                          disabled={uploadProgress.uploading}
                        >
                          ×
                        </button>
                        <p className="text-xs text-gray-500 mt-1 truncate">
                          {selectedImages[index]?.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fallback URL input (only shown when no images exist) */}
              {!editingProduct && imagePreviewUrls.length === 0 && existingImageUrls.length === 0 && (
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-1">Or enter image URLs (comma-separated)</label>
                  <input
                    type="text"
                    name="images"
                    value={formData.images}
                    onChange={handleChange}
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={uploadProgress.uploading}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadProgress.uploading ? 'Uploading Images...' : editingProduct ? 'Update Product' : 'Create Product'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={uploadProgress.uploading}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Table (Desktop) / Cards (Mobile) */}
      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No products found. Add your first product!</p>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {paginatedProducts.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
                <div className="flex gap-4">
                  {/* Thumbnail */}
                <div className="flex-shrink-0">
                  {product.images && product.images.length > 0 ? (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/80x80?text=No+Image'
                        }}
                      />
                      {product.images.length > 1 && (
                        <div className="absolute bottom-0 right-0 bg-black bg-opacity-50 text-white text-xs px-1 rounded-tl">
                          +{product.images.length - 1}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                      <span className="text-xs text-gray-400">No Image</span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 text-base mb-1">{product.name}</div>
                  {product.description && (
                    <div className="text-sm text-gray-500 line-clamp-2 mb-2">
                      {product.description}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      {product.category || 'Uncategorized'}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      (product.stock || 0) > 0 
                        ? 'bg-green-100 text-green-800 border border-green-200' 
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      Stock: {product.stock || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900 text-lg">
                      ₹{product.price?.toFixed(2) || '0.00'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-900 font-medium text-sm px-2 py-1"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-red-600 hover:text-red-900 font-medium text-sm px-2 py-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {formatDate(product.createdAt || product.created_at)}
                  </div>
                </div>
              </div>
            </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Thumbnail
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Created Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedProducts.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                      {/* Thumbnail */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        {product.images && product.images.length > 0 ? (
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/64x64?text=No+Image'
                              }}
                            />
                            {product.images.length > 1 && (
                              <div className="absolute bottom-0 right-0 bg-black bg-opacity-50 text-white text-xs px-1 rounded-tl">
                                +{product.images.length - 1}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center">
                            <span className="text-xs text-gray-400">No Image</span>
                          </div>
                        )}
                      </td>
                      
                      {/* Name */}
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900">{product.name}</div>
                        {product.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs mt-1">
                            {product.description}
                          </div>
                        )}
                      </td>
                      
                      {/* Category */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                          {product.category || 'Uncategorized'}
                        </span>
                      </td>
                      
                      {/* Price */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="font-semibold text-gray-900">
                          ₹{product.price?.toFixed(2) || '0.00'}
                        </span>
                      </td>
                      
                      {/* Stock */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          (product.stock || 0) > 0 
                            ? 'bg-green-100 text-green-800 border border-green-200' 
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                          {product.stock || 0}
                        </span>
                      </td>
                      
                      {/* Created Date */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {formatDate(product.createdAt || product.created_at)}
                        </div>
                      </td>
                      
                      {/* Actions */}
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-blue-600 hover:text-blue-900 hover:underline font-medium"
                            title="Edit product"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product._id)}
                            className="text-red-600 hover:text-red-900 hover:underline font-medium"
                            title="Delete product"
                          >
                            Delete
                          </button>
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
                    <span className="font-medium">{Math.min(endIndex, products.length)}</span> of{' '}
                    <span className="font-medium">{products.length}</span> products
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
                      className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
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
                              className={`px-3 py-1 text-sm border rounded-lg ${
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
                      className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Pagination */}
          {totalPages > 1 && (
            <div className="md:hidden bg-white rounded-lg shadow-md p-4 mt-4">
              <div className="flex flex-col items-center gap-3">
                <p className="text-sm text-gray-600 text-center">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(endIndex, products.length)}</span> of{' '}
                  <span className="font-medium">{products.length}</span> products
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
        </>
      )}
    </div>
  )
}

