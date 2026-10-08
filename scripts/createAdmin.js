require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error('Add ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to .env.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Enter a valid ADMIN_EMAIL.');
    }

    if (
      password === 'REPLACE_WITH_YOUR_OWN_STRONG_PASSWORD' ||
      password.length < 12 ||
      password.length > 64 ||
      Buffer.byteLength(password, 'utf8') > 72 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9\s]/.test(password)
    ) {
      throw new Error(
        'Use a strong admin password: 12–64 characters, uppercase, lowercase, number and special character; maximum 72 bytes.'
      );
    }

    await connectDB();

    // Wait for the unique email index before creating the account.
    await User.init();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        'An account already uses this email. No account was changed.'
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    });

    console.log('Admin account created successfully.');
  } catch (error) {
    if (error.code === 11000) {
      console.error('An account already uses this email. No account was changed.');
    } else if (error.name === 'Error') {
      console.error(error.message);
    } else {
      console.error('Admin creation failed. Error type:', error.name);
    }

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();