# Railway Environment Variables - Complete Configuration

## Copy these values directly into Railway Variables:

| Key | Value |
|-----|-------|
| `MONGO_URI` | `mongodb+srv://ecomuser:Ecom1234@ecommerceapp.kcxhgtp.mongodb.net/ecommerce?appName=EcommerceApp` |
| `JWT_SECRET` | `ccb55fea39fdda43cf1fe4ff74577496262a5d1bb70ae58945ffff887ef40073f480d391a9c344f531929b0f5d7452c02054b8ce7b24f07b70fa0b8099317d72` |
| `FAST2SMS_API_KEY` | `jQFeALGv9bJipDdONKrqkzh2nRVxSwHsCa8yE7TWXgtImB0uPlC72uJZxbfSrw0OyvQqHd4NpseaTYn6` |
| `FAST2SMS_SENDER_ID` | `FSTSMS` |
| `CLOUDINARY_CLOUD_NAME` | `dw86rcitl` |
| `CLOUDINARY_API_KEY` | `935665254667194` |
| `CLOUDINARY_API_SECRET` | `dmXQj4ykHikRkLXsyKVjV0cQ2R8` |
| `CLOUDINARY_UPLOAD_PRESET` | `ecom` |
| `NODE_ENV` | `production` |

## Step-by-Step Instructions:

1. **Go to Railway Dashboard**: https://railway.app/
2. **Select your API service** (the one running your Express API)
3. **Click on "Variables" tab**
4. **Click "New Variable"** for each variable above
5. **Copy and paste each Key-Value pair** from the table above
6. **Save** - Railway will automatically redeploy

## Optional Variables (Recommended):

| Key | Value | Notes |
|-----|-------|-------|
| `ALLOWED_ORIGINS` | `https://your-frontend-domain.com` | Only if you want to restrict CORS (currently set to allow all) |
| `OTP_EXP_MINUTES` | `5` | OTP expiration time in minutes (default: 5) |
| `PORT` | `5001` | Railway sets this automatically, but you can override |

## Verification:

After adding all variables:

1. **Check Railway Logs** - Should show "✅ MongoDB connected"
2. **Test API Health**: 
   ```bash
   curl https://ecomfullstack-production.up.railway.app/api/health
   ```
3. **Test Products Endpoint**:
   ```bash
   curl https://ecomfullstack-production.up.railway.app/api/products
   ```

## Security Notes:

⚠️ **Important:**
- These values are now in this file - consider rotating secrets after setup
- Never commit this file to git (it's in .gitignore)
- Keep your MongoDB password secure
- Fast2SMS API key should be kept private

## Quick Copy Format (for Railway):

When adding variables in Railway, use this format:

```
MONGO_URI=mongodb+srv://ecomuser:Ecom1234@ecommerceapp.kcxhgtp.mongodb.net/?appName=EcommerceApp
JWT_SECRET=ccb55fea39fdda43cf1fe4ff74577496262a5d1bb70ae58945ffff887ef40073f480d391a9c344f531929b0f5d7452c02054b8ce7b24f07b70fa0b8099317d72
FAST2SMS_API_KEY=jQFeALGv9bJipDdONKrqkzh2nRVxSwHsCa8yE7TWXgtImB0uPlC72uJZxbfSrw0OyvQqHd4NpseaTYn6
FAST2SMS_SENDER_ID=FSTSMS
CLOUDINARY_CLOUD_NAME=dw86rcitl
CLOUDINARY_API_KEY=935665254667194
CLOUDINARY_API_SECRET=dmXQj4ykHikRkLXsyKVjV0cQ2R8
CLOUDINARY_UPLOAD_PRESET=ecom
NODE_ENV=production
```

