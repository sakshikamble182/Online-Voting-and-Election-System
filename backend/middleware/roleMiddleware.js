const { errorResponse } = require('../utils/apiResponse');

/**
 * Role-based Authorization Middleware:
 * Restricts access to specified roles (e.g., 'ADMIN', 'VOTER')
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return errorResponse(res, 403, 'Unauthorized access. Role identification missing.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Forbidden. Access restricted to roles: [${allowedRoles.join(', ')}]. Your role: ${req.user.role}`
      );
    }

    next();
  };
};

module.exports = {
  authorizeRoles
};
