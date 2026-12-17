const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const { generateToken } = require('../utils/jwt');

class AuthService {
  // Register a new voter
  static async registerVoter({ name, email, password, voter_id_card, phone }) {
    // 1. Check if email already registered
    const existingUser = await UserModel.findByEmail(email.toLowerCase().trim());
    if (existingUser) {
      const error = new Error('An account with this email address already exists.');
      error.statusCode = 409;
      throw error;
    }

    // 2. Check if Voter ID Card already registered
    const existingCard = await UserModel.findByVoterIdCard(voter_id_card.trim());
    if (existingCard) {
      const error = new Error('A voter with this Voter ID card is already registered.');
      error.statusCode = 409;
      throw error;
    }

    // 3. Hash password with bcrypt (Cost factor 10)
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // 4. Save to MySQL database
    const userId = await UserModel.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password_hash,
      voter_id_card: voter_id_card.trim(),
      phone: phone ? phone.trim() : null,
      role: 'VOTER'
    });

    // 5. Generate JWT token
    const token = generateToken({
      id: userId,
      email: email.toLowerCase().trim(),
      role: 'VOTER'
    });

    return {
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        voter_id_card: voter_id_card.trim(),
        role: 'VOTER'
      }
    };
  }

  // Login user (Admin or Voter)
  static async login({ email, password }) {
    // 1. Find user by email
    const user = await UserModel.findByEmail(email.toLowerCase().trim());
    if (!user) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      throw error;
    }

    // 2. Verify account is active
    if (!user.is_active) {
      const error = new Error('Your account has been deactivated. Please contact administrator.');
      error.statusCode = 403;
      throw error;
    }

    // 3. Compare password with bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid email or password.');
      error.statusCode = 401;
      throw error;
    }

    // 4. Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        voter_id_card: user.voter_id_card,
        role: user.role
      }
    };
  }

  // Get user profile by ID
  static async getProfile(userId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 404;
      throw error;
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      voter_id_card: user.voter_id_card,
      phone: user.phone,
      role: user.role,
      is_active: user.is_active,
      created_at: user.created_at
    };
  }
}

module.exports = AuthService;
