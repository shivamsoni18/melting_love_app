import { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import { uploadImage } from '../utils/uploadImage'
import { getApiUrl } from '../utils/config'

export default function Carousel() {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingSlide, setEditingSlide] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')
  const [existingImageUrl, setExistingImageUrl] = useState('')
  const [uploadProgress, setUploadProgress] = useState({ uploading: false, message: '' })
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    buttonText: '',
    buttonLink: '',
    order: 0,
    isActive: true,
    image: ''
  })

  // Fetch carousel slides
  const fetchSlides = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${getApiUrl()}/carousel`, {
        headers: authService.getAuthHeaders()
      })
      setSlides(response.data)
    } catch (error) {
      console.error('Error fetching carousel slides:', error)
      alert('Failed to load carousel slides')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSlides()
  }, [])

  // Handle form input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Handle image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedImage(file)
      setImagePreviewUrl(URL.createObjectURL(file))
    }
  }

  // Remove selected image
  const removeImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl)
    }
    setSelectedImage(null)
    setImagePreviewUrl('')
  }

  // Remove existing image
  const removeExistingImage = () => {
    setExistingImageUrl('')
    setFormData(prev => ({ ...prev, image: '' }))
  }

  // Upload image to Cloudinary
  const uploadImageToCloudinary = async (file) => {
    setUploadProgress({ uploading: true, message: 'Uploading image...' })
    
    try {
      const url = await uploadImage(file)
      setUploadProgress({ uploading: false, message: 'Upload complete!' })
      return url
    } catch (error) {
      setUploadProgress({ uploading: false, message: '' })
      throw error
    }
  }

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title || !formData.description) {
      alert('Please fill in title and description')
      return
    }

    try {
      let imageUrl = existingImageUrl || ''
      
      // If a new image is selected, upload it
      if (selectedImage) {
        try {
          imageUrl = await uploadImageToCloudinary(selectedImage)
        } catch (uploadError) {
          alert(`❌ Image upload failed: ${uploadError.message}\n\nPlease check your Cloudinary configuration or try again.`)
          return
        }
      }
      
      // Fallback to URL input if no image uploaded
      if (!imageUrl && formData.image) {
        imageUrl = formData.image.trim()
      }

      if (!imageUrl) {
        alert('Please upload an image or provide an image URL')
        return
      }

      const slideData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        image: imageUrl,
        buttonText: formData.buttonText.trim(),
        buttonLink: formData.buttonLink.trim(),
        order: parseInt(formData.order) || 0,
        isActive: formData.isActive
      }

      const headers = authService.getAuthHeaders()
      
      if (editingSlide) {
        const response = await axios.put(`${getApiUrl()}/carousel/${editingSlide._id}`, slideData, { headers })
        alert(`✅ Slide "${response.data.title}" updated successfully!`)
      } else {
        const response = await axios.post(`${getApiUrl()}/carousel`, slideData, { headers })
        alert(`✅ Slide "${response.data.title}" created successfully!`)
      }

      // Clean up
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl)
      }
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        buttonText: '',
        buttonLink: '',
        order: 0,
        isActive: true,
        image: ''
      })
      setSelectedImage(null)
      setImagePreviewUrl('')
      setExistingImageUrl('')
      setEditingSlide(null)
      setShowForm(false)
      fetchSlides()
    } catch (error) {
      console.error('Error saving slide:', error)
      alert(`Failed to save slide: ${error.response?.data?.error || error.message}`)
    }
  }

  // Edit slide
  const handleEdit = (slide) => {
    setEditingSlide(slide)
    setFormData({
      title: slide.title,
      description: slide.description,
      buttonText: slide.buttonText || '',
      buttonLink: slide.buttonLink || '',
      order: slide.order || 0,
      isActive: slide.isActive !== undefined ? slide.isActive : true,
      image: slide.image
    })
    setExistingImageUrl(slide.image)
    setShowForm(true)
  }

  // Delete slide
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this carousel slide?')) {
      return
    }

    try {
      const headers = authService.getAuthHeaders()
      await axios.delete(`${getApiUrl()}/carousel/${id}`, { headers })
      alert('✅ Carousel slide deleted successfully!')
      fetchSlides()
    } catch (error) {
      console.error('Error deleting slide:', error)
      alert(`Failed to delete slide: ${error.response?.data?.error || error.message}`)
    }
  }

  // Cancel form
  const handleCancel = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl)
    }
    setFormData({
      title: '',
      description: '',
      buttonText: '',
      buttonLink: '',
      order: 0,
      isActive: true,
      image: ''
    })
    setSelectedImage(null)
    setImagePreviewUrl('')
    setExistingImageUrl('')
    setEditingSlide(null)
    setShowForm(false)
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Hero Carousel Management</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          >
            + Add New Slide
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingSlide ? 'Edit Carousel Slide' : 'Add New Carousel Slide'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g., Discover New Candle Arrivals"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g., Explore our latest collection of handcrafted candles"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Slide Image * (Recommended: 1200x450px or 16:9 ratio)
              </label>
              
              {/* Existing Image */}
              {existingImageUrl && !selectedImage && (
                <div className="mb-3 relative inline-block">
                  <img
                    src={existingImageUrl}
                    alt="Existing"
                    className="w-64 h-36 object-cover rounded-lg border-2 border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={removeExistingImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Image Preview */}
              {imagePreviewUrl && (
                <div className="mb-3 relative inline-block">
                  <img
                    src={imagePreviewUrl}
                    alt="Preview"
                    className="w-64 h-36 object-cover rounded-lg border-2 border-green-500"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Upload Button */}
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800"
                />
                {uploadProgress.uploading && (
                  <span className="text-sm text-blue-600">{uploadProgress.message}</span>
                )}
              </div>

              {/* URL Input as Alternative */}
              <div className="mt-2">
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
                  placeholder="Or paste image URL"
                />
              </div>
            </div>

            {/* Button Text */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Button Text (Optional)
              </label>
              <input
                type="text"
                name="buttonText"
                value={formData.buttonText}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g., Shop Now"
              />
            </div>

            {/* Button Link */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Button Link (Optional)
              </label>
              <input
                type="text"
                name="buttonLink"
                value={formData.buttonLink}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="e.g., /products or https://example.com"
              />
            </div>

            {/* Order */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Display Order (0 = first)
              </label>
              <input
                type="number"
                name="order"
                value={formData.order}
                onChange={handleChange}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isActive"
                id="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 text-black focus:ring-black border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                Active (visible on website)
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={uploadProgress.uploading}
                className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                {uploadProgress.uploading ? 'Uploading...' : editingSlide ? 'Update Slide' : 'Create Slide'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Slides List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">
            Carousel Slides ({slides.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading carousel slides...
          </div>
        ) : slides.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="mb-4">No carousel slides yet.</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition"
            >
              Create Your First Slide
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Preview
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title & Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Button
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {slides.map((slide) => (
                  <tr key={slide._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-32 h-18 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/128x72?text=No+Image'
                        }}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{slide.title}</div>
                      <div className="text-sm text-gray-500 line-clamp-2">{slide.description}</div>
                    </td>
                    <td className="px-6 py-4">
                      {slide.buttonText ? (
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{slide.buttonText}</div>
                          {slide.buttonLink && (
                            <div className="text-xs text-gray-500 truncate max-w-xs">{slide.buttonLink}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">No button</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{slide.order}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          slide.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {slide.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(slide)}
                        className="text-black hover:text-gray-700 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(slide._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

