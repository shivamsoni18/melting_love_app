import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import productRoutes from './routes/products.js';
import authRoutes from './routes/auth.js';
import uploadRoutes from './routes/upload.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import adminRoutes from './routes/admin.js';
import carouselRoutes from './routes/carousel.js';
import announcementBarRoutes from './routes/announcementBar.js';
import couponRoutes from './routes/coupons.js';
import testRoutes from './routes/test.js';
import healthRoute from './routes/health.js';

dotenv.config();
const app = express();

// Trust proxy for accurate IP addresses (important for rate limiting and HTTPS)
app.set('trust proxy', 1);

// HTTPS enforcement in production (skip for OPTIONS preflight requests)
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    // Skip HTTPS redirect for OPTIONS requests (CORS preflight)
    if (req.method === 'OPTIONS') {
      return next();
    }
    // Check if request is secure (HTTPS)
    if (req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    next();
  });
}

// CORS configuration - Allow all origins
// Note: For production, consider restricting to specific origins for better security
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: false, // Must be false when origin is "*"
  preflightContinue: false,
  optionsSuccessStatus: 204
}));

// Handle preflight requests explicitly
app.options('*', cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For file uploads

app.use('/api/health', healthRoute);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/carousel', carouselRoutes);
app.use('/api/announcement-bar', announcementBarRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/test', testRoutes);

// MongoDB connection with improved options for cloud deployments
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not set');
    }

    const connectionOptions = {
      serverSelectionTimeoutMS: 30000, // 30 seconds timeout
      socketTimeoutMS: 45000, // 45 seconds socket timeout
      connectTimeoutMS: 30000, // 30 seconds connection timeout
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 2, // Maintain at least 2 socket connections
      retryWrites: true,
      w: 'majority'
    };

    await mongoose.connect(process.env.MONGO_URI, connectionOptions);
    console.log('✅ MongoDB connected successfully');
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.error('\n📋 IMPORTANT: Your deployment IP is not whitelisted in MongoDB Atlas.');
      console.error('   To fix this:');
      console.error('   1. Go to MongoDB Atlas → Network Access');
      console.error('   2. Click "Add IP Address"');
      console.error('   3. For cloud deployments, add: 0.0.0.0/0 (allows all IPs)');
      console.error('   4. Or add your specific deployment platform IP ranges');
      console.error('   More info: https://www.mongodb.com/docs/atlas/security-whitelist/\n');
    }
    // Don't exit - let the server start and retry connection
    // The connection will be retried automatically by mongoose
  }
};

connectDB();

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
