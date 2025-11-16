# Fix Twilio 500 Error - Quick Guide

## Problem
You're getting a 500 Internal Server Error because Twilio credentials are still set to placeholder values.

## Solution: Update Your Twilio Credentials

### Step 1: Get Your Twilio Credentials

1. **Go to Twilio Console**: https://console.twilio.com/
2. **Login** to your account

3. **Get Account SID**:
   - On the dashboard, you'll see "Account SID"
   - It looks like: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - Copy this value

4. **Get Auth Token**:
   - On the dashboard, click "Show" next to "Auth Token"
   - Copy the Auth Token (keep it secret!)

5. **Verify Service SID** (you already have this):
   - `VA160955f3055f6fd21b612e26da77cf89` ✅

### Step 2: Update Your .env File

Open `apps/api/.env` and replace these lines:

```env
# Replace these placeholder values:
TWILIO_SID=your_twilio_sid          # ❌ Wrong
TWILIO_AUTH=your_twilio_auth        # ❌ Wrong
TWILIO_PHONE=+1XXXXXXXXXX            # ❌ Wrong

# With your actual values:
TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx    # ✅ Your Account SID
TWILIO_AUTH=your_actual_auth_token_here          # ✅ Your Auth Token
TWILIO_PHONE=+919876543210                       # ✅ Your Twilio phone number (if using manual OTP)
```

**Note**: If you're using Twilio Verify Service (which you are), you don't need `TWILIO_PHONE` for OTP sending, but you still need valid `TWILIO_SID` and `TWILIO_AUTH`.

### Step 3: Restart Your Server

After updating `.env`:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
cd apps/api
npm run dev
```

### Step 4: Test Again

Try sending OTP again from the frontend. It should work now!

## Quick Check: Verify Your Setup

Run this to check if credentials are loaded:

```bash
cd apps/api
node -e "require('dotenv').config(); console.log('SID:', process.env.TWILIO_SID?.substring(0, 4) + '...'); console.log('Auth:', process.env.TWILIO_AUTH ? 'Set' : 'Missing'); console.log('Verify Service:', process.env.TWILIO_VERIFY_SERVICE_SID);"
```

## Common Issues

### Issue: "Authentication failed"
- **Cause**: Invalid Account SID or Auth Token
- **Fix**: Double-check you copied the correct values (no extra spaces)

### Issue: "Service not found"
- **Cause**: Invalid Verify Service SID
- **Fix**: Verify the Service SID in Twilio Console > Verify > Services

### Issue: Still getting 500 error
- **Check**: Backend server logs for the actual error message
- **Check**: Make sure you restarted the server after updating .env
- **Check**: No typos in the .env file

## Need Help?

Check the backend terminal/console for detailed error messages. The error should now show what's wrong with Twilio configuration.

