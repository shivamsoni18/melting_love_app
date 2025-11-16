# Image Setup Instructions

## ⚠️ IMPORTANT: Add Your Images

The background image is **currently not visible** because the image file is missing. Follow these steps to add your images:

## Required Images

### For Web App (`apps/web/public/`)
1. **cellentric_logo.png** - The app logo (recommended size: 200x200px or larger, square format)
2. **cellentric_background.png** - The website background image (recommended size: 1920x1080px or larger)

### For Admin App (`apps/admin/public/`)
1. **cellentric_logo.png** - The app logo (same as web app)

## Steps to Add Images

1. **Copy `cellentric_logo.png` to:**
   ```bash
   /Users/promact/ecom_full/ecommerce_app_starter/apps/web/public/cellentric_logo.png
   /Users/promact/ecom_full/ecommerce_app_starter/apps/admin/public/cellentric_logo.png
   ```

2. **Copy `cellentric_background.png` to:**
   ```bash
   /Users/promact/ecom_full/ecommerce_app_starter/apps/web/public/cellentric_background.png
   ```

3. **After adding images, restart your Next.js dev server:**
   - Stop the server (Ctrl+C)
   - Run `npm run dev` again

## Current Status

- ✅ CSS is configured and ready
- ✅ Overlay opacity set to 40% (background will be visible)
- ❌ Image files need to be added to the public folders

## What Has Been Updated

✅ App name changed to "Cellentric Gadgets Hub" throughout:
   - Web app metadata and titles
   - Navbar component
   - Checkout page (Razorpay payment name)
   - Admin panel title and navbar

✅ Logo integration:
   - Added to web app Navbar
   - Added to admin panel Navbar
   - Set as favicon in both apps

✅ Background image:
   - Added to web app global CSS
   - Includes overlay for readability
   - Fixed attachment for better UX

## Notes

- The logo will automatically hide if the image file is not found (graceful fallback)
- The background includes a semi-transparent white overlay (85% opacity) to ensure content readability
- All white cards have 95% opacity to maintain visibility over the background

