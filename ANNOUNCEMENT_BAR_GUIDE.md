# Announcement Bar Management Guide

## Overview

The announcement bar is a moving text strip at the top of your website to display important promotions, announcements, or special events. **You can now manage it entirely from the admin panel** - no code changes needed!

## ✅ Features

- 🎛️ **Enable/Disable**: Turn the bar on or off with a single click
- ✏️ **Edit Text**: Change the announcement message anytime
- 🎨 **Customize Colors**: Change background and text colors
- ⚡ **Adjust Speed**: Control how fast the text scrolls
- 👁️ **Live Preview**: See changes before saving
- 🚀 **Instant Updates**: Changes appear immediately on your website

## 🚀 How to Use

### Step 1: Access Announcement Bar Settings

1. **Login to Admin Panel**: Navigate to your admin panel
2. **Click "Announcement"** in the navigation menu
3. You'll see the announcement bar management page

### Step 2: Enable or Disable the Bar

At the top of the page, you'll see an **"Enable Announcement Bar"** toggle:

- ✅ **Checked**: The bar is visible on your website
- ☐ **Unchecked**: The bar is hidden (but settings are saved)

Click the checkbox to toggle it on or off.

### Step 3: Edit the Announcement Text

In the **"Announcement Text"** field:

1. Type your message (e.g., "🔥 Black Friday Sale 🔥")
2. Use emojis to make it eye-catching
3. Keep it short (3-7 words work best)

**Examples:**
- `✨ Free Shipping on Orders Over $50 ✨`
- `🎄 Holiday Special - 25% Off 🎄`
- `🎉 New Collection Now Available 🎉`
- `⭐ Limited Time Offer - Shop Now ⭐`
- `💝 Perfect Gifts for Your Loved Ones 💝`

### Step 4: Customize Colors

#### Background Color

- Click the color picker or enter a hex code
- Quick presets available: Black, Rose, Gold
- **Tip**: Choose a color that stands out but matches your brand

#### Text Color

- Click the color picker or enter a hex code
- Quick presets available: White, Black, Yellow
- **Important**: Ensure good contrast with background color for readability

### Step 5: Adjust Animation Speed

Use the slider to control how fast the text scrolls:

- **Fast (5s)**: Energetic, grabs attention quickly
- **Medium (20s)**: Balanced, comfortable reading speed
- **Slow (60s)**: Gentle, more relaxed pace

### Step 6: Preview Your Changes

Look at the **Preview** section at the top to see how your announcement bar will look. The preview updates in real-time as you make changes.

### Step 7: Save Changes

Click **"Save Changes"** to apply your settings. The announcement bar on your website will update immediately!

## 🎨 Color Combination Suggestions

### For Sales & Promotions
- **Background**: Black (`#000000`) or Red (`#dc2626`)
- **Text**: White (`#ffffff`) or Yellow (`#fbbf24`)

### For Holiday Themes
- **Background**: Green (`#2e7d32`) or Red (`#d32f2f`)
- **Text**: White (`#ffffff`)

### For New Arrivals
- **Background**: Warm Gold (`#b8a78f`)
- **Text**: Black (`#000000`)

### For Elegant Look
- **Background**: Black (`#000000`)
- **Text**: Gold (`#fbbf24`)

### For Urgent Messages
- **Background**: Dusty Rose (`#c97676`) or Orange (`#ff6f00`)
- **Text**: White (`#ffffff`)

## 💡 Best Practices

### Text Guidelines

1. **Length**: 3-7 words for optimal readability
2. **Emojis**: Use 1-2 relevant emojis to grab attention
3. **Action Words**: Include verbs like "Shop", "Save", "Get", "Discover"
4. **Urgency**: Create FOMO with phrases like "Limited Time", "Today Only", "While Supplies Last"
5. **Clarity**: Be specific about the offer or announcement

### Design Guidelines

1. **Contrast**: Ensure text is easily readable against background
2. **Brand Alignment**: Use colors that match your brand identity
3. **Mobile Testing**: Preview on mobile devices
4. **Avoid Clutter**: Keep the message simple and focused

### Management Tips

1. **Update Regularly**: Change messages with seasons, promotions, or events
2. **Test Before Launch**: Use the preview to check appearance
3. **Monitor Performance**: See if certain messages drive more traffic
4. **Turn Off When Not Needed**: Disable during non-promotional periods
5. **Keep It Fresh**: Don't let the same message stay for too long

## 🔧 Advanced Tips

### Creating Urgency

```
⏰ Flash Sale Ends in 2 Hours ⏰
🔥 Last Chance - 50% Off Today Only 🔥
⚡ Limited Stock - Order Now ⚡
```

### Highlighting Benefits

```
🚚 Free Shipping on All Orders 🚚
✨ Handcrafted with Love - Shop Now ✨
🎁 Perfect Gifts - Wrapped Free 🎁
```

### Announcing New Products

```
🆕 New Collection Just Dropped 🆕
✨ Fresh Scents Available Now ✨
🌟 Introducing Our Latest Candles 🌟
```

### Seasonal Messages

```
🎄 Holiday Sale - 30% Off Sitewide 🎄
❄️ Winter Warmth - Cozy Candles Inside ❄️
🌸 Spring Collection Now Available 🌸
☀️ Summer Scents - Light Up Your Days ☀️
```

## 🆘 Troubleshooting

### Bar Not Showing on Website

**Check:**
1. Is the "Enable Announcement Bar" checkbox checked?
2. Did you click "Save Changes"?
3. Try hard refreshing the page (Ctrl+F5 / Cmd+Shift+R)

### Text is Hard to Read

**Solution:**
- Increase contrast between background and text colors
- Try white text on dark background or dark text on light background
- Use the preview to test readability

### Animation is Too Fast/Slow

**Solution:**
- Adjust the "Animation Speed" slider
- Fast: 5-10 seconds
- Medium: 15-25 seconds
- Slow: 30-60 seconds

### Changes Not Saving

**Solution:**
- Check your internet connection
- Ensure you're logged in to the admin panel
- Try logging out and back in
- Check browser console for errors

## 📋 Quick Reference

### Access Path
```
Admin Panel → Announcement (in navigation)
```

### API Endpoints
- **Get Settings**: `GET /api/announcement-bar` (public)
- **Update Settings**: `PUT /api/announcement-bar` (admin)
- **Reset to Default**: `POST /api/announcement-bar/reset` (admin)

### Default Settings
- **Text**: "🔥 Black Friday Sale 🔥"
- **Enabled**: Yes
- **Background**: Black (#000000)
- **Text Color**: White (#ffffff)
- **Speed**: 20 seconds

### Reset to Default
Click the **"Reset to Default"** button to restore original settings.

## 📱 Mobile Considerations

The announcement bar is fully responsive and works on all devices. However:

- Keep text shorter for mobile (3-5 words max)
- Test on actual mobile devices
- Ensure text size is readable (minimum 14px)
- Check that emojis render correctly

## 🎯 Examples for Your Candle Store

### Sales & Promotions
```
🔥 Buy 2 Get 1 Free - Limited Time 🔥
💰 30% Off All Candles Today 💰
⚡ Flash Sale - Extra 20% with Code SAVE20 ⚡
```

### New Products
```
🆕 New Seasonal Scents Available 🆕
✨ Discover Our Latest Collection ✨
🌟 Fresh Arrivals - Shop Now 🌟
```

### Value Propositions
```
🚚 Free Shipping on Orders $50+ 🚚
🕯️ Handcrafted with Premium Wax 🕯️
💝 Gift Wrapping Available 💝
```

### Seasonal
```
🎄 Perfect Holiday Gifts Inside 🎄
💕 Valentine's Day Special 💕
🎃 Fall Collection Now Available 🎃
```

## 📚 Files Reference

### Backend
- **Model**: `/apps/api/src/models/AnnouncementBar.js`
- **Controller**: `/apps/api/src/controllers/announcementBarController.js`
- **Routes**: `/apps/api/src/routes/announcementBar.js`

### Frontend
- **Component**: `/apps/web/components/AnnouncementBar.tsx`
- **CSS**: `/apps/web/app/globals.css` (animation styles)

### Admin Panel
- **Management Page**: `/apps/admin/src/pages/AnnouncementBar.tsx`

---

**Keep your customers informed and engaged with dynamic announcements! 📢✨**

**No code changes needed - manage everything from the admin panel!** 🎉
