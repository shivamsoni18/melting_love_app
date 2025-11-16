// Centralized API URL helper for client-side
// Uses environment variable NEXT_PUBLIC_API_URL if set, otherwise falls back to localhost
export const getApiUrl = () => {
  // Check for environment variable first (set in .env file)
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  if (typeof window === 'undefined') {
    return 'http://localhost:5001/api';
  }
  
  const localIP = '192.168.29.232'; // Your local IP - update if changed
  
  // If accessing from mobile device (using IP address instead of localhost)
  if (window.location.hostname === localIP || 
      (window.location.hostname !== 'localhost' && 
       window.location.hostname !== '127.0.0.1')) {
    return `http://${localIP}:5001/api`;
  }
  
  // Default to localhost for same-machine access
  return 'http://localhost:5001/api';
};

