# Deployment Environment Variables Setup Guide

This guide provides step-by-step instructions for configuring environment variables on Railway (Backend) and Vercel (Frontend).

---

## 🚂 Railway Configuration (Backend API)

### Steps:
1. Go to your Railway project dashboard
2. Navigate to your **API service**
3. Click on **Variables** tab
4. Add the following environment variables:

### Required Environment Variables:

```bash
# Server Configuration
NODE_ENV=production
PORT=8080

# MongoDB (Production)
MONGO_URI=mongodb+srv://prod_user:prod_pass@prod-cluster.mongodb.net/ecommerce

# Cloudinary (Production)
CLOUDINARY_CLOUD_NAME=dw86rcitl
CLOUDINARY_API_KEY=935665254667194
CLOUDINARY_API_SECRET=dmXQj4ykHikRkLXsyKVjV0cQ2R8
CLOUDINARY_UPLOAD_PRESET=ecom

# Fast2SMS DLT (SMS Service)
FAST2SMS_API_KEY=your_production_api_key
DLT_SENDER_ID=DLTID123
DLT_TEMPLATE_ID=TMP123

# CORS
CLIENT_URL=https://www.cellentric.in

# JWT Configuration (IMPORTANT: Use a strong secret in production)
JWT_SECRET=your_strong_jwt_secret_here

# OTP Configuration
OTP_EXP_MINUTES=5

# SMS Provider Configuration
SMS_PROVIDER=twilio
TWILIO_SID=your_twilio_sid
TWILIO_AUTH=your_twilio_auth_token
TWILIO_PHONE=your_twilio_phone_number
TWILIO_VERIFY_SERVICE_SID=your_twilio_verify_service_sid

# Admin Configuration
ADMIN_PHONE=your_admin_phone
ADMIN_MOBILE=your_admin_mobile

# Resend Email Configuration
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=Cellentric Gadgets Hub <no-reply@cellentric.com>

# CORS Configuration (Alternative to CLIENT_URL)
ALLOWED_ORIGINS=https://www.cellentric.in,https://admin.cellentric.in

# GitHub Configuration (Optional)
GITHUB_TOKEN=your_github_token
```

### ⚠️ Important Notes:
- Replace placeholder values (e.g., `your_production_api_key`) with actual production credentials
- Use a **strong, randomly generated JWT_SECRET** for production
- Ensure `MONGO_URI` points to your production MongoDB cluster
- Update `CLIENT_URL` and `ALLOWED_ORIGINS` with your actual production domains

---

## ▲ Vercel Configuration (Frontend Apps)

### For Both Web and Admin Apps:

#### Steps:
1. Go to your Vercel project dashboard
2. Select your project (either **web** or **admin**)
3. Go to **Settings** → **Environment Variables**
4. Add the following variables for each environment:

---

### 🌐 Web App (`/apps/web`)

#### Production Environment:
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://api.cellentric.in/api` | Production |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dw86rcitl` | Production |

#### Preview Environment (for dev branch):
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Preview |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dev_cloud` | Preview |

#### Development Environment (optional, for local dev):
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Development |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dev_cloud` | Development |

---

### 🔧 Admin App (`/apps/admin`)

**Note:** The admin app uses Vite, which requires `VITE_` prefix. However, if you've updated the code to use `NEXT_PUBLIC_`, use the following:

#### Production Environment:
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://api.cellentric.in/api` | Production |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dw86rcitl` | Production |

#### Preview Environment (for dev branch):
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Preview |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dev_cloud` | Preview |

#### Development Environment (optional, for local dev):
| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Development |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | `dev_cloud` | Development |

---

## 📋 Quick Setup Checklist

### Railway (Backend):
- [ ] Add all environment variables from `.env.production`
- [ ] Replace placeholder values with actual production credentials
- [ ] Set strong `JWT_SECRET`
- [ ] Configure production `MONGO_URI`
- [ ] Set `CLIENT_URL` to production domain
- [ ] Configure email service (`RESEND_API_KEY`)
- [ ] Configure SMS service (Twilio or Fast2SMS)

### Vercel - Web App:
- [ ] Add `NEXT_PUBLIC_API_URL` for Production
- [ ] Add `NEXT_PUBLIC_API_URL` for Preview
- [ ] Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` for Production
- [ ] Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` for Preview

### Vercel - Admin App:
- [ ] Add `NEXT_PUBLIC_API_URL` for Production
- [ ] Add `NEXT_PUBLIC_API_URL` for Preview
- [ ] Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` for Production
- [ ] Add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` for Preview

---

## 🔍 Verification

After setting up environment variables:

1. **Railway**: Redeploy your service to apply new variables
2. **Vercel**: 
   - Production deployments will use Production environment variables
   - Preview deployments (from dev branch) will use Preview environment variables
   - Redeploy if needed to apply changes

---

## 📝 Notes

- **Preview Environment**: Used for pull requests and branches (dev branch)
- **Production Environment**: Used for main/master branch deployments
- **Development Environment**: Used for local development (optional on Vercel)
- All `NEXT_PUBLIC_*` variables are exposed to the browser in Next.js
- All `VITE_*` variables are exposed to the browser in Vite apps
- Never commit actual secrets to git - always use environment variables

---

## 🔗 Related Files

- `apps/api/.env.production` - Backend production config template
- `apps/web/.env.production` - Web app production config template
- `apps/admin/.env.production` - Admin app production config template
- `apps/*/.env.example` - Example templates (committed to git)

