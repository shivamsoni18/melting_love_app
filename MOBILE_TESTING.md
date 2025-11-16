# Testing on Mobile Device

## Quick Setup

### 1. Find Your Computer's Local IP Address

**On Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**On Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

**Your current IP:** `192.168.29.232` (update in config files if it changes)

### 2. Update IP Address in Code

If your IP address changes, update these files:
- `apps/web/lib/config.js` - Line with `const localIP = '192.168.29.232';`
- `apps/web/lib/api.ts` - Line with `const localIP = '192.168.29.232';`
- `apps/admin/src/utils/config.js` - Line with `const localIP = '192.168.29.232';`

### 3. Start Servers

**Terminal 1 - Backend API:**
```bash
cd apps/api
npm run dev
```
The API should be accessible at `http://localhost:5001` (and `http://YOUR_IP:5001`)

**Terminal 2 - Web Frontend:**
```bash
cd apps/web
npm run dev
```
The web frontend will be accessible at `http://localhost:3000` (and `http://YOUR_IP:3000`)

**Terminal 3 - Admin Panel (Optional):**
```bash
cd apps/admin
npm run dev
```
The admin panel will be accessible at `http://localhost:5173` (and `http://YOUR_IP:5173`)

### 4. Connect Mobile Device

1. **Ensure both devices are on the same Wi-Fi network**
2. **On your mobile device**, open a browser and go to:
   ```
   http://192.168.29.232:3000
   ```
   (Replace with your actual IP if different)

### 5. Firewall (if connection fails)

**On Mac:**
- System Settings → Network → Firewall
- Allow incoming connections for Node.js

**On Windows:**
- Windows Defender Firewall → Allow an app
- Allow Node.js through firewall

**On Linux:**
```bash
sudo ufw allow 3000
sudo ufw allow 5001
sudo ufw allow 5173
```

## Troubleshooting

### Can't connect from mobile?

1. **Check IP address is correct:**
   ```bash
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

2. **Check both devices on same network:**
   - Mobile and computer must be on the same Wi-Fi

3. **Check firewall:**
   - Make sure ports 3000, 5001, and 5173 are not blocked

4. **Try accessing API directly:**
   - On mobile browser: `http://YOUR_IP:5001/api/products`
   - Should return JSON data

5. **Check server logs:**
   - Look for connection attempts in terminal

### API calls failing?

The app automatically detects if you're accessing from mobile (using IP) vs localhost and adjusts the API URL accordingly.

If you see CORS errors, make sure your backend CORS is configured to allow your mobile device's IP.

## Quick Test

### Web Frontend
1. Start both servers (API and Web)
2. On mobile, open: `http://192.168.29.232:3000`
3. You should see the E-Commerce Store homepage
4. Try adding items to cart, signing up, etc.

### Admin Panel
1. Start all three servers (API, Web, and Admin)
2. On mobile, open: `http://192.168.29.232:5173`
3. You should see the Admin Panel login page
4. Login with your admin credentials
5. You can now manage products, orders, and users from your mobile device

## Notes

- The apps automatically switch API URL based on how you access them
- If you access via `localhost` → uses `localhost:5001` for API
- If you access via IP address (e.g., `192.168.29.232`) → uses the same IP for API
- This works automatically, no manual switching needed!
- Admin panel runs on port 5173 (default Vite port)
- Make sure you have admin credentials set up (see `apps/api/src/scripts/createAdmin.js`)

