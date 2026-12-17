const { errorResponse } = require('../utils/apiResponse');

// 404 Route Not Found Handler
const notFoundHandler = (req, res, next) => {
  return errorResponse(res, 404, `API Route not found: ${req.method} ${req.originalUrl}`);
};

// Global Error Handler
const globalErrorHandler = (err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  // Handle MySQL duplicate key error (ER_DUP_ENTRY)
  if (err.code === 'ER_DUP_ENTRY') {
    if (err.message.includes('uk_voter_election')) {
      return errorResponse(res, 409, 'Duplicate vote detected! You have already cast your vote in this election.');
    }
    if (err.message.includes('email')) {
      return errorResponse(res, 409, 'An account with this email already exists.');
    }
    if (err.message.includes('voter_id_card')) {
      return errorResponse(res, 409, 'This Voter ID Card number is already registered.');
    }
    return errorResponse(res, 409, 'A record with duplicate unique fields already exists.');
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 401, 'Invalid authentication token.');
  }
  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 401, 'Authentication token has expired. Please login again.');
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return errorResponse(res, statusCode, message, process.env.NODE_ENV === 'development' ? err.stack : null);
};

module.exports = {
  notFoundHandler,
  globalErrorHandler
};
