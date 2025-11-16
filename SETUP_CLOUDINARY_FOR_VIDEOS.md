# 🎬 Quick Setup Guide for Video Uploads

## Problem Fixed ✅

The "Cloudinary configuration missing" error has been fixed! The code now uses the correct environment variable names.

## Setup Steps (5 minutes)

### Step 1: Check Your `.env` File

Navigate to `/Users/promact/candles_app/apps/admin/` and check if you have a `.env` file.

**If `.env` file exists**, it should have these two lines:
```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset_name_here
```

**If `.env` file does NOT exist**, create it now:
```bash
cd /Users/promact/candles_app/apps/admin
touch .env
```

Then add the two lines above with your actual values.

---

### Step 2: Get Your Cloudinary Credentials

#### 2a. Get Cloud Name
1. Go to [Cloudinary Dashboard](https://cloudinary.com/console)
2. Login to your account
3. Copy the **Cloud Name** (shown at the top of dashboard)
   - Example: `dxyz123abc`

#### 2b. Check/Create Upload Preset
1. In Cloudinary Dashboard, go to: **Settings** → **Upload** tab
2. Scroll to **Upload presets** section
3. Look for your existing preset (e.g., `ecommerce-unsigned`)
4. Click **Edit** on your preset

**Important - Enable Videos:**
- Under **Upload control**, find **Resource type**
- ✅ Make sure **Video** is checked (not just Image)
- Under **Allowed formats**, add: `mp4, webm, ogg`
- Click **Save**

---

### Step 3: Update Your `.env` File

Edit `/Users/promact/candles_app/apps/admin/.env`:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_actual_preset_name
```

**Example:**
```env
VITE_CLOUDINARY_CLOUD_NAME=dxyz123abc
VITE_CLOUDINARY_UPLOAD_PRESET=ecommerce-unsigned
```

---

### Step 4: Restart Your Dev Server

**Stop the admin panel** (press Ctrl+C in the terminal where it's running)

**Start it again:**
```bash
cd /Users/promact/candles_app/apps/admin
npm run dev
```

---

### Step 5: Test Video Upload

1. Open admin panel: `http://localhost:5173/products`
2. Edit a product or create new one
3. Scroll to **Product Videos** section
4. Select your `15 Seconds.mp4` file
5. You should see the preview
6. Click **Update Product**
7. ✅ Video should upload successfully!

---

## ✅ What Was Fixed

- ❌ **Before**: Looking for `VITE_CLOUDINARY_URL` (which didn't exist)
- ✅ **Now**: Looking for `VITE_CLOUDINARY_CLOUD_NAME` (which matches your existing setup)

---

## 🆘 Still Having Issues?

### Error: "Cloudinary configuration missing"
**Solution**: Double-check your `.env` file:
- File location: `/Users/promact/candles_app/apps/admin/.env`
- Must have BOTH variables
- Variable names must start with `VITE_`
- No quotes needed around values
- Restart dev server after changes

### Error: "Upload failed"
**Solution**: Check Cloudinary upload preset:
1. Go to Cloudinary → Settings → Upload → Upload Presets
2. Edit your preset
3. Ensure "Unsigned" signing mode
4. Ensure **Video** resource type is enabled
5. Save and try again

### Video Uploads But Images Don't Work
**Don't worry!** Images use a different upload method (through backend API). This video upload goes directly to Cloudinary from the browser, which is why it needs these environment variables.

---

## 📝 Summary

1. ✅ Code is updated and pushed to GitHub
2. ⚙️ You need to configure `.env` file (one-time setup)
3. 🎬 Enable video in Cloudinary preset (one-time setup)
4. 🔄 Restart dev server
5. 🚀 Upload videos!

**That's it!** Once configured, video uploads will work for all future products.

