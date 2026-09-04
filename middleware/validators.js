const { body, validationResult } = require('express-validator');

// Rules for the register endpoint
const registerValidationRules = [
  body('name')
    .isString()
    .withMessage('Name must be a text value.')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters.')
    .matches(/^[A-Za-zÀ-ÿ\s'-]+$/)
    .withMessage('Name may only contain letters, spaces, apostrophes and hyphens.'),

  body('email')
    .isString()
    .withMessage('Email must be a text value.')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isLength({ max: 254 })
    .withMessage('Email must not exceed 254 characters.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .isString()
    .withMessage('Password must be a text value.')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter.')
    .matches(/\d/)
    .withMessage('Password must contain at least one number.')
    .matches(/[!@#$%^&*(),.?":{}|<>_\-\\[\]/~`+=;' ]/)
    .withMessage('Password must contain at least one special character.'),

  body('role')
    .optional()
    .isString()
    .withMessage('Role must be a text value.')
    .isIn(['client', 'freelancer'])
    .withMessage('Role must be either client or freelancer.')
];

// Rules for the login endpoint
const loginValidationRules = [
  body('email')
    .isString()
    .withMessage('Email must be a text value.')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isLength({ max: 254 })
    .withMessage('Email must not exceed 254 characters.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('password')
    .isString()
    .withMessage('Password must be a text value.')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ max: 128 })
    .withMessage('Password must not exceed 128 characters.')
];

// Handles validation errors consistently
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }

  next();
};

module.exports = {
  registerValidationRules,
  loginValidationRules,
  validate
};