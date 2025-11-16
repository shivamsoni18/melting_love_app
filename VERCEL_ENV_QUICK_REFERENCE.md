# Vercel Environment Variables - Quick Reference

## 🌐 Web App (`/apps/web`)

### Production Environment Variables
```
NEXT_PUBLIC_API_URL=https://api.cellentric.in/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dw86rcitl
```

### Preview Environment Variables (for dev branch)
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dev_cloud
```

---

## 🔧 Admin App (`/apps/admin`)

### Production Environment Variables
```
NEXT_PUBLIC_API_URL=https://api.cellentric.in/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dw86rcitl
```

### Preview Environment Variables (for dev branch)
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dev_cloud
```

---

## 📋 Setup Instructions

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. For each variable:
   - Click "Add New"
   - Enter the **Name** (e.g., `NEXT_PUBLIC_API_URL`)
   - Enter the **Value** (from above)
   - Select the **Environment** (Production or Preview)
   - Click "Save"

3. Repeat for all variables in both Production and Preview environments

---

## ⚠️ Important

- **Production**: Used for main/master branch deployments
- **Preview**: Used for dev branch and pull request previews
- After adding variables, you may need to redeploy for changes to take effect

---

## 🔄 How Vercel Detects Environments

**Vercel automatically selects environment variables based on the branch:**

| Branch | Environment Used | When It's Used |
|--------|-----------------|----------------|
| `main` or `master` | **Production** | Production deployments |
| Any other branch (e.g., `dev`) | **Preview** | Preview deployments & PRs |

### ✅ Pre-Push Checklist (Before pushing to main)

Before pushing to the `main` branch, verify in Vercel Dashboard:

1. **Web App Project:**
   - [ ] `NEXT_PUBLIC_API_URL` is set for **Production** environment
   - [ ] `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is set for **Production** environment
   - [ ] Values point to production URLs (not localhost)

2. **Admin App Project:**
   - [ ] `NEXT_PUBLIC_API_URL` is set for **Production** environment
   - [ ] `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is set for **Production** environment
   - [ ] Values point to production URLs (not localhost)

### 🚀 What Happens When You Push to Main

1. Vercel detects the `main` branch push
2. Automatically uses **Production** environment variables
3. Builds and deploys your app with production config
4. Your app will use production API URLs automatically

**No code changes needed** - Vercel handles environment detection automatically!

