const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Require a valid token and an existing database user.
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const match = authHeader?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'A Bearer token is required. Please log in.'
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Authentication is unavailable. Please try again later.'
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.'
    });
  }

  if (
    !decoded ||
    typeof decoded !== 'object' ||
    typeof decoded.id !== 'string' ||
    !mongoose.isObjectIdOrHexString(decoded.id)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token. Please log in again.'
    });
  }

  try {
    const user = await User.findById(decoded.id)
      .select('_id name email role tokenVersion');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'This account no longer exists. Please log in again.'
      });
    }

    // Reject tokens that were issued before the user's current
    // token version. This allows server-side JWT revocation.
    if (
      typeof decoded.tokenVersion !== 'number' ||
      decoded.tokenVersion !== user.tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        message: 'This session is no longer valid. Please log in again.'
      });
    }

    // Use the current database role, rather than an old token role.
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    console.error('Authentication lookup failed:', error.name);

    return res.status(503).json({
      success: false,
      message: 'Authentication is temporarily unavailable. Please try again.'
    });
  }

  next();
};

// Allow only the roles specified by a route.
// This must be used AFTER protect.
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to continue.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action.'
      });
    }

    next();
  };
};

module.exports = { protect, authorize };