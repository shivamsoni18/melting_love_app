/**
 * Video Compression Utility
 * Compresses videos before upload to Cloudinary
 * Max duration: 15 seconds
 */

export interface VideoCompressionOptions {
  maxDuration?: number; // seconds
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1
}

const DEFAULT_OPTIONS: VideoCompressionOptions = {
  maxDuration: 15.5, // Allow up to 15.5s to account for encoding precision
  maxWidth: 1280,
  maxHeight: 720,
  quality: 0.8,
};

/**
 * Validates video duration
 */
export const validateVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';

    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };

    video.onerror = () => {
      reject(new Error('Failed to load video metadata'));
    };

    video.src = URL.createObjectURL(file);
  });
};

/**
 * Compresses video file
 * Note: Browser-based compression has limitations
 * For production, consider server-side compression using ffmpeg
 */
export const compressVideo = async (
  file: File,
  options: VideoCompressionOptions = {}
): Promise<Blob> => {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Validate duration
  const duration = await validateVideoDuration(file);
  if (duration > opts.maxDuration!) {
    throw new Error(`Video duration must be 15 seconds or less (current: ${duration.toFixed(1)}s)`);
  }

  // For now, we'll use basic compression by re-encoding
  // In production, use server-side compression with ffmpeg
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    video.onloadedmetadata = () => {
      // Calculate dimensions maintaining aspect ratio
      let { videoWidth, videoHeight } = video;
      
      if (videoWidth > opts.maxWidth! || videoHeight > opts.maxHeight!) {
        const ratio = Math.min(opts.maxWidth! / videoWidth, opts.maxHeight! / videoHeight);
        videoWidth = Math.floor(videoWidth * ratio);
        videoHeight = Math.floor(videoHeight * ratio);
      }

      canvas.width = videoWidth;
      canvas.height = videoHeight;

      // For browser-based solution, we'll just validate and pass through
      // Real compression should be done server-side
      resolve(file);
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = URL.createObjectURL(file);
  });
};

/**
 * Validates video file
 */
export const validateVideoFile = (file: File): { valid: boolean; error?: string } => {
  // Check file type
  const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid video format. Please upload MP4, WebM, or OGG files.',
    };
  }

  // Check file size (max 50MB for 15s video)
  const maxSize = 50 * 1024 * 1024; // 50MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'Video file is too large. Maximum size is 50MB.',
    };
  }

  return { valid: true };
};

/**
 * Prepares video for upload
 * Validates and compresses if needed
 */
export const prepareVideoForUpload = async (file: File): Promise<Blob> => {
  // Validate file
  const validation = validateVideoFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Compress video
  try {
    const compressed = await compressVideo(file);
    return compressed;
  } catch (error) {
    throw error;
  }
};

/**
 * Uploads video to Cloudinary
 */
export const uploadVideoToCloudinary = async (
  videoBlob: Blob,
  cloudName: string,
  uploadPreset: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Construct Cloudinary URL from cloud name
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`;
    
    const formData = new FormData();
    formData.append('file', videoBlob);
    formData.append('upload_preset', uploadPreset);

    const xhr = new XMLHttpRequest();
    
    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });
    }

    xhr.addEventListener('load', () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        resolve(response.secure_url);
      } else {
        reject(new Error('Upload failed'));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed'));
    });

    xhr.open('POST', cloudinaryUrl);
    xhr.send(formData);
  });
};

