const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/apiResponse');
const userModel = require('../models/userModel');

/**
 * Authentication Middleware:
 * Verifies JWT token from 'Authorization: Bearer <token>' header
 * and attaches user object to req.user.
 */
const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 401, 'Access denied. No authentication token provided.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Verify user exists and is active in database
    const user = await userModel.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 401, 'User account no longer exists.');
    }

    if (!user.is_active) {
      return errorResponse(res, 403, 'Your account has been deactivated. Please contact administrator.');
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      voter_id_card: user.voter_id_card
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 401, 'Session expired. Please log in again.');
    }
    return errorResponse(res, 401, 'Invalid or malformed authentication token.');
  }
};

module.exports = {
  authenticateJWT
};
