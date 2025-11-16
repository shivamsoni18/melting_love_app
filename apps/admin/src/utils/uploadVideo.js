/**
 * Upload videos to Cloudinary via backend API (for signed uploads)
 * @param {File[]} files - Array of video files to upload
 * @returns {Promise<string[]>} - Array of video URLs
 */
import { getApiUrl } from './config'

export const uploadVideos = async (files) => {
  const API_BASE = getApiUrl().replace('/api', '') // Get base URL without /api
  const token = localStorage.getItem('admin_token')

  if (!token) {
    throw new Error('Authentication required. Please login again.')
  }

  const formData = new FormData()
  Array.from(files).forEach((file) => {
    formData.append('videos', file)
  })

  try {
    const response = await fetch(`${API_BASE}/api/upload/videos`, {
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
    console.error('Error uploading videos:', error)
    throw new Error(`Failed to upload videos: ${error.message}`)
  }
}

/**
 * Upload a single video to Cloudinary
 * @param {File} file - Video file to upload
 * @returns {Promise<string>} - Video URL
 */
export const uploadVideo = async (file) => {
  const urls = await uploadVideos([file])
  return urls[0]
}

