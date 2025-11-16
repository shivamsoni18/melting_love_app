// API Configuration for Admin Panel
// Uses environment variable VITE_API_URL if set, otherwise falls back to localhost
export const getApiUrl = () => {
  let apiUrl;
  
  // Check for environment variable first (set in .env file or Vercel)
  if (import.meta.env.VITE_API_URL) {
    apiUrl = import.meta.env.VITE_API_URL;
  } else if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // If on production domain (vercel.app, custom domain, etc.), use production API
    // Don't use local IP for production domains
    if (hostname.includes('vercel.app') || 
        (hostname.includes('.') && !hostname.includes('localhost') && 
         !hostname.includes('127.0.0.1') && !hostname.match(/^192\.168\./))) {
      // Production domain but no env var set - fallback to production API
      apiUrl = 'https://ecomfullstack-production.up.railway.app/api';
    } else {
      // If accessing from mobile device on local network, use the computer's local IP
      const localIP = '192.168.29.232'; // Update this with your local IP
      
      // Check if current hostname is the local IP (mobile device accessing)
      if (hostname === localIP) {
        apiUrl = `http://${localIP}:8080/api`;
      } else {
        // Default to localhost for development on same machine
        apiUrl = 'http://localhost:8080/api';
      }
    }
  } else {
    // Default to localhost for development on same machine
    apiUrl = 'http://localhost:8080/api';
  }
  
  // Log API URL in development or when on production domain (helpful for debugging)
  if (typeof window !== 'undefined' && (import.meta.env.DEV || window.location.hostname.includes('vercel.app'))) {
    console.log('🔗 Admin Panel API URL:', apiUrl);
  }
  
  return apiUrl;
};

// Export a getter function that's called dynamically
export const API_URL = getApiUrl();

