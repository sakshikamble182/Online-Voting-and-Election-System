const pool = require('../config/db');

class UserModel {
  // Find user by email
  static async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, voter_id_card, phone, role, is_active, created_at FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  }

  // Find user by Voter ID card
  static async findByVoterIdCard(voterIdCard) {
    const [rows] = await pool.query(
      'SELECT id, name, email, voter_id_card, role FROM users WHERE voter_id_card = ?',
      [voterIdCard]
    );
    return rows[0] || null;
  }

  // Find user by Primary Key id
  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, voter_id_card, phone, role, is_active, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // Create a new user (default role VOTER)
  static async create({ name, email, password_hash, voter_id_card, phone, role = 'VOTER' }) {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, voter_id_card, phone, role) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, password_hash, voter_id_card, phone || null, role]
    );
    return result.insertId;
  }

  // Get all registered voters (for Admin management)
  static async getAllVoters() {
    const [rows] = await pool.query(
      `SELECT id, name, email, voter_id_card, phone, role, is_active, created_at 
       FROM users 
       WHERE role = 'VOTER' 
       ORDER BY created_at DESC`
    );
    return rows;
  }

  // Update voter active status
  static async updateStatus(id, isActive) {
    const [result] = await pool.query(
      'UPDATE users SET is_active = ? WHERE id = ? AND role = "VOTER"',
      [isActive, id]
    );
    return result.affectedRows > 0;
  }

  // Count total registered voters
  static async countVoters() {
    const [rows] = await pool.query(
      'SELECT COUNT(*) AS total FROM users WHERE role = "VOTER"'
    );
    return rows[0].total;
  }
}

module.exports = UserModel;
