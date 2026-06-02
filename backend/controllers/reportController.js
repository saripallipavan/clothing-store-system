const Order = require('../models/Order');
const User = require('../models/User');
const UserRole = require('../models/UserRole');
const Role = require('../models/Role');
const Product = require('../models/Product');

// @desc    Get dashboard reports statistics (Admin only)
// @route   GET /api/reports/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Total Customers Count
    const customerRole = await Role.findOne({ name: 'Customer' });
    let totalCustomers = 0;
    if (customerRole) {
      totalCustomers = await UserRole.countDocuments({ role: customerRole._id });
    } else {
      totalCustomers = await User.countDocuments({});
    }

    // 2. Total Orders & Revenue
    const orders = await Order.find({ status: { $ne: 'Cancelled' } });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);

    // 3. Monthly Sales Analytics (Last 6 Months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlySalesStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $ne: 'Cancelled' }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          sales: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format monthly sales data for frontend charts
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySales = [];
    
    // Fill in last 6 months (even if some have 0 sales)
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();
      
      const matched = monthlySalesStats.find(
        (s) => s._id.month === mIdx + 1 && s._id.year === yr
      );

      monthlySales.push({
        month: `${months[mIdx]} ${yr}`,
        revenue: matched ? matched.sales : 0,
        orders: matched ? matched.count : 0
      });
    }

    // 4. Best Selling Products (Top 5)
    const bestSellers = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 }
    ]);

    // Populate product names
    const populatedBestSellers = await Promise.all(
      bestSellers.map(async (item) => {
        const product = await Product.findById(item._id).select('name price');
        return {
          name: product ? product.name : 'Unknown Product',
          unitsSold: item.unitsSold,
          revenue: item.revenue
        };
      })
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalOrders,
        totalRevenue,
        monthlySales,
        bestSellers: populatedBestSellers
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
