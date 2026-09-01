const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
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

module.exports = router;