/**
 * Upload images to Cloudinary via backend API (for signed uploads)
 * @param {File[]} files - Array of image files to upload
 * @returns {Promise<string[]>} - Array of image URLs
 */
import { getApiUrl } from './config'

export const uploadImages = async (files) => {
  const API_BASE = getApiUrl().replace('/api', '') // Get base URL without /api
  const token = localStorage.getItem('admin_token')

  if (!token) {
    throw new Error('Authentication required. Please login again.')
  }

  const formData = new FormData()
  Array.from(files).forEach((file) => {
    formData.append('images', file)
  })

  try {
    const response = await fetch(`${API_BASE}/api/upload/multiple`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Upload failed')
    }

    const data = await response.json()
    return data.urls // Return the array of URLs
  } catch (error) {
    console.error('Error uploading images:', error)
    throw new Error(`Failed to upload images: ${error.message}`)
  }
}

/**
 * Upload a single image to Cloudinary
 * @param {File} file - Image file to upload
 * @returns {Promise<string>} - Image URL
 */
export const uploadImage = async (file) => {
  const urls = await uploadImages([file])
  return urls[0]
}

