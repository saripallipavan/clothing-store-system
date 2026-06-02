const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clothing_store');
    console.log(`MongoDB Connected (Product Service): ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error in Product Service: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
