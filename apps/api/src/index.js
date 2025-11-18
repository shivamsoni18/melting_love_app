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

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
