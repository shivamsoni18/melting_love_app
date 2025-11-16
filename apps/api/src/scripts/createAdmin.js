import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

async function createAdmin(email, password, mobile = null) {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Use provided email or default
    const adminEmail = email || 'admin@example.com';
    const adminPassword = password || 'admin123';
    const adminMobile = mobile || '919876543210';

    // Check if admin already exists (by email or mobile)
    const existingAdmin = await User.findOne({ 
      $or: [
        { email: adminEmail },
        { mobile: adminMobile }
      ]
    });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists with this email or mobile');
      console.log('Email:', existingAdmin.email);
      console.log('Mobile:', existingAdmin.mobile);
      process.exit(0);
    }

    // Create admin user
    // Note: Mobile is required, so we use a default admin mobile number
    const admin = new User({
      name: 'Admin User',
      email: adminEmail,
      mobile: adminMobile, // Required field
      password: adminPassword,
      role: 'admin',
      isMobileVerified: true // Admin doesn't need OTP verification
    });

    await admin.save();
    console.log('✅ Admin user created successfully!');
    console.log('Email:', adminEmail);
    console.log('Mobile:', adminMobile);
    console.log('Password:', adminPassword);
    console.log('⚠️  Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
}

// Get command line arguments: email, password, mobile (optional)
const args = process.argv.slice(2);
const email = args[0] || null;
const password = args[1] || null;
const mobile = args[2] || null;

createAdmin(email, password, mobile);

