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

// PROTECTED PROFILE


// GET /api/auth/profile
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    message: 'You accessed a protected route!',
    user: req.user
  });
});

// =====================================================
// ROLE-BASED ACCESS CONTROL
// =====================================================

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