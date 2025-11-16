# Hero Carousel Management Guide

## Overview

The Hero Carousel feature allows you to create and manage promotional slides that appear at the top of your homepage. You can upload images, add text, buttons, and control which slides are displayed.

## Features

- ✅ **Image Upload**: Upload carousel images directly from the admin panel via Cloudinary
- ✅ **Dynamic Content**: Manage title, description, button text, and button link for each slide
- ✅ **Slide Ordering**: Control the display order of slides
- ✅ **Active/Inactive Status**: Enable or disable slides without deleting them
- ✅ **Real-time Updates**: Changes in admin panel reflect immediately on the website
- ✅ **Responsive Design**: Carousel adapts to all screen sizes
- ✅ **Auto-play**: Slides automatically transition every 5 seconds
- ✅ **Manual Navigation**: Users can navigate using arrows or indicator dots

## Accessing Carousel Management

1. **Login to Admin Panel**: Navigate to your admin panel at `https://your-admin-url.com/login`
2. **Go to Carousel**: Click on **"Carousel"** in the navigation menu
3. You'll see a list of all carousel slides (both active and inactive)

## Creating a New Slide

### Step 1: Click "Add New Slide"

Click the **"+ Add New Slide"** button at the top right of the page.

### Step 2: Fill in Slide Details

#### Required Fields:

1. **Title*** (Required)
   - Main heading text displayed on the slide
   - Example: `"New Collection"`, `"Summer Sale"`, `"Limited Edition"`
   - Recommended: Keep it short and impactful (3-5 words)

2. **Description*** (Required)
   - Subtitle or supporting text
   - Example: `"Discover our latest handcrafted candles"`
   - Recommended: 8-15 words for best readability

3. **Slide Image*** (Required)
   - **Recommended Size**: 1200x450 pixels (16:9 ratio)
   - **Formats**: JPG, PNG, WebP
   - **Max Size**: 10MB
   - **Options**:
     - **Upload from Computer**: Click "Choose File" and select an image
     - **Use Image URL**: Paste a direct image URL in the "Or paste image URL" field

#### Optional Fields:

4. **Button Text** (Optional)
   - Text displayed on the call-to-action button
   - Example: `"Shop Now"`, `"Learn More"`, `"View Deals"`
   - If left empty, no button will be shown

5. **Button Link** (Optional)
   - URL where the button should navigate to
   - Examples:
     - Internal link: `/products` or `/`
     - External link: `https://example.com`
   - Required if you set Button Text

6. **Display Order** (Default: 0)
   - Controls the order in which slides appear
   - Lower numbers appear first (0 = first slide)
   - Example: Set to 0, 1, 2 for three slides in that order

7. **Active Status** (Default: Checked)
   - ✅ **Checked**: Slide is visible on the website
   - ☐ **Unchecked**: Slide is hidden (but not deleted)

### Step 3: Save the Slide

Click **"Create Slide"** to save your new carousel slide. You'll see a success message, and the slide will appear in the carousel list.

## Editing an Existing Slide

1. Find the slide you want to edit in the carousel list
2. Click the **"Edit"** button next to the slide
3. Modify any fields you want to change
4. Click **"Update Slide"** to save your changes

## Deleting a Slide

1. Find the slide you want to delete in the carousel list
2. Click the **"Delete"** button next to the slide
3. Confirm the deletion in the popup dialog
4. The slide will be permanently removed

> **Tip**: Instead of deleting, consider unchecking "Active" to hide a slide temporarily. This way, you can reactivate it later without recreating it.

## Best Practices

### Image Guidelines

1. **Dimensions**: Use 1200x450 pixels (or maintain a 16:9 aspect ratio)
2. **File Size**: Keep images under 2MB for faster loading
3. **Format**: Use JPG for photos, PNG for graphics with transparency
4. **Content Placement**: Place important text and subjects in the center-left area (the right side may be covered by text overlay on smaller screens)
5. **Brightness**: Use high-quality, well-lit images. The carousel adds a 30% dark overlay for text readability

### Text Guidelines

1. **Title**: 
   - Maximum 5-7 words
   - Use title case
   - Make it attention-grabbing

2. **Description**: 
   - Maximum 10-15 words
   - Use sentence case
   - Explain the benefit or call-to-action

3. **Button Text**:
   - Keep it action-oriented: "Shop Now", "Learn More", "Get Started"
   - Maximum 2-3 words

### Slide Management

1. **Optimal Number**: Use 3-5 slides for best user experience
2. **Too Many Slides**: More than 7 slides can overwhelm users
3. **Update Regularly**: Refresh slides with seasonal promotions or new products
4. **Test on Mobile**: Always preview your slides on mobile devices

### Ordering Tips

- Set your most important promotion to Order = 0 (appears first)
- Seasonal/time-sensitive content should have lower order numbers
- Less urgent content can have higher order numbers

## Troubleshooting

### Issue: Image doesn't appear after upload

**Solution**: 
- Check that your Cloudinary configuration is set up correctly (see `CLOUDINARY_SETUP.md`)
- Ensure the image file is a valid format (JPG, PNG, WebP)
- Try using a smaller file size (under 5MB)

### Issue: Slide appears on admin but not on website

**Solution**:
- Verify the slide's "Active" checkbox is checked
- Hard refresh the website (Ctrl+F5 / Cmd+Shift+R)
- Check browser console for errors

### Issue: Text is hard to read on the slide

**Solution**:
- Use images with darker areas where text appears
- The carousel automatically adds a dark overlay, but very bright images may still be difficult to read
- Consider adjusting the image brightness/contrast before uploading

### Issue: Button link doesn't work

**Solution**:
- For internal links, use format: `/products` or `/about`
- For external links, use full URL: `https://example.com`
- Ensure the URL is valid and doesn't have typos

## API Endpoints (for developers)

### Public Endpoint (No authentication required)
```
GET /api/carousel/active
```
Returns all active carousel slides ordered by their `order` field.

### Admin Endpoints (Require authentication)
```
GET    /api/carousel              # Get all slides (including inactive)
GET    /api/carousel/:id          # Get a specific slide
POST   /api/carousel              # Create a new slide
PUT    /api/carousel/:id          # Update a slide
DELETE /api/carousel/:id          # Delete a slide
```

## Database Schema

Each carousel slide is stored with the following fields:

```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String (required),
  image: String (required),
  buttonText: String (optional),
  buttonLink: String (optional),
  order: Number (default: 0),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

## Technical Details

### Frontend Component
- Location: `/apps/web/components/HeroCarousel.tsx`
- Fetches active slides from `/api/carousel/active`
- Auto-plays every 5 seconds
- Pauses on hover
- Responsive design with Tailwind CSS

### Backend
- Model: `/apps/api/src/models/Carousel.js`
- Controller: `/apps/api/src/controllers/carouselController.js`
- Routes: `/apps/api/src/routes/carousel.js`

### Admin Panel
- Location: `/apps/admin/src/pages/Carousel.tsx`
- Uses Cloudinary for image uploads
- Form validation and error handling
- Image preview before upload

## Need Help?

If you encounter any issues or need assistance:

1. Check the console logs (F12 in browser) for error messages
2. Verify Cloudinary configuration in `CLOUDINARY_SETUP.md`
3. Ensure your admin token is valid (try logging out and back in)
4. Review this guide for best practices

---

**Happy Carousel Management! 🎠✨**

