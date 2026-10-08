const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { registerValidationRules, loginValidationRules, validate } = require('../middleware/validators');

// POST /api/auth/register — validated first, then handled
router.post('/register', registerValidationRules, validate, register);

// POST /api/auth/login — validated first, then handled
router.post('/login', loginValidationRules, validate, login);

// GET /api/auth/profile — PROTECTED
router.get('/profile', protect, (req, res) => {
  res.status(200).json({
    message: 'You accessed a protected route!',
    user: req.user
  });
});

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