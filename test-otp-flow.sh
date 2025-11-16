#!/bin/bash

# OTP & Signup Flow Test Script
# Usage: ./test-otp-flow.sh

API_URL="http://localhost:5001/api"
MOBILE="9876543210"
TIMESTAMP=$(date +%s)
EMAIL="test${TIMESTAMP}@example.com"

echo "🧪 Testing OTP & Signup Flow"
echo "================================"
echo ""

# Step 1: Send OTP
echo "1️⃣  Sending OTP to ${MOBILE}..."
SEND_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST $API_URL/auth/send-otp \
  -H "Content-Type: application/json" \
  -d "{\"mobile\":\"$MOBILE\"}")

HTTP_STATUS=$(echo "$SEND_RESPONSE" | grep "HTTP_STATUS" | cut -d: -f2)
BODY=$(echo "$SEND_RESPONSE" | sed '/HTTP_STATUS/d')

if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ OTP sent successfully!"
  echo "Response: $BODY"
else
  echo "❌ Failed to send OTP"
  echo "Status: $HTTP_STATUS"
  echo "Response: $BODY"
  exit 1
fi

echo ""
echo "📱 Check your phone for the OTP code"
echo ""

# Step 2: Get OTP from user
read -p "2️⃣  Enter the OTP you received: " OTP

if [ -z "$OTP" ]; then
  echo "❌ OTP is required"
  exit 1
fi

# Step 3: Verify OTP
echo ""
echo "3️⃣  Verifying OTP..."
VERIFY_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST $API_URL/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d "{\"mobile\":\"$MOBILE\",\"otp\":\"$OTP\"}")

HTTP_STATUS=$(echo "$VERIFY_RESPONSE" | grep "HTTP_STATUS" | cut -d: -f2)
BODY=$(echo "$VERIFY_RESPONSE" | sed '/HTTP_STATUS/d')

if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ OTP verified successfully!"
  echo "Response: $BODY"
else
  echo "❌ OTP verification failed"
  echo "Status: $HTTP_STATUS"
  echo "Response: $BODY"
  exit 1
fi

# Step 4: Signup
echo ""
echo "4️⃣  Creating account..."
SIGNUP_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST $API_URL/auth/signup \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Test User\",
    \"email\": \"$EMAIL\",
    \"password\": \"Test@123\",
    \"mobile\": \"$MOBILE\"
  }")

HTTP_STATUS=$(echo "$SIGNUP_RESPONSE" | grep "HTTP_STATUS" | cut -d: -f2)
BODY=$(echo "$SIGNUP_RESPONSE" | sed '/HTTP_STATUS/d')

if [ "$HTTP_STATUS" = "201" ]; then
  echo "✅ Account created successfully!"
  echo "Response: $BODY"
  TOKEN=$(echo "$BODY" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
  if [ ! -z "$TOKEN" ]; then
    echo ""
    echo "🎉 JWT Token received: ${TOKEN:0:50}..."
  fi
else
  echo "❌ Signup failed"
  echo "Status: $HTTP_STATUS"
  echo "Response: $BODY"
  exit 1
fi

echo ""
echo "================================"
echo "✅ All tests passed!"
echo ""
echo "Test user created:"
echo "  Email: $EMAIL"
echo "  Mobile: $MOBILE"
echo "  Password: Test@123"
