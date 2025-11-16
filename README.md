# E-Commerce App (Full Stack Template)

This monorepo contains:
- 🧠 Express + MongoDB backend (in `/apps/api`)
- 🌐 Next.js web frontend (in `/apps/web`)
- ⚙️ React admin panel (in `/apps/admin`)
- 📱 Flutter mobile app (connect via REST API)

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies (includes npm-run-all)
npm install

# Install dependencies for all apps
npm run install:all
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env.local` in each app directory and fill in your values:

```bash
# Backend API
cd apps/api
cp .env.example .env.local
# Edit .env.local with your MongoDB, Cloudinary, etc.

# Web App
cd ../web
cp .env.example .env.local
# Edit .env.local with your API URL

# Admin Panel
cd ../admin
cp .env.example .env.local
# Edit .env.local with your API URL
```

### 3. Run All Apps

**Option A: Run All Apps at Once (Recommended)**
   ```bash
# From project root
npm run dev
```

This will start all three apps in parallel:
- Backend API: `http://localhost:8080`
- Web App: `http://localhost:3000`
- Admin Panel: `http://localhost:5173`

**Option B: Run Apps Separately**
   ```bash
# Terminal 1 - Backend
cd apps/api && npm run dev

# Terminal 2 - Web App
cd apps/web && npm run dev

# Terminal 3 - Admin Panel
cd apps/admin && npm run dev
   ```

**Option C: Use VSCode Tasks**
1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. Type "Tasks: Run Task"
3. Select "Run All Apps (Dev)"

### 4. Development Guide

See [DEVELOPMENT.md](./DEVELOPMENT.md) for detailed development instructions, troubleshooting, and tips.

Everything is ready for you to open in Cursor AI 🚀

## Testing

### Quick Test (Automated Script)

```bash
# Run the automated test script
./test-otp-flow.sh
```

This script will:
1. Send OTP to your mobile
2. Prompt you to enter the OTP
3. Verify the OTP
4. Create a test account

### Manual Testing

#### Backend API Testing (curl)

# 1) Send OTP

```bash
curl -X POST http://localhost:5001/api/auth/send-otp -H "Content-Type: application/json" -d '{"mobile":"9876543210"}'
```

# 2) Verify OTP (replace 1234 with actual OTP)

```bash
curl -X POST http://localhost:5001/api/auth/verify-otp -H "Content-Type: application/json" -d '{"mobile":"9876543210","otp":"1234"}'
```

# 3) Signup

```bash
curl -X POST http://localhost:5001/api/auth/signup -H "Content-Type: application/json" -d '{"name":"Shivam","email":"shivam@example.com","password":"Pass@123","mobile":"9876543210"}'
```

#### Frontend Testing

1. Open `http://localhost:3000/signup` in browser
2. Fill the form and click "Send OTP"
3. Enter OTP received on phone
4. Click "Verify & Sign Up"
5. Should redirect to home page

### Full Testing Guide

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing instructions, troubleshooting, and advanced testing scenarios.
