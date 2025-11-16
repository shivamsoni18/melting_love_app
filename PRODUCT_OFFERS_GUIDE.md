# Product Offers Management Guide

## Overview

The Product Offers system allows you to add special promotional text to individual products that displays as an eye-catching strip at the top of product cards and detail pages.

## ✅ Features

- 🎯 **Product-Specific Offers**: Add unique offers to each product
- 🎨 **Eye-Catching Display**: Gradient red-to-orange strip with emoji
- 📍 **Multiple Locations**: Shows on homepage cards AND product detail pages
- 🎛️ **Easy Management**: Add/edit offers directly from admin panel
- 🚫 **Optional**: Products without offers display normally
- 📱 **Responsive**: Looks great on all screen sizes

## 🚀 How to Add an Offer to a Product

### From Admin Panel:

1. **Login to Admin Panel**
2. **Click "Products"** in navigation
3. **Create New or Edit Existing Product**
4. **Find the "Special Offer" field** (below Stock field)
5. **Enter your offer text** (e.g., "Buy 1 Get 1 Free")
6. **Save** the product

### Offer Examples:

**Sales & Discounts:**
- `Buy 1 Get 1 Free`
- `50% Off Today Only`
- `30% Discount`
- `Extra 20% Off`
- `Flat 40% Off`

**Limited Time:**
- `Limited Time Offer`
- `Flash Sale`
- `Weekend Special`
- `Today Only`
- `Last Chance`

**Free Bonuses:**
- `Free Gift Inside`
- `Free Shipping`
- `Buy 2 Get 3rd Free`
- `Gift with Purchase`

**New Arrivals:**
- `New Arrival`
- `Just Launched`
- `Fresh Stock`

**Best Sellers:**
- `Best Seller`
- `Customer Favorite`
- `Most Popular`

**Bundle Offers:**
- `Bundle & Save 25%`
- `Pack of 3 - Special Price`
- `Family Pack Deal`

## 🎨 How It Looks

### On Product Cards (Homepage):
```
┌──────────────────────────────────┐
│   🎉 BUY 1 GET 1 FREE 🎉        │ ← Offer Strip (Red-Orange Gradient)
├──────────────────────────────────┤
│                                  │
│        Product Image             │
│                                  │
├──────────────────────────────────┤
│ Product Name                     │
│ ₹1000.00                         │
│ [View]  [+ Add]                  │
└──────────────────────────────────┘
```

### On Product Detail Page:
```
┌─────────────────────────────────────────────┐
│   🎉 BUY 1 GET 1 FREE 🎉                  │ ← Offer Strip (Larger)
├─────────────────────────────────────────────┤
│ [Large Product Image]  │  Product Details   │
│                        │  Name, Price, etc  │
│                        │  [Add to Cart]     │
└─────────────────────────────────────────────┘
```

## 📝 Best Practices

### Text Guidelines:

1. **Keep It Short**: 3-7 words maximum for best display
2. **Be Clear**: State the offer explicitly
3. **Use Action Words**: "Buy", "Get", "Save", "Free"
4. **Create Urgency**: "Today Only", "Limited Time", "While Stocks Last"
5. **Uppercase Works Well**: The system automatically displays in uppercase

### Don't Use:

- ❌ Very long sentences (wraps awkwardly)
- ❌ Multiple offers in one text (confusing)
- ❌ Special characters that might not render
- ❌ URLs or links (not clickable in strip)

### Recommended Format:

✅ **Simple**: "50% Off"
✅ **Descriptive**: "Buy 1 Get 1 Free"
✅ **Time-Sensitive**: "Flash Sale - Today Only"
✅ **Value-Focused**: "Save ₹500"

## 🛠️ Technical Details

### Database Field:
- **Field Name**: `offer`
- **Type**: String
- **Default**: Empty string (no offer)
- **Optional**: Yes
- **Max Length**: Recommended 50 characters

### Display Styling:
- **Background**: Gradient from red (#dc2626) to orange (#ea580c)
- **Text Color**: White
- **Text Style**: Bold, Uppercase, with emoji
- **Position**: Very top of product card/detail page

### API Field:
When creating/updating products via API:

```json
{
  "name": "Lavender Candle",
  "description": "Relaxing lavender scent",
  "price": 500,
  "stock": 20,
  "category": "Aromatherapy",
  "offer": "Buy 1 Get 1 Free"
}
```

## 💡 Creative Offer Ideas for Candles

### Seasonal Offers:
- `Winter Sale - 40% Off`
- `Spring Collection - New`
- `Holiday Special`
- `Summer Scents Sale`

### Bundle Offers:
- `Buy 3 Save 30%`
- `Gift Set Deal`
- `Mix & Match - 3 for ₹999`

### Value Propositions:
- `Long-Lasting 50 Hours`
- `Eco-Friendly - 100% Natural`
- `Handcrafted with Love`
- `Premium Wax - Best Quality`

### Urgency Creators:
- `Only 5 Left`
- `Ends Tonight`
- `24 Hour Flash Sale`
- `Last Pieces`

### Special Events:
- `Black Friday Deal`
- `Diwali Special`
- `Valentine's Day Offer`
- `Mother's Day Gift`

## 🔄 Updating Offers

### To Change an Offer:
1. Go to Admin Panel → Products
2. Click "Edit" on the product
3. Change the "Special Offer" field
4. Click "Update Product"
5. Changes appear immediately on website

### To Remove an Offer:
1. Go to Admin Panel → Products
2. Click "Edit" on the product
3. Clear the "Special Offer" field (make it empty)
4. Click "Update Product"
5. Offer strip disappears from product

## 📊 Use Cases

### Clearance Sale:
For products you want to clear:
```
Offer: "Clearance - 60% Off"
```

### New Product Launch:
For newly added products:
```
Offer: "Just Launched"
or
Offer: "New Arrival - Try Now"
```

### Slow-Moving Stock:
For products not selling well:
```
Offer: "Limited Stock - 30% Off"
or
Offer: "Last Chance to Buy"
```

### High-Margin Products:
For products with good profit margins:
```
Offer: "Buy 2 Get 1 Free"
or
Offer: "Bundle & Save 25%"
```

### Seasonal Items:
For season-specific products:
```
Offer: "Monsoon Special"
or
Offer: "Perfect for Winter"
```

## 🎯 Marketing Strategies

### 1. **Rotating Offers**:
Change offers weekly to keep customers engaged

### 2. **Tiered Discounts**:
- Budget Products: "10% Off"
- Mid-Range: "20% Off"
- Premium: "Buy 1 Get 1 Free"

### 3. **Scarcity Tactics**:
- "Only 3 Left"
- "Limited Edition"
- "While Supplies Last"

### 4. **Value Stacking**:
- "Free Gift + 20% Off"
- "Buy 2, Get Free Shipping"

### 5. **Time-Bound**:
- "Today Only"
- "Weekend Sale"
- "Midnight Deal"

## 🆘 Troubleshooting

### Offer Not Showing:

**Check:**
1. Is the offer field filled in the admin panel?
2. Did you click "Save" or "Update Product"?
3. Try hard refreshing the page (Ctrl+F5 / Cmd+Shift+R)
4. Check if the product is displaying correctly

### Offer Text Cut Off:

**Solution:**
- Shorten the offer text (max 50 characters recommended)
- Use abbreviations: "Limited" → "Ltd"
- Remove unnecessary words

### Offer Looks Bad:

**Solution:**
- Keep text short and simple
- Avoid special formatting characters
- Test on mobile devices

## 📱 Mobile Considerations

- Text size automatically adjusts for mobile
- Smaller font on mobile for better fit
- Emoji displays on all devices
- Strip takes full width on mobile

## 🔍 Example Workflow

### Adding a Flash Sale Offer:

1. **Login** to admin panel
2. **Go to Products** page
3. **Find** the product you want to put on sale
4. **Click "Edit"** button
5. **Scroll** to "Special Offer" field
6. **Enter**: `Flash Sale - 50% Off`
7. **Click "Update Product"**
8. **Visit homepage** to see the offer strip
9. ✅ **Done!** Offer is now live

## 📚 Files Modified

### Backend:
- `apps/api/src/models/Product.js` - Added offer field to schema
- `apps/api/src/controllers/productController.js` - Handle offer in CRUD operations

### Admin Panel:
- `apps/admin/src/pages/Products.tsx` - Added offer input field

### Frontend:
- `apps/web/app/page.tsx` - Display offer strip on product cards
- `apps/web/app/products/[id]/page.tsx` - Display offer strip on detail page

---

**Start boosting your sales with attractive product offers! 🎉🔥**

