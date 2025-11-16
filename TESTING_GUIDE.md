# Testing Guide - OTP & Signup Functionality

This guide will help you test the complete OTP verification and signup flow.

## Prerequisites

1. **Backend API running** on `http://localhost:5001`
2. **Frontend Web app running** on `http://localhost:3000` (or Next.js default port)
3. **MongoDB connected** and running
4. **Twilio credentials configured** in `.env`

## Step 1: Start the Servers

### Start Backend API

```bash
cd apps/api
npm install  # If not already installed
npm run dev  # Starts on port 5001
```

You should see:
```
✅ MongoDB connected
🚀 API running on port 5001
```

### Start Frontend Web App

```bash
cd apps/web
npm install  # If not already installed
npm run dev  # Starts on port 3000 (or 3001 if 3000 is taken)
```

## Step 2: Test Backend API (Using curl)

### Test 1: Send OTP

```bash
curl -X POST http://localhost:5001/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"mobile":"9876543210"}'
```

**Expected Response:**
```json
{
  "message": "OTP sent"
}
```

**Check your phone** - You should receive an SMS with OTP code.

**Common Issues:**
- If using Twilio Verify Service: OTP will be sent automatically
- If using manual OTP: Check Twilio Console for delivery status
- For trial accounts: Make sure the phone number is verified in Twilio Console

### Test 2: Verify OTP

Replace `1234` with the actual OTP you received:

```bash
curl -X POST http://localhost:5001/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"mobile":"9876543210","otp":"1234"}'
```

**Expected Response (Success):**
```json
{
  "verified": true
}
```

**Expected Response (Invalid OTP):**
```json
{
  "error": "Invalid OTP"
}
```

### Test 3: Signup (After OTP Verification)

```bash
curl -X POST http://localhost:5001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test@123",
    "mobile": "9876543210"
  }'
```

**Expected Response:**
```json
{
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@example.com",
    "mobile": "919876543210"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Note:** Signup will only work if OTP was verified (OTP record deleted from database).

## Step 3: Test Frontend Signup Flow

### Option A: Using Browser

1. Open `http://localhost:3000/signup` in your browser
2. Fill in the form:
   - Name: Test User
   - Email: test@example.com
   - Password: Test@123
   - Mobile: 9876543210 (10 digits)
3. Click "Send OTP"
4. Check your phone for OTP
5. Enter the 4-digit OTP
6. Click "Verify & Sign Up"
7. You should be redirected to home page and logged in

### Option B: Using Browser DevTools

1. Open browser DevTools (F12)
2. Go to Network tab
3. Navigate to `/signup`
4. Fill form and submit
5. Watch the API calls:
   - `POST /api/auth/send-otp`
   - `POST /api/auth/verify-otp`
   - `POST /api/auth/signup`

## Step 4: Test Rate Limiting

### Test Rate Limit (5 requests per 10 minutes)

```bash
# Send 6 requests quickly
for i in {1..6}; do
  curl -X POST http://localhost:5001/api/auth/send-otp \
    -H "Content-Type: application/json" \
    -d '{"mobile":"9876543210"}'
  echo ""
done
```

**Expected:** First 5 requests succeed, 6th returns:
```json
{
  "error": "Too many requests from this IP. Please try again later."
}
```

## Step 5: Test Protected Routes

### Test Checkout Protection

1. Try to access `http://localhost:3000/checkout` without logging in
2. Should redirect to `/signup`
3. After signup, should redirect back to `/checkout`

### Test Orders Protection

1. Try to access `http://localhost:3000/orders` without logging in
2. Should redirect to `/signup`
3. After signup, should redirect back to `/orders`

## Step 6: Test Complete Flow

### End-to-End Test Script

```bash
#!/bin/bash

API_URL="http://localhost:5001/api"
MOBILE="9876543210"
EMAIL="test$(date +%s)@example.com"  # Unique email each time

echo "1. Sending OTP..."
SEND_RESPONSE=$(curl -s -X POST $API_URL/auth/send-otp \
  -H "Content-Type: application/json" \
  -d "{\"mobile\":\"$MOBILE\"}")

echo "Response: $SEND_RESPONSE"

# Wait for user to enter OTP
echo ""
echo "2. Please enter the OTP you received:"
read OTP

echo "3. Verifying OTP..."
VERIFY_RESPONSE=$(curl -s -X POST $API_URL/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"mobile\":\"$MOBILE\",\"otp\":\"$OTP\"}")

echo "Response: $VERIFY_RESPONSE"

echo ""
echo "4. Signing up..."
SIGNUP_RESPONSE=$(curl -s -X POST $API_URL/auth/signup \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test User\",
    \"email\": \"$EMAIL\",
    \"password\": \"Test@123\",
    \"mobile\": \"$MOBILE\"
  }")

echo "Response: $SIGNUP_RESPONSE"
echo ""
echo "✅ Test complete!"
```

## Common Issues & Troubleshooting

### Issue 1: OTP Not Received

**Check:**
- Twilio credentials are correct in `.env`
- Phone number is verified (for trial accounts)
- Twilio Console > Monitor > Logs for delivery status
- Check spam folder (some carriers filter SMS)

**Solution:**
- Verify phone number in Twilio Console
- Check Twilio account balance
- Review Twilio error logs

### Issue 2: "Invalid Indian mobile" Error

**Check:**
- Mobile number is exactly 10 digits (without country code)
- No spaces or special characters

**Solution:**
- Use format: `9876543210` (10 digits)
- Don't include `+91` or country code

### Issue 3: "Mobile not verified" on Signup

**Check:**
- OTP was verified successfully
- OTP record was deleted from database

**Solution:**
- Verify OTP first before signup
- Check MongoDB: `db.otps.find({ mobile: "919876543210" })` should return empty

### Issue 4: Rate Limit Errors

**Check:**
- Too many requests in 10 minutes
- Both IP and mobile number are rate limited

**Solution:**
- Wait 10 minutes
- Use different IP or mobile number
- Check rate limit headers in response

### Issue 5: CORS Errors

**Check:**
- Frontend URL matches allowed origins
- `ALLOWED_ORIGINS` in `.env` (production only)

**Solution:**
- In development, CORS allows all origins
- In production, add your domain to `ALLOWED_ORIGINS`

### Issue 6: MongoDB Connection Error

**Check:**
- MongoDB is running
- `MONGO_URI` in `.env` is correct

**Solution:**
- Start MongoDB: `mongod` or check MongoDB Atlas connection
- Verify `MONGO_URI` format

## Testing Checklist

- [ ] Backend API starts without errors
- [ ] Frontend web app starts without errors
- [ ] MongoDB connection successful
- [ ] Send OTP endpoint works
- [ ] OTP received on phone
- [ ] Verify OTP endpoint works
- [ ] Signup endpoint works after OTP verification
- [ ] Rate limiting works (5 requests limit)
- [ ] Protected routes redirect to signup
- [ ] After signup, redirects to intended page
- [ ] User can login with email/password
- [ ] Mobile number stored correctly (91XXXXXXXXXX format)

## Advanced Testing

### Test with Postman

1. Import the following collection:

```json
{
  "info": {
    "name": "OTP & Signup API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Send OTP",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"mobile\":\"9876543210\"}"
        },
        "url": "http://localhost:5001/api/auth/send-otp"
      }
    },
    {
      "name": "Verify OTP",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"mobile\":\"9876543210\",\"otp\":\"1234\"}"
        },
        "url": "http://localhost:5001/api/auth/verify-otp"
      }
    },
    {
      "name": "Signup",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"Test@123\",\"mobile\":\"9876543210\"}"
        },
        "url": "http://localhost:5001/api/auth/signup"
      }
    }
  ]
}
```

### Test Database State

```bash
# Connect to MongoDB
mongosh "your-mongo-uri"

# Check OTP records
db.otps.find().pretty()

# Check users
db.users.find({}, {name: 1, email: 1, mobile: 1, isMobileVerified: 1}).pretty()

# Clean up test data
db.otps.deleteMany({})
db.users.deleteMany({email: /test/})
```

## Next Steps

After successful testing:
1. Test with real phone numbers
2. Test rate limiting with multiple IPs
3. Test error scenarios (invalid OTP, expired OTP, etc.)
4. Test on mobile devices
5. Test with different browsers
6. Load testing (if needed)

## Support

If you encounter issues:
1. Check server logs (backend and frontend)
2. Check Twilio Console logs
3. Check MongoDB connection
4. Verify all environment variables
5. Review error messages in API responses

