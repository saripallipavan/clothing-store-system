const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Role = require('../models/Role');
const UserRole = require('../models/UserRole');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

dotenv.config();

const seed = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store');
    console.log('Database connected!');

    // Clear existing data (optional, but good for clean seed)
    console.log('Clearing old security and product tables...');
    await User.deleteMany({});
    await Role.deleteMany({});
    await UserRole.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});

    // 1. Create Roles
    console.log('Seeding roles...');
    const superAdminRole = await Role.create({ name: 'SuperAdmin' });
    const adminRole = await Role.create({ name: 'Admin' });
    const customerRole = await Role.create({ name: 'Customer' });

    // 2. Create Default Users
    console.log('Seeding default users...');
    
    // SuperAdmin
    const superadmin = await User.create({
      name: 'Pavan SuperAdmin',
      email: 'pavan@superadmin.com',
      phone: '1234567890',
      password: 'Superadmin',
      status: 'Active'
    });
    await UserRole.create({ user: superadmin._id, role: superAdminRole._id });

    // Admin
    const admin = await User.create({
      name: 'Pavan Admin',
      email: 'pavan@admin.com',
      phone: '9876543210',
      password: 'Admin',
      status: 'Active'
    });
    await UserRole.create({ user: admin._id, role: adminRole._id });

    // Customer
    const customer = await User.create({
      name: 'Pavan Customer',
      email: 'pavan@customer.com',
      phone: '5555555555',
      password: 'Customer',
      status: 'Active'
    });
    await UserRole.create({ user: customer._id, role: customerRole._id });
    await Cart.create({ user: customer._id, items: [] });

    // 3. Create Categories
    console.log('Seeding categories...');
    const gentsCategory = await Category.create({ name: 'Gents Wear' });
    const ladiesCategory = await Category.create({ name: 'Ladies Wear' });

    // 4. Create Products
    console.log('Seeding products...');
    const products = [
      {
        name: 'Premium Leather Jacket',
        description: 'Vibrant black premium slim fit leather jacket for men. Perfect for biking and casual outfits.',
        price: 4999,
        quantity: 15,
        sizes: ['S', 'M', 'L', 'XL'],
        category: gentsCategory._id,
        image: '/uploads/gents_jacket.jpg'
      },
      {
        name: 'Classic Navy Blazer',
        description: 'Elegant double-breasted formal blazer in royal navy blue. Features sleek lapels and premium fabric.',
        price: 3499,
        quantity: 20,
        sizes: ['M', 'L', 'XL'],
        category: gentsCategory._id,
        image: '/uploads/gents_suit.jpg'
      },
      {
        name: 'Velvet Evening Dress',
        description: 'Stunning emerald green velvet dress with slit. Ideal for cocktail parties and red-carpet occasions.',
        price: 5999,
        quantity: 8,
        sizes: ['XS', 'S', 'M', 'L'],
        category: ladiesCategory._id,
        image: '/uploads/ladies_dress.jpg'
      },
      {
        name: 'Cashmere Winter Coat',
        description: 'Cozy and warm premium beige cashmere coat. Long sleeves, belted waist, and soft inner lining.',
        price: 7999,
        quantity: 10,
        sizes: ['S', 'M', 'L'],
        category: ladiesCategory._id,
        image: '/uploads/ladies_coat.jpg'
      }
    ];

    await Product.insertMany(products);
    console.log('Products seeded successfully!');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seed();
