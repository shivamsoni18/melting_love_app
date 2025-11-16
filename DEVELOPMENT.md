# Development Guide

This guide explains how to run the e-commerce application locally for development.

## 📋 Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- MongoDB (local or cloud connection)
- Environment variables configured (see `.env.example` files)

## 🚀 Running Applications Locally

### Option 1: Run Each App Separately

Open three terminal windows/tabs and run each app:

#### Terminal 1 - Backend API
```bash
cd ecommerce_app_starter/apps/api
npm install  # First time only
npm run dev
```
API will run on: `http://localhost:8080` (or port specified in `.env`)

#### Terminal 2 - Web App (User Site)
```bash
cd ecommerce_app_starter/apps/web
npm install  # First time only
npm run dev
```
Web app will run on: `http://localhost:3000`

#### Terminal 3 - Admin Panel
```bash
cd ecommerce_app_starter/apps/admin
npm install  # First time only
npm run dev
```
Admin panel will run on: `http://localhost:5173` (Vite default)

---

### Option 2: Run All Apps in Parallel

#### Using VSCode Tasks (Recommended)

1. Open the project in VSCode
2. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
3. Type "Tasks: Run Task"
4. Select "Run All Apps (Dev)"
5. All three apps will start in parallel

See `.vscode/tasks.json` for configuration.

#### Using npm-run-all

Install `npm-run-all` globally:
```bash
npm install -g npm-run-all
```

Then create a script in the root `package.json`:
```json
{
  "scripts": {
    "dev": "npm-run-all --parallel dev:api dev:web dev:admin",
    "dev:api": "cd apps/api && npm run dev",
    "dev:web": "cd apps/web && npm run dev",
    "dev:admin": "cd apps/admin && npm run dev"
  }
}
```

Run all apps:
```bash
npm run dev
```

#### Using Concurrently

Install `concurrently`:
```bash
npm install -g concurrently
```

Run all apps:
```bash
concurrently \
  "cd apps/api && npm run dev" \
  "cd apps/web && npm run dev" \
  "cd apps/admin && npm run dev"
```

---

## 🔧 Available Scripts

### Backend API (`apps/api`)
- `npm run dev` - Start development server with nodemon (auto-reload)
- `npm start` - Start production server
- `npm run create-admin` - Create admin user
- `npm run fix-email-index` - Fix email index in database

### Web App (`apps/web`)
- `npm run dev` - Start Next.js development server
- `npm run build` - Build for production
- `npm start` - Start production server

### Admin Panel (`apps/admin`)
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

---

## 🌐 Default Ports

| App | Port | URL |
|-----|------|-----|
| Backend API | 8080 | http://localhost:8080 |
| Web App | 3000 | http://localhost:3000 |
| Admin Panel | 5173 | http://localhost:5173 |

**Note:** Ports can be changed via environment variables or configuration files.

---

## 📁 Project Structure

```
ecommerce_app_starter/
├── apps/
│   ├── api/          # Backend API (Express + MongoDB)
│   ├── web/          # User-facing web app (Next.js)
│   └── admin/        # Admin panel (React + Vite)
├── .vscode/          # VSCode configuration
│   └── tasks.json    # Task runner configuration
└── DEVELOPMENT.md    # This file
```

---

## 🔐 Environment Setup

Before running the apps, make sure you have:

1. **Backend API** (`apps/api/.env.local` or `.env.development`):
   - MongoDB connection string
   - Cloudinary credentials
   - JWT secret
   - Email/SMS service credentials

2. **Web App** (`apps/web/.env.local` or `.env.development`):
   - `NEXT_PUBLIC_API_URL=http://localhost:8080/api`
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name`

3. **Admin Panel** (`apps/admin/.env.local` or `.env.development`):
   - `NEXT_PUBLIC_API_URL=http://localhost:8080/api`
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name`

See `.env.example` files in each app directory for reference.

---

## 🐛 Troubleshooting

### Port Already in Use
If a port is already in use:
- **API**: Change `PORT` in `.env` file
- **Web**: Change port with `npm run dev -- -p 3001`
- **Admin**: Change port in `vite.config.js` or via `--port` flag

### MongoDB Connection Issues
- Verify MongoDB connection string in `.env`
- Ensure MongoDB is running (if local)
- Check network connectivity (if cloud)

### Environment Variables Not Loading
- Ensure `.env.local` or `.env.development` exists
- Restart the development server after changing `.env` files
- Check variable names match exactly (case-sensitive)

### CORS Errors
- Verify `CLIENT_URL` in backend `.env` matches frontend URL
- Check `NEXT_PUBLIC_API_URL` in frontend `.env` matches backend URL

---

## 📝 Development Tips

1. **Hot Reload**: All three apps support hot reload - changes will reflect automatically
2. **API Logging**: Check backend console for API requests and errors
3. **Browser DevTools**: Use React DevTools and Network tab for debugging
4. **Database**: Use MongoDB Compass or similar tool to inspect database
5. **Environment**: Use `.env.local` for personal overrides (git-ignored)

---

## 🚀 Quick Start

```bash
# 1. Install dependencies (first time only)
cd apps/api && npm install
cd ../web && npm install
cd ../admin && npm install

# 2. Set up environment variables
# Copy .env.example to .env.local in each app directory
# Fill in your values

# 3. Start all apps (choose one method)
# Option A: Use VSCode tasks (Cmd+Shift+P → "Run All Apps")
# Option B: Run in separate terminals
# Option C: Use npm-run-all or concurrently
```

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Vite Documentation](https://vitejs.dev/)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)

