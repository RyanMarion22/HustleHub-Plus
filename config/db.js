const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing.');
  }

  const databaseName =
    process.env.MONGO_DB_NAME || 'hustlehub';

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: databaseName,
    serverSelectionTimeoutMS: 10000
  });

  console.log(`MongoDB connected successfully: ${databaseName}`);
};

module.exports = connectDB;