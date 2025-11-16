# Twilio Setup Guide

This guide will help you set up Twilio for sending OTP SMS messages.

## Step 1: Create a Twilio Account

1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a free account (no credit card required for trial)
3. Verify your email address and phone number

## Step 2: Get Your Twilio Credentials

After logging into your Twilio Console:

1. **Account SID** (TWILIO_SID):
   - Go to [Twilio Console Dashboard](https://console.twilio.com/)
   - Your Account SID is displayed on the dashboard
   - It looks like: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - Copy this value

2. **Auth Token** (TWILIO_AUTH):
   - Still on the dashboard, click "Show" next to Auth Token
   - Copy the Auth Token (it's hidden by default for security)
   - It looks like: `your_auth_token_here`
   - ⚠️ Keep this secret! Never commit it to version control

3. **Phone Number** (TWILIO_PHONE):
   - Go to [Phone Numbers > Manage > Active numbers](https://console.twilio.com/us1/develop/phone-numbers/manage/incoming)
   - If you don't have a number yet:
     - Click "Buy a number"
     - Select your country (e.g., India for +91)
     - Choose a number with SMS capability
     - Click "Buy"
   - Copy the phone number in E.164 format (e.g., `+14155552671` or `+919876543210`)
   - Make sure the number has SMS capability enabled

## Step 3: Configure Your .env File

Open `apps/api/.env` and update these values:

```env
# SMS Provider Configuration
SMS_PROVIDER=twilio
TWILIO_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH=your_auth_token_here
TWILIO_PHONE=+14155552671
```

Replace:
- `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` with your Account SID
- `your_auth_token_here` with your Auth Token
- `+14155552671` with your Twilio phone number (include the `+` and country code)

## Step 4: Verify Your Setup

1. Restart your API server:
   ```bash
   cd apps/api
   npm run dev
   ```

2. Test the OTP endpoint:
   ```bash
   curl -X POST http://localhost:5001/api/auth/send-otp \
     -H "Content-Type: application/json" \
     -d '{"mobile":"9876543210"}'
   ```

3. Check your phone for the OTP message

## Important Notes

### Trial Account Limitations

- **Free Trial**: Twilio trial accounts can only send SMS to verified phone numbers
- **Verify Numbers**: Go to [Verified Caller IDs](https://console.twilio.com/us1/develop/phone-numbers/manage/verified) and add phone numbers you want to test with
- **Production**: Upgrade your account to send SMS to any number

### For Production Use

1. **Upgrade Account**: 
   - Add payment method in Twilio Console
   - Upgrade from trial to paid account

2. **Get Indian Phone Number** (for +91):
   - Go to [Buy a Number](https://console.twilio.com/us1/develop/phone-numbers/manage/search)
   - Select "India" as country
   - Choose a number with SMS capability
   - Cost: ~₹1-2 per SMS in India

3. **Set Usage Limits** (Recommended):
   - Go to [Settings > General](https://console.twilio.com/console)
   - Set spending limits to prevent unexpected charges

### Alternative: Use Fast2SMS

If you prefer Indian SMS providers:

1. **Fast2SMS**:
   - Sign up at [https://www.fast2sms.com](https://www.fast2sms.com)
   - Get API key
   - Update `SMS_PROVIDER=fast2sms` in .env

## Troubleshooting

### Error: "Unable to create record"
- Check that your Account SID and Auth Token are correct
- Verify there are no extra spaces in your .env file

### Error: "The number +91XXXXXXXXXX is not a valid mobile number"
- Make sure your Twilio phone number has SMS capability
- For trial accounts, verify the recipient number in Twilio Console

### SMS Not Received
- Check Twilio Console > Monitor > Logs for delivery status
- Verify the recipient number is correct
- For trial accounts, ensure the number is verified

### Rate Limiting
- The API limits to 5 requests per 10 minutes per IP/mobile
- Wait 10 minutes or check rate limit headers in response

## Security Best Practices

1. **Never commit .env to Git**:
   - `.env` should be in `.gitignore`
   - Use environment variables in production

2. **Rotate Credentials**:
   - Regularly rotate your Auth Token
   - Go to Account Settings > Auth Tokens

3. **Monitor Usage**:
   - Set up alerts in Twilio Console
   - Monitor SMS delivery rates and costs

## Support

- Twilio Documentation: [https://www.twilio.com/docs](https://www.twilio.com/docs)
- Twilio Support: [https://support.twilio.com](https://support.twilio.com)
- API Status: [https://status.twilio.com](https://status.twilio.com)

