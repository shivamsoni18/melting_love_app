# Cloudinary Setup Guide

## Step 1: Create a Cloudinary Account

1. Go to [https://cloudinary.com](https://cloudinary.com)
2. Sign up for a free account
3. Once logged in, go to your Dashboard

## Step 2: Get Your Cloud Name

1. In your Cloudinary Dashboard, you'll see your **Cloud Name** at the top
2. Copy this value (e.g., `dxyz123abc`)

## Step 3: Create an Upload Preset

1. Go to **Settings** → **Upload** tab
2. Scroll down to **Upload presets**
3. Click **Add upload preset**
4. Set the following:
   - **Preset name**: `ecommerce-unsigned` (or any name you prefer)
   - **Signing mode**: Select **Unsigned**
   - **Folder** (optional): `products/` (to organize uploads)
   - **Resource types**: Select **Image and Video** ⚠️ Important for video uploads!
   - **Allowed formats**: `jpg, png, webp, gif, mp4, webm, ogg`
   - Click **Save**

## Step 4: Configure Environment Variables

1. In `apps/admin/` directory, create a `.env` file (or copy from `.env.example`)
2. Add your Cloudinary credentials:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset_name_here
```

**Example:**
```env
VITE_CLOUDINARY_CLOUD_NAME=dqyib0i6m
VITE_CLOUDINARY_UPLOAD_PRESET=melting
```

**Note:** The admin app uploads through the backend API, so Cloudinary credentials are configured in `apps/api/.env` file. The admin app may not need these VITE_ variables if all uploads go through the backend.

## Step 5: Restart Your Dev Server

After updating `.env`, restart your Vite dev server:

```bash
cd apps/admin
npm run dev
```

## Testing

### Testing Image Upload
1. Go to the admin panel products page
2. Click "Add Product"
3. Select images from your device
4. You should see upload progress when you submit the form
5. Images will be uploaded to Cloudinary and URLs will be saved with your product

### Testing Video Upload
1. Go to the admin panel products page
2. Click "Add Product" or edit an existing product
3. Scroll to "Product Videos" section
4. Select a video file (max 15 seconds, MP4/WebM/OGG format)
5. Video will be validated and preview will appear
6. Click "Save Product" or "Update Product"
7. Video will be uploaded to Cloudinary with progress indicator
8. Video URLs will be saved with your product

## Troubleshooting

### General Issues
- **"Cloudinary configuration is missing"**: Make sure your `.env` file exists and has the correct variable names (must start with `VITE_`)
  - Required: `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET`
- **Upload fails**: Check that your upload preset is set to "Unsigned" mode
- **Images/Videos not showing**: Verify the URLs are being returned correctly from Cloudinary

### Video-Specific Issues
- **"Video upload failed"**: Ensure your upload preset allows **both Image and Video** resource types
- **"Video duration must be 15 seconds or less"**: Your video is too long. Trim it to 15 seconds or less
- **"Invalid video format"**: Only MP4, WebM, and OGG formats are supported
- **"Video file is too large"**: Videos must be 50MB or less

### How to Fix Upload Preset for Videos
1. Go to Cloudinary Dashboard → Settings → Upload → Upload Presets
2. Find your preset (e.g., `ecommerce-unsigned`)
3. Click **Edit**
4. Under **Upload control** → **Resource type**, ensure **Video** is enabled
5. Under **Allowed formats**, add: `mp4, webm, ogg`
6. Click **Save**
7. Restart your dev server

