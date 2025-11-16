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
   - **Allowed formats**: `jpg, png, webp, gif`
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
VITE_CLOUDINARY_CLOUD_NAME=dxyz123abc
VITE_CLOUDINARY_UPLOAD_PRESET=ecommerce-unsigned
```

## Step 5: Restart Your Dev Server

After updating `.env`, restart your Vite dev server:

```bash
cd apps/admin
npm run dev
```

## Testing

1. Go to the admin panel products page
2. Click "Add Product"
3. Select images from your device
4. You should see upload progress when you submit the form
5. Images will be uploaded to Cloudinary and URLs will be saved with your product

## Troubleshooting

- **"Cloudinary configuration is missing"**: Make sure your `.env` file exists and has the correct variable names (must start with `VITE_`)
- **Upload fails**: Check that your upload preset is set to "Unsigned" mode
- **Images not showing**: Verify the URLs are being returned correctly from Cloudinary

