import User from '../models/User.js';

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('name mobile role createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Create admin user (admin only)
export const createAdminUser = async (req, res) => {
  try {
    const { name, mobile, password } = req.body;

    // Validate required fields
    if (!name || !mobile || !password) {
      return res.status(400).json({ 
        error: 'Name, mobile, and password are required' 
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if user already exists with mobile
    const existingUser = await User.findOne({ mobile: mobile });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User with this mobile already exists' 
      });
    }

    // Create new admin user
    const adminUser = new User({
      name,
      mobile,
      password,
      role: 'admin',
      isMobileVerified: true // Admin doesn't need OTP verification
    });

    await adminUser.save();

    // Return user without password
    const userResponse = {
      _id: adminUser._id,
      name: adminUser.name,
      mobile: adminUser.mobile,
      role: adminUser.role,
      createdAt: adminUser.createdAt
    };

    res.status(201).json({
      message: 'Admin user created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
};

