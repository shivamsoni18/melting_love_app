import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { authMiddleware } from '../middleware/auth.js';
import { optimizeImageBuffer } from '../utils/optimizeImage.js';

const router = express.Router();

// Function to configure Cloudinary (called on each request to ensure env vars are loaded)
const configureCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    console.error('❌ Cloudinary configuration missing:', {
      cloudName: cloudName ? '✓' : '✗',
      apiKey: apiKey ? '✓' : '✗',
      apiSecret: apiSecret ? '✓' : '✗',
    });
    throw new Error('Cloudinary configuration incomplete');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });

  return true;
};

// Configure multer for memory storage
const storage = multer.memoryStorage();

// Multer config for images
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Multer config for videos (larger file size, video mimetypes)
const uploadVideo = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit for videos
  },
  fileFilter: (req, file, cb) => {
    // Accept video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  },
});

// Upload single image
router.post('/single', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    // Configure Cloudinary on each request
    configureCloudinary();

    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Optimize image buffer before uploading
    const optimizedBuffer = await optimizeImageBuffer(req.file.buffer);

    // Upload to Cloudinary using stream
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'melting_love_products',
          resource_type: 'image',
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );

      uploadStream.end(optimizedBuffer);
    });

    res.json({
      url: uploadResult.secure_url,
      public_id: uploadResult.public_id,
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ error: 'Failed to upload image: ' + error.message });
  }
});

// Upload multiple images
router.post('/multiple', authMiddleware, upload.array('images', 10), async (req, res) => {
  try {
    // Configure Cloudinary on each request to ensure env vars are loaded
    try {
      configureCloudinary();
    } catch (configError) {
      console.error('Cloudinary config error:', configError);
      return res.status(500).json({ 
        error: 'Cloudinary configuration missing. Please check server .env file.',
        details: {
          hasCloudName: !!process.env.CLOUDINARY_CLOUD_NAME,
          hasApiKey: !!process.env.CLOUDINARY_API_KEY,
          hasApiSecret: !!process.env.CLOUDINARY_API_SECRET,
          envKeys: Object.keys(process.env).filter(key => key.includes('CLOUDINARY')),
        }
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No image files provided' });
    }

    const uploadPromises = req.files.map(async (file) => {
      // Optimize image buffer before uploading
      const optimizedBuffer = await optimizeImageBuffer(file.buffer);

      // Upload to Cloudinary using stream
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'melting_love_products',
            resource_type: 'image',
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        uploadStream.end(optimizedBuffer);
      });

      return result.secure_url;
    });

    const urls = await Promise.all(uploadPromises);

    res.json({
      urls: urls,
      count: urls.length,
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload images: ' + error.message,
      details: error.message
    });
  }
});

// Upload multiple videos (signed upload with resource_type: 'video')
router.post('/videos', authMiddleware, uploadVideo.array('videos', 10), async (req, res) => {
  try {
    // Configure Cloudinary on each request to ensure env vars are loaded
    try {
      configureCloudinary();
    } catch (configError) {
      console.error('Cloudinary config error:', configError);
      return res.status(500).json({ 
        error: 'Cloudinary configuration missing. Please check server .env file.',
        details: {
          hasCloudName: !!process.env.CLOUDINARY_CLOUD_NAME,
          hasApiKey: !!process.env.CLOUDINARY_API_KEY,
          hasApiSecret: !!process.env.CLOUDINARY_API_SECRET,
          envKeys: Object.keys(process.env).filter(key => key.includes('CLOUDINARY')),
        }
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No video files provided' });
    }

    const uploadPromises = req.files.map(async (file) => {
      // Upload to Cloudinary using stream with resource_type: 'video'
      // Using 'auto' to let Cloudinary detect, but explicitly setting 'video' is safer
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'melting_love_products',
            resource_type: 'video', // ✅ Explicitly set resource_type for signed uploads
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        uploadStream.end(file.buffer);
      });

      return result.secure_url;
    });

    const urls = await Promise.all(uploadPromises);

    res.json({
      urls: urls,
      count: urls.length,
    });
  } catch (error) {
    console.error('Cloudinary video upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload videos: ' + error.message,
      details: error.message
    });
  }
});

export default router;

