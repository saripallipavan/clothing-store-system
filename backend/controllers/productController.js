const Product = require('../models/Product');
const Category = require('../models/Category');
const fs = require('fs');
const path = require('path');

// @desc    Get all products (with search, category filter, pagination)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 8;
    const skip = (page - 1) * limit;

    const { search, category, size, minPrice, maxPrice, sort } = req.query;

    let query = {};

    // Search query
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category) {
      // Find category by ID or name
      let catId = category;
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const foundCat = await Category.findOne({ name: { $regex: new RegExp(`^${category}$`, 'i') } });
        if (foundCat) {
          query.category = foundCat._id;
        } else {
          // If category name is passed but not found, force query to return empty
          query.category = '000000000000000000000000';
        }
      }
    }

    // Size filter
    if (size) {
      query.sizes = { $in: [size] };
    }

    // Price range filters
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sort configuration
    let sortBy = { createdAt: -1 };
    if (sort) {
      if (sort === 'priceAsc') sortBy = { price: 1 };
      if (sort === 'priceDesc') sortBy = { price: -1 };
      if (sort === 'nameAsc') sortBy = { name: 1 };
    }

    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category')
      .sort(sortBy)
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: products.length,
      page,
      pages: Math.ceil(total / limit),
      total,
      data: products
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, category, sizes } = req.body;

    if (!name || !description || !price || !quantity || !category) {
      return res.status(400).json({ success: false, message: 'Please specify all required fields' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a product image' });
    }

    // Parse sizes (could be JSON string from FormData)
    let sizeArray = ['S', 'M', 'L', 'XL'];
    if (sizes) {
      try {
        sizeArray = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
      } catch (e) {
        sizeArray = sizes.toString().split(',').map(s => s.trim());
      }
    }

    // Check if category exists
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // Save image filename or path
    const imagePath = `/uploads/${req.file.filename}`;

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      quantity: Number(quantity),
      sizes: sizeArray,
      category,
      image: imagePath
    });

    const populatedProduct = await Product.findById(product._id).populate('category');

    return res.status(201).json({ success: true, data: populatedProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, category, sizes } = req.body;
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check category if provided
    if (category) {
      const categoryDoc = await Category.findById(category);
      if (!categoryDoc) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
      product.category = category;
    }

    // Parse sizes if provided
    if (sizes) {
      try {
        product.sizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
      } catch (e) {
        product.sizes = sizes.toString().split(',').map(s => s.trim());
      }
    }

    // Update fields
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.quantity = quantity !== undefined ? Number(quantity) : product.quantity;

    // Handle new file upload
    if (req.file) {
      // Remove old image file if it exists and is local
      if (product.image && product.image.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', 'public', product.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();

    const populatedProduct = await Product.findById(product._id).populate('category');

    return res.status(200).json({ success: true, data: populatedProduct });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product quantity (Add stock)
// @route   PUT /api/products/:id/quantity
// @access  Private/Admin
exports.updateQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity === undefined || isNaN(quantity)) {
      return res.status(400).json({ success: false, message: 'Please specify a valid quantity value' });
    }

    let product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Quantity update (either add to it or overwrite based on context)
    // Here we support setting quantity directly or adding. Let's make it direct but easy to add.
    // The request fields: "Current Quantity, Add Quantity, Update Quantity".
    // So if the client passes an additional "addQuantity" flag or amount, we add it. Or we just overwrite.
    // Let's check: "Current Quantity, Add Quantity, Update Quantity"
    // Let's implement updating the quantity directly, and we can also add. Let's support:
    // newQuantity = product.quantity + Number(quantity) or overwrite. Let's use direct override but also support optional addition.
    // Let's implement: if body contains "addStock", we add. Otherwise we overwrite.
    const { addStock } = req.body;
    if (addStock) {
      product.quantity += Number(quantity);
    } else {
      product.quantity = Number(quantity);
    }

    await product.save();
    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Remove image file
    if (product.image && product.image.startsWith('/uploads/')) {
      const imgPath = path.join(__dirname, '..', 'public', product.image);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
