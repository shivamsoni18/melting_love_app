import Order from '../models/Order.js';
import Product from '../models/Product.js';

// Get dashboard statistics (admin only)
export const getDashboardStats = async (req, res) => {
  try {
    // Get total orders count
    const totalOrders = await Order.countDocuments();

    // Get total revenue (sum of all order totals)
    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' }
        }
      }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Get pending orders count
    const pendingOrders = await Order.countDocuments({ status: 'pending' });

    // Get total products count
    const totalProducts = await Product.countDocuments();

    // Get latest orders (last 5)
    const latestOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('_id total status createdAt userId')
      .lean();

    // Fetch user details for latest orders
    const latestOrdersWithUsers = await Promise.all(
      latestOrders.map(async (order) => {
        try {
          const User = (await import('../models/User.js')).default;
          const user = await User.findById(order.userId).select('name email mobile');
          return {
            ...order,
            user: user ? { name: user.name, email: user.email, mobile: user.mobile } : null
          };
        } catch (error) {
          return {
            ...order,
            user: null
          };
        }
      })
    );

    res.json({
      stats: {
        totalOrders,
        totalRevenue,
        pendingOrders,
        totalProducts
      },
      latestOrders: latestOrdersWithUsers
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

