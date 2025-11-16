# Hero Carousel Setup Guide

## 🎉 Carousel Management System - Complete!

The hero carousel feature is now fully integrated with an admin panel for easy management. You can now upload and manage carousel slides directly from the admin dashboard without editing code!

## ✅ What's Been Implemented

### Backend API
- ✅ **Carousel Model**: Database schema for storing slides (`apps/api/src/models/Carousel.js`)
- ✅ **Carousel Controller**: CRUD operations for slides (`apps/api/src/controllers/carouselController.js`)
- ✅ **Carousel Routes**: API endpoints registered at `/api/carousel`
- ✅ **Public Endpoint**: `/api/carousel/active` for fetching active slides (no auth required)
- ✅ **Admin Endpoints**: Full CRUD with authentication

### Admin Panel
- ✅ **Carousel Management Page**: New "Carousel" section in admin navigation
- ✅ **Image Upload**: Direct upload to Cloudinary from the admin panel
- ✅ **Form Validation**: Ensures all required fields are filled
- ✅ **CRUD Operations**: Create, Read, Update, Delete slides
- ✅ **Active/Inactive Toggle**: Show or hide slides without deleting
- ✅ **Slide Ordering**: Control display order with numeric values

### Frontend Display
- ✅ **Dynamic Fetching**: Carousel fetches slides from API automatically
- ✅ **Auto-play**: Slides change every 5 seconds
- ✅ **Manual Navigation**: Arrow buttons and indicator dots
- ✅ **Responsive Design**: Works on all screen sizes
- ✅ **Loading State**: Shows loading indicator while fetching
- ✅ **Fallback Slide**: Default slide shown if API fails or no slides exist

## 🚀 How to Use

### For Admins: Managing Carousel Slides

1. **Login to Admin Panel**
   ```
   Navigate to: https://your-admin-url.com/login
   ```

2. **Go to Carousel Section**
   - Click "Carousel" in the navigation menu
   - You'll see a list of all carousel slides

3. **Create a New Slide**
   - Click "+ Add New Slide"
   - Fill in the required fields:
     - **Title**: Main heading (e.g., "Summer Sale")
     - **Description**: Supporting text (e.g., "Up to 30% off")
     - **Image**: Upload from computer or paste URL
     - **Button Text** (optional): Call-to-action (e.g., "Shop Now")
     - **Button Link** (optional): Where button leads (e.g., "/products")
     - **Order**: Display order (0 = first, 1 = second, etc.)
     - **Active**: Check to show on website
   - Click "Create Slide"

4. **Edit or Delete Slides**
   - Click "Edit" to modify an existing slide
   - Click "Delete" to remove a slide permanently
   - Toggle "Active" checkbox to show/hide without deleting

### For Users: Viewing the Carousel

The carousel automatically appears on the homepage at:
```
https://your-website-url.com/
```

Users can:
- Watch slides auto-play every 5 seconds
- Click arrow buttons to navigate manually
- Click indicator dots to jump to specific slides
- Click call-to-action buttons to navigate to promotions

## 📸 Image Guidelines

When uploading carousel images:

- **Recommended Size**: 1200x450 pixels (16:9 aspect ratio)
- **Maximum File Size**: 10MB
- **Supported Formats**: JPG, PNG, WebP, GIF
- **Content Placement**: Keep important content in the center-left area
- **Optimization**: Use compressed images for faster loading

## 🎨 Customization

### Change Auto-Play Interval

Edit `apps/web/components/HeroCarousel.tsx`:

```typescript
const interval = setInterval(() => {
  setCurrentSlide((prev) => (prev + 1) % slides.length);
}, 5000); // Change 5000 to desired milliseconds
```

### Adjust Carousel Height

Edit the className in `apps/web/components/HeroCarousel.tsx`:

```typescript
className="relative w-full h-64 sm:h-80 md:h-96 lg:h-[450px]"
// Modify h-64, sm:h-80, md:h-96, lg:h-[450px] values
```

### Change Colors

Button colors are defined in the component:
```typescript
style={{ backgroundColor: '#b8a78f' }} // Warm gold/beige
onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a69680'}
```

## 📁 Files Modified/Created

### Backend Files Created:
- `apps/api/src/models/Carousel.js` - Database model
- `apps/api/src/controllers/carouselController.js` - Business logic
- `apps/api/src/routes/carousel.js` - API routes

### Backend Files Modified:
- `apps/api/src/index.js` - Registered carousel routes

### Admin Panel Files Created:
- `apps/admin/src/pages/Carousel.tsx` - Carousel management page

### Admin Panel Files Modified:
- `apps/admin/src/App.jsx` - Added Carousel navigation link and route

### Frontend Files Modified:
- `apps/web/components/HeroCarousel.tsx` - Updated to fetch from API

### Documentation Created:
- `CAROUSEL_MANAGEMENT_GUIDE.md` - Comprehensive admin guide

## 🔧 API Endpoints

### Public (No Authentication)
```
GET /api/carousel/active
# Returns all active slides in display order
```

### Admin (Requires Authentication)
```
GET    /api/carousel          # Get all slides
GET    /api/carousel/:id      # Get specific slide
POST   /api/carousel          # Create new slide
PUT    /api/carousel/:id      # Update slide
DELETE /api/carousel/:id      # Delete slide
```

## 🧪 Testing Checklist

- [ ] Admin can login and access Carousel page
- [ ] Can create a new carousel slide with image upload
- [ ] Can edit an existing slide
- [ ] Can delete a slide
- [ ] Can toggle slide active/inactive status
- [ ] Can change slide display order
- [ ] Carousel appears on homepage
- [ ] Slides auto-play correctly
- [ ] Manual navigation (arrows/dots) works
- [ ] Carousel is responsive on mobile
- [ ] Images load properly
- [ ] Call-to-action buttons navigate correctly

## 📚 Additional Resources

- **Admin Guide**: See `CAROUSEL_MANAGEMENT_GUIDE.md` for detailed instructions
- **Cloudinary Setup**: See `apps/admin/CLOUDINARY_SETUP.md` for image upload configuration
- **Color Palette**: See `COLOR_PALETTE.md` for design guidelines
- **Theme Info**: See `THEME_UPDATE_SUMMARY.md` for overall theme details

## 🎯 Next Steps

1. **Login to Admin Panel** and navigate to Carousel
2. **Create Your First Slide**:
   - Upload a promotional image
   - Add title and description
   - Set it as Active
3. **Test on Homepage** to see it live
4. **Add More Slides** (recommended: 3-5 slides)
5. **Update Regularly** with seasonal promotions

## 🆘 Troubleshooting

### Issue: Can't upload images
**Solution**: Check Cloudinary configuration in `.env` file of the API app

### Issue: Slides not appearing on homepage
**Solution**: 
- Verify slides are marked as "Active" in admin panel
- Check browser console for API errors
- Ensure backend is running

### Issue: Changes not reflecting
**Solution**: Hard refresh the page (Ctrl+F5 / Cmd+Shift+R)

---

**Your carousel management system is ready! Start creating beautiful promotional slides! 🎠✨**

