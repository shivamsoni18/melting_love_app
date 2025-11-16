import dotenv from 'dotenv';

dotenv.config();

export const env = {
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret',
  
  // OTP Configuration
  OTP_EXP_MINUTES: parseInt(process.env.OTP_EXP_MINUTES || '5', 10),
  
  // SMS Provider Configuration
  SMS_PROVIDER: process.env.SMS_PROVIDER || 'twilio',
  TWILIO_SID: process.env.TWILIO_SID || '',
  TWILIO_AUTH: process.env.TWILIO_AUTH || '',
  TWILIO_PHONE: process.env.TWILIO_PHONE || '',
  TWILIO_VERIFY_SERVICE_SID: process.env.TWILIO_VERIFY_SERVICE_SID || '',
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY || '',
  FAST2SMS_SENDER_ID: process.env.FAST2SMS_SENDER_ID || '',
  DLT_TEMPLATE_ID: process.env.DLT_TEMPLATE_ID || '',
  DLT_SENDER_ID: process.env.DLT_SENDER_ID || '',
  
  // Admin Configuration
  ADMIN_PHONE: process.env.ADMIN_PHONE || '',
  ADMIN_MOBILE: process.env.ADMIN_MOBILE || '',
  
  // Database
  MONGO_URI: process.env.MONGO_URI || '',
  
  // Server
  PORT: process.env.PORT || 5001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Cloudinary (if needed elsewhere)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  CLOUDINARY_UPLOAD_PRESET: process.env.CLOUDINARY_UPLOAD_PRESET || '',
  
  // Resend Email Configuration
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || 'Cellentric Gadgets Hub <no-reply@cellentric.com>',
  
  // CORS Configuration
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS || '',
  
  // GitHub Configuration
  GITHUB_TOKEN: process.env.GITHUB_TOKEN || ''
};

export default env;

