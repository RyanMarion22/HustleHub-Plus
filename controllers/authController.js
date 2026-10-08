const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Return only information that is safe to send to the frontend.
const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role
});

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role = req.body.role ?? 'client';

    // Public registration must never create an admin.
    if (!['client', 'freelancer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either client or freelancer.'
      });
    }

    // bcrypt only uses the first 72 bytes of a password.
    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password is too long. Please use a shorter password.'
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: publicUser(newUser)
    });
  } catch (error) {
    // Also handles simultaneous registrations with the same email.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Please check your registration details.'
      });
    }

    console.error('Registration failed:', error.name);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong during registration.'
    });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Password hashes are excluded by default in the User model.
    // Login explicitly requests the hash so bcrypt can check it.
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: '1h'
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    console.error('Login failed:', error.name);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong during login.'
    });
  }
};

module.exports = { register, login };