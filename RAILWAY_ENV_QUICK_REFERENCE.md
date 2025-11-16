# Railway Environment Variables - Quick Reference

## 🚂 Backend API (`/apps/api`)

Copy all variables from `apps/api/.env.production` to Railway:

### Core Configuration
```
NODE_ENV=production
PORT=8080
```

### Database
```
MONGO_URI=mongodb+srv://prod_user:prod_pass@prod-cluster.mongodb.net/ecommerce
```

### Cloudinary
```
CLOUDINARY_CLOUD_NAME=dw86rcitl
CLOUDINARY_API_KEY=935665254667194
CLOUDINARY_API_SECRET=dmXQj4ykHikRkLXsyKVjV0cQ2R8
CLOUDINARY_UPLOAD_PRESET=ecom
```

### Fast2SMS (SMS Service)
```
FAST2SMS_API_KEY=your_production_api_key
DLT_SENDER_ID=DLTID123
DLT_TEMPLATE_ID=TMP123
```

### CORS
```
CLIENT_URL=https://www.cellentric.in
```

### Additional Required Variables

These are not in `.env.production` but are used by the app:

```
JWT_SECRET=your_strong_jwt_secret_here
OTP_EXP_MINUTES=5
SMS_PROVIDER=twilio
TWILIO_SID=your_twilio_sid
TWILIO_AUTH=your_twilio_auth_token
TWILIO_PHONE=your_twilio_phone_number
TWILIO_VERIFY_SERVICE_SID=your_twilio_verify_service_sid
ADMIN_PHONE=your_admin_phone
ADMIN_MOBILE=your_admin_mobile
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=Cellentric Gadgets Hub <no-reply@cellentric.com>
ALLOWED_ORIGINS=https://www.cellentric.in,https://admin.cellentric.in
GITHUB_TOKEN=your_github_token
```

---

## 📋 Setup Instructions

1. Go to Railway Dashboard → Your Project → Variables Tab
2. Click "New Variable" for each variable above
3. Enter the **Name** and **Value**
4. Click "Add"
5. Repeat for all variables
6. Redeploy your service to apply changes

---

## ⚠️ Important Notes

- Replace placeholder values (e.g., `your_production_api_key`) with actual credentials
- Use a **strong, randomly generated JWT_SECRET** (minimum 32 characters)
- Ensure `MONGO_URI` points to your production MongoDB cluster
- Update `CLIENT_URL` with your actual production domain
- Never commit actual secrets to git

---

## 🔍 Verification

After adding all variables:
1. Check that all variables are listed in Railway dashboard
2. Redeploy your service
3. Check logs to ensure no missing environment variable errors
4. Test API endpoints to verify configuration

