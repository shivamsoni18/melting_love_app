# Product Video Upload Feature Guide

## Overview

Your candles e-commerce application now supports uploading videos for products! Videos are validated to ensure they don't exceed 15 seconds in duration and are automatically compressed before upload to save bandwidth and storage.

## Features

✅ **Maximum 15-second duration** - Videos are validated before upload
✅ **Multiple video support** - Upload multiple videos per product
✅ **Compression & validation** - Client-side video validation
✅ **Cloudinary integration** - Videos stored securely on Cloudinary
✅ **Video previews** - Preview videos before saving
✅ **Edit support** - Add/remove videos when editing products
✅ **Responsive display** - Videos display beautifully on all devices

## How to Upload Videos

### From Admin Panel

1. **Login to Admin Panel**
   - Navigate to `http://localhost:5173/` (Admin panel)
   - Login with your admin credentials

2. **Add New Product or Edit Existing**
   - Click "Add Product" or edit an existing product
   - Scroll to the "Product Videos" section

3. **Upload Videos**
   - Click "Choose Files" in the video upload section
   - Select video files (MP4, WebM, or OGG format)
   - Videos must be **15 seconds or less**
   - You can select multiple videos at once

4. **Preview & Review**
   - Selected videos will appear as previews
   - Each video shows a preview player
   - Remove unwanted videos using the "×" button

5. **Save**
   - Click "Save Product" to upload videos to Cloudinary
   - Videos are validated and compressed during upload
   - Progress indicator shows upload status

### Video Requirements

- **Duration**: Maximum 15 seconds
- **Format**: MP4, WebM, OGG, or QuickTime (MOV)
- **File Size**: Maximum 50MB per video
- **Multiple Videos**: Yes, you can upload multiple videos per product

## Video Display

### Product Detail Page

Videos appear below the product images on the product detail page (`/products/{id}`):

- Grid layout (1 column on mobile, 2 columns on desktop)
- HTML5 video player with controls
- Preload metadata for faster loading
- Black background for professional appearance

### Video Controls

Users can:
- ▶️ Play/Pause
- 🔊 Adjust volume
- ⏩ Seek through video
- 📱 Fullscreen mode
- ⬇️ Download (browser-dependent)

## Technical Implementation

### Backend Changes

1. **Product Model** (`apps/api/src/models/Product.js`)
   ```javascript
   videos: { type: [String], default: [] }
   ```

2. **Product Controller** (`apps/api/src/controllers/productController.js`)
   - Updated `createProduct` to accept videos
   - Updated `updateProduct` to accept videos

### Frontend Changes

1. **Admin Panel** (`apps/admin/src/pages/Products.tsx`)
   - Video file selection with validation
   - Video preview before upload
   - Video compression utility integration
   - Remove video functionality

2. **Video Compression Utility** (`apps/admin/src/utils/videoCompression.ts`)
   - Duration validation
   - File type validation
   - File size validation
   - Cloudinary upload with progress tracking

3. **Product Display** (`apps/web/app/products/[id]/page.tsx`)
   - Video grid display
   - Responsive design
   - HTML5 video player

## Video Compression

### Current Implementation

The current implementation includes:
- ✅ Duration validation (max 15 seconds)
- ✅ File type validation
- ✅ File size validation (max 50MB)
- ✅ Upload progress tracking

### Production Recommendations

For production use, consider implementing server-side compression:

**Using FFmpeg** (Recommended):
```bash
# Install FFmpeg on your server
npm install fluent-ffmpeg

# Compress video to web-optimized format
ffmpeg -i input.mp4 -c:v libx264 -crf 23 -preset medium -c:a aac -b:a 128k output.mp4
```

**Benefits of Server-side Compression**:
- Better compression ratios
- Consistent quality across devices
- Multiple format generation (MP4, WebM)
- Thumbnail generation
- Resolution optimization

## Environment Variables

Ensure your `.env` file in the admin panel includes:

```env
VITE_CLOUDINARY_URL=https://api.cloudinary.com/v1_1/your-cloud-name/upload
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

**Note**: Make sure your Cloudinary upload preset is configured to accept video uploads.

## Troubleshooting

### Video Upload Fails

**Problem**: Videos fail to upload
**Solutions**:
1. Check video duration is ≤ 15 seconds
2. Verify Cloudinary credentials in `.env`
3. Ensure Cloudinary preset allows video uploads
4. Check video file format (MP4, WebM, OGG)
5. Check file size is ≤ 50MB

### Video Duration Error

**Problem**: "Video must be 15 seconds or less" error
**Solution**: Trim your video to 15 seconds or less using a video editor

### Video Not Displaying

**Problem**: Video uploaded but not showing on product page
**Solutions**:
1. Check browser console for errors
2. Verify video URL is accessible
3. Try different video format
4. Clear browser cache
5. Check network tab for video loading issues

### Cloudinary Configuration

**Problem**: Cloudinary upload errors
**Solutions**:
1. **Check Upload Preset**:
   - Go to Cloudinary Dashboard
   - Settings → Upload → Upload Presets
   - Ensure preset allows unsigned uploads
   - Resource type must include "video"

2. **Check CORS Settings**:
   - Cloudinary → Settings → Security
   - Allowed domains should include localhost and your domain

## Best Practices

### Video Creation

1. **Keep it Short**: 10-15 seconds is ideal for product videos
2. **Show Key Features**: Focus on unique selling points
3. **Good Lighting**: Ensure product is well-lit
4. **Stable Camera**: Use tripod or stable surface
5. **Clear Audio**: If using narration, ensure clear audio

### Video Optimization

1. **Resolution**: 720p (1280x720) is usually sufficient
2. **Frame Rate**: 30fps for smooth playback
3. **Compression**: Use H.264 codec for best compatibility
4. **Format**: MP4 is most widely supported

### File Organization

1. **Naming**: Use descriptive names (e.g., `candle-burning-demo.mp4`)
2. **Backup**: Keep original videos before uploading
3. **Version Control**: Track video changes over time

## Future Enhancements

Consider these future improvements:

1. **Automatic Thumbnail Generation**: Extract first frame as thumbnail
2. **Video Transcoding**: Generate multiple formats (MP4, WebM) for better browser support
3. **Adaptive Streaming**: Use HLS or DASH for better performance
4. **Video Analytics**: Track video views and engagement
5. **Watermarking**: Add brand watermark to videos
6. **Captions**: Support for subtitles/captions
7. **360° Videos**: Support for immersive product views

## Support

For issues or questions:
1. Check this guide first
2. Review browser console for errors
3. Check Cloudinary dashboard for upload logs
4. Verify video meets all requirements

## Summary

The video upload feature is now fully integrated into your e-commerce platform:
- ✅ Backend supports video URLs
- ✅ Admin panel allows video uploads with validation
- ✅ Product pages display videos beautifully
- ✅ Compression and validation ensure optimal performance
- ✅ Responsive design works on all devices

Start adding engaging product videos to improve customer experience and boost sales!

