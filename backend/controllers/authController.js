const AuthService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class AuthController {
  // Register voter
  static async register(req, res, next) {
    try {
      const { name, email, password, voter_id_card, phone } = req.body;
      const data = await AuthService.registerVoter({
        name,
        email,
        password,
        voter_id_card,
        phone
      });
      return successResponse(res, 201, 'Voter registered successfully', data);
    } catch (error) {
      next(error);
    }
  }

  // Login (Admin or Voter)
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const data = await AuthService.login({ email, password });
      return successResponse(res, 200, 'Login successful', data);
    } catch (error) {
      next(error);
    }
  }

  // Get current user profile
  static async getProfile(req, res, next) {
    try {
      const data = await AuthService.getProfile(req.user.id);
      return successResponse(res, 200, 'Profile fetched successfully', data);
    } catch (error) {
      next(error);
    }
  }

  // Logout
  static async logout(req, res) {
    // JWT is stateless; client removes token from storage.
    return successResponse(res, 200, 'Logged out successfully');
  }
}

module.exports = AuthController;
