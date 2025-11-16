// API Configuration
// Uses environment variable NEXT_PUBLIC_API_URL if set, otherwise falls back to localhost
// In Next.js, NEXT_PUBLIC_* variables are automatically available in the browser
export const getApiUrl = () => {
  let apiUrl;
  
  // Check for environment variable first (set in .env file or Vercel)
  // process.env.NEXT_PUBLIC_* is available in both server and client components
  if (process.env.NEXT_PUBLIC_API_URL) {
    apiUrl = process.env.NEXT_PUBLIC_API_URL;
  } else if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // If on production domain (vercel.app, custom domain, etc.), use production API
    // Don't use local IP for production domains
    if (hostname.includes('vercel.app') || 
        (hostname.includes('.') && !hostname.includes('localhost') && 
         !hostname.includes('127.0.0.1') && !hostname.match(/^192\.168\./))) {
      // Production domain but no env var set - this shouldn't happen, but fallback to production API
      apiUrl = 'https://ecomfullstack-production.up.railway.app/api';
    } else {
      // If accessing from mobile device on local network, use the computer's local IP
      const localIP = '192.168.29.232'; // Update this with your local IP
      
      // Check if current hostname is the local IP (mobile device accessing)
      if (hostname === localIP) {
        apiUrl = `http://${localIP}:5001/api`;
      } else {
        // Default to localhost for development on same machine
        apiUrl = 'http://localhost:5001/api';
      }
    }
  } else {
    // Default to localhost for development on same machine
    apiUrl = 'http://localhost:5001/api';
  }
  
  // Log API URL in development or when on production domain (helpful for debugging)
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (process.env.NODE_ENV === 'development' || hostname.includes('vercel.app')) {
      console.log('🔗 Web App API URL:', apiUrl);
    }
  }
  
  return apiUrl;
};

// Export a getter function that's called dynamically
export const API_URL = getApiUrl();

