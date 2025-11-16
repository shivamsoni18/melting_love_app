# Vercel Environment Variables Setup

## Problem
Your Vercel deployment is trying to use a local IP address instead of the production Railway API URL.

## Solution: Add Environment Variable in Vercel

### Step 1: Go to Vercel Dashboard
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project (`ecom_full_stack` or similar)
3. Go to **Settings** → **Environment Variables**

### Step 2: Add the Environment Variable
Click **Add New** and add:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_API_URL` | `https://ecomfullstack-production.up.railway.app/api` |

### Step 3: Redeploy
After adding the variable:
1. Go to **Deployments** tab
2. Click the **three dots** (⋯) on the latest deployment
3. Click **Redeploy**
4. Or push a new commit to trigger automatic redeploy

## Why This Is Needed

- Next.js requires `NEXT_PUBLIC_*` prefix for client-side environment variables
- The variable must be set in Vercel (not just in `.env` file)
- Without it, the app falls back to local IP detection logic
- The updated code now also has a fallback to production API for Vercel domains

## Verify It's Working

After redeploying, check the browser console. You should see:
```
Fetching products from: https://ecomfullstack-production.up.railway.app/api
```

Instead of:
```
Fetching products from: http://192.168.29.232:5001/api
```

## Alternative: Quick Fix in Code

The code has been updated to automatically use the production API URL when deployed on Vercel (detects `vercel.app` in hostname). However, setting the environment variable is the recommended approach.

