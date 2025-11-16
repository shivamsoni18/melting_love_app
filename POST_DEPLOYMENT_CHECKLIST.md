# Step-by-Step Post-Deployment Verification Checklist

## 🎯 Overview

This checklist helps you verify that both your **Web App** and **Admin Panel** are correctly connected to your production Railway API after deployment on Vercel.

**Production API URL:** `https://ecomfullstack-production.up.railway.app/api`

---

## 1. ✅ Check API Connection

### For Web App (Next.js)

1. **Open your web app** in browser (e.g., `https://your-web-app.vercel.app`)
2. **Open Developer Tools** (F12 or Right-click → Inspect)
3. **Go to Console tab** and look for any API-related logs
4. **Go to Network tab** and filter by "Fetch/XHR"
5. **Navigate through the app** (view products, try login, etc.)
6. **Verify all API calls** are going to:
   ```
   https://ecomfullstack-production.up.railway.app/api
   ```
   ❌ **NOT** `http://192.168.29.232:5001/api` or `http://localhost:5001/api`

### For Admin Panel (Vite/React)

1. **Open your admin panel** in browser (e.g., `https://ecom-full-stack-8lee.vercel.app`)
2. **Open Developer Tools** (F12 or Right-click → Inspect)
3. **Go to Console tab** - check for errors
4. **Go to Network tab** and filter by "Fetch/XHR"
5. **Try to login** to the admin panel
6. **Verify all API calls** are going to:
   ```
   https://ecomfullstack-production.up.railway.app/api
   ```
   ❌ **NOT** `http://192.168.29.232:5001/api` or `http://localhost:5001/api`

---

## 2. 🔧 Set Environment Variables in Vercel (Recommended)

### For Web App (Next.js)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your **web app** project
3. Go to **Settings** → **Environment Variables**
4. Click **Add New** and add:

   | Name | Value | Environment |
   |------|-------|-------------|
   | `NEXT_PUBLIC_API_URL` | `https://ecomfullstack-production.up.railway.app/api` | Production (or All) |

5. **Redeploy** the project:
   - Go to **Deployments** tab
   - Click **three dots** (⋯) on latest deployment
   - Click **Redeploy**

### For Admin Panel (Vite/React)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your **admin panel** project (the one at `ecom-full-stack-8lee.vercel.app`)
3. Go to **Settings** → **Environment Variables**
4. Click **Add New** and add:

   | Name | Value | Environment |
   |------|-------|-------------|
   | `VITE_API_URL` | `https://ecomfullstack-production.up.railway.app/api` | Production (or All) |

5. **Redeploy** the project:
   - Go to **Deployments** tab
   - Click **three dots** (⋯) on latest deployment
   - Click **Redeploy**

---

## 3. 🧪 Test Key Functionalities

### Web App Tests

- [ ] **Homepage loads** without errors
- [ ] **Products display** correctly
- [ ] **Product details page** works
- [ ] **User registration** works (OTP flow)
- [ ] **User login** works
- [ ] **Add to cart** functionality works
- [ ] **Checkout process** works
- [ ] **Order placement** works
- [ ] **View orders** works

### Admin Panel Tests

- [ ] **Admin login** works (no "Failed to fetch" errors)
- [ ] **Dashboard** loads with statistics
- [ ] **View products** list works
- [ ] **Create new product** works
- [ ] **Edit product** works
- [ ] **Delete product** works
- [ ] **View orders** works
- [ ] **Update order status** works
- [ ] **View users** works

---

## 4. 🔍 Verify API Endpoints

Test these endpoints directly to ensure the API is accessible:

```bash
# Health check
curl https://ecomfullstack-production.up.railway.app/api/health

# Get products
curl https://ecomfullstack-production.up.railway.app/api/products

# Expected: Should return JSON data, not errors
```

---

## 5. 🚨 Common Issues & Fixes

### Issue: "Failed to fetch" error

**Cause:** API URL is incorrect or CORS issue

**Fix:**
1. Check Network tab to see what URL is being called
2. If it's `http://192.168.29.232:5001/api`, set the environment variable in Vercel
3. Redeploy after setting the variable

### Issue: Mixed Content Warning

**Cause:** Trying to access HTTP from HTTPS page

**Fix:**
- Ensure API URL uses `https://` not `http://`
- The code has been updated to automatically use HTTPS for production

### Issue: CORS Error

**Cause:** API not allowing your Vercel domain

**Fix:**
1. Go to Railway API project → Variables
2. Check `ALLOWED_ORIGINS` includes your Vercel domain
3. Or ensure CORS is set to `origin: "*"` (current default)

### Issue: 404 for logo/images

**Cause:** Missing static assets

**Fix:**
- Check that images are in the `public` folder
- Verify image paths in code match actual file locations

---

## 6. 📊 Quick Verification Script

Run this in browser console (F12 → Console) to check API URL:

### For Web App:
```javascript
// Check what API URL is being used
console.log('API URL:', process.env.NEXT_PUBLIC_API_URL || 'Using fallback');
```

### For Admin Panel:
```javascript
// Check what API URL is being used
import { getApiUrl } from './utils/config';
console.log('API URL:', getApiUrl());
```

Or check Network tab:
1. Open DevTools → Network
2. Make any API call (login, fetch products, etc.)
3. Click on the request
4. Check the **Request URL** - should be `https://ecomfullstack-production.up.railway.app/api/...`

---

## 7. ✅ Final Checklist

Before marking deployment as complete:

- [ ] All API calls use `https://ecomfullstack-production.up.railway.app/api`
- [ ] No "Failed to fetch" errors in console
- [ ] No mixed content warnings
- [ ] No CORS errors
- [ ] Environment variables set in Vercel (recommended)
- [ ] Both web app and admin panel tested
- [ ] Key functionalities working (login, products, orders)
- [ ] Network tab shows successful API calls (status 200)

---

## 📝 Notes

- The code has been updated with automatic fallback to production API when deployed on Vercel
- However, **setting environment variables is recommended** for better control
- After setting environment variables, **always redeploy** for changes to take effect
- Vite apps need `VITE_*` prefix for environment variables
- Next.js apps need `NEXT_PUBLIC_*` prefix for environment variables

---

## 🆘 Still Having Issues?

1. Check browser console for specific error messages
2. Check Network tab for failed requests and their status codes
3. Verify Railway API is running and accessible
4. Check Railway logs for API errors
5. Verify environment variables are set correctly in Vercel
6. Ensure you've redeployed after setting environment variables

