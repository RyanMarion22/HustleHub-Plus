const mongoose = require('mongoose');

const connectDB = async () => {
     
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing from .env');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: 'hustlehub',
    serverSelectionTimeoutMS: 10000
  });

  console.log('MongoDB connected successfully: hustlehub');
};

module.exports = connectDB;