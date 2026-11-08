const express = require('express');
const { rateLimit } = require('express-rate-limit');

const router = express.Router();

const { register, login } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

const {
  registerValidationRules,
  loginValidationRules,
  validate
} = require('../middleware/validators');


// AUTHENTICATION RATE LIMITING


// Limits registration and login requests to 10 per IP
// within a 15-minute window.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.'
  }
});


// REGISTRATION AND LOGIN


// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  registerValidationRules,
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  loginValidationRules,
  validate,
  login
);


// SERVER-SIDE JWT LOGOUT / REVOCATION


// POST /api/auth/logout
router.post('/logout', protect, async (req, res) => {
  try {
    const User = require('../models/User');

    // Incrementing the token version immediately invalidates
    // all JWTs issued with the previous version.
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { tokenVersion: 1 } },
      { new: true }
    ).select('_id tokenVersion');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'This account no longer exists. Please log in again.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logout successful. Your current session has been revoked.'
    });
  } catch (error) {
    console.error('Logout failed:', error.name);

    return res.status(500).json({
      success: false,
      message: 'Something went wrong during logout.'
    });
  }
});


// PROTECTED PROFILE


// GET /api/auth/profile
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    message: 'You accessed a protected route!',
    user: req.user
  });
});


// ROLE-BASED ACCESS CONTROL


// Only clients can access this route.
router.get('/client', protect, authorize('client'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Client access granted.'
  });
});

// Only freelancers can access this route.
router.get('/freelancer', protect, authorize('freelancer'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Freelancer access granted.'
  });
});

// Only admins can access this route.
router.get('/admin', protect, authorize('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access granted.'
  });
});

module.exports = router;