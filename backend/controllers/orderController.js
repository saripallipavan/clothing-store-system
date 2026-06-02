const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

// @desc    Get user orders or all orders
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    let orders;

    if (req.role === 'Admin' || req.role === 'SuperAdmin') {
      // Admin sees all orders
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const skip = (page - 1) * limit;

      const total = await Order.countDocuments({});
      orders = await Order.find({})
        .populate('user', 'name email')
        .populate('items.product')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      return res.status(200).json({
        success: true,
        count: orders.length,
        page,
        pages: Math.ceil(total / limit),
        total,
        data: orders
      });
    } else {
      // Customer sees own orders
      orders = await Order.find({ user: req.user.id })
        .populate('items.product')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single order details
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Allow Admins or the owner customer
    if (req.role !== 'Admin' && req.role !== 'SuperAdmin' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new order from cart
// @route   POST /api/orders
// @access  Private/Customer
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    if (!shippingAddress || !shippingAddress.name || !shippingAddress.address || !shippingAddress.phone || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) {
      return res.status(400).json({ success: false, message: 'Please provide full shipping address details' });
    }

    // Retrieve user cart
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    // Verify stock availability and collect items snapshot
    const orderItems = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      const product = item.product;
      if (!product) {
        return res.status(404).json({ success: false, message: 'One of the products in your cart does not exist' });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is out of stock. Available: ${product.quantity}`
        });
      }

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        size: item.size,
        price: product.price
      });

      totalAmount += product.price * item.quantity;
    }

    // Create order document with status "Pending"
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      amount: totalAmount,
      shippingAddress,
      status: 'Pending'
    });

    return res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Confirmed', 'Delivered', 'Cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const oldStatus = order.status;

    // Handle inventory adjustments if status changes to Cancelled
    if (status === 'Cancelled' && oldStatus !== 'Cancelled') {
      // Revert product quantities (add back to stock)
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: item.quantity }
        });
      }
    }

    // If status changes from Cancelled to Confirmed or Delivered, deduct inventory
    if (oldStatus === 'Cancelled' && (status === 'Confirmed' || status === 'Delivered')) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { quantity: -item.quantity }
        });
      }
    }

    order.status = status;
    await order.save();

    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order (Customer own order)
// @route   PUT /api/orders/:id/cancel
// @access  Private/Customer
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: `Cannot cancel an order that is already ${order.status.toLowerCase()}` });
    }

    // Add items back to product inventory
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { quantity: item.quantity }
      });
    }

    order.status = 'Cancelled';
    await order.save();

    return res.status(200).json({ success: true, message: 'Order cancelled successfully', data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
