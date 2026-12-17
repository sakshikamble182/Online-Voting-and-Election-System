const pool = require('../config/db');

class ElectionModel {
  // Create an election
  static async create({ title, description, start_date, end_date, status = 'UPCOMING', created_by }) {
    const [result] = await pool.query(
      `INSERT INTO elections (title, description, start_date, end_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description || null, start_date, end_date, status, created_by]
    );
    return result.insertId;
  }

  // Find all elections (Admin view)
  static async findAll() {
    const [rows] = await pool.query(
      `SELECT e.*, u.name AS creator_name,
              (SELECT COUNT(*) FROM candidates c WHERE c.election_id = e.id) AS total_candidates,
              (SELECT COUNT(*) FROM votes v WHERE v.election_id = e.id) AS total_votes
       FROM elections e
       LEFT JOIN users u ON e.created_by = u.id
       ORDER BY e.created_at DESC`
    );
    return rows;
  }

  // Find election by ID
  static async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.*, u.name AS creator_name,
              (SELECT COUNT(*) FROM candidates c WHERE c.election_id = e.id) AS total_candidates,
              (SELECT COUNT(*) FROM votes v WHERE v.election_id = e.id) AS total_votes
       FROM elections e
       LEFT JOIN users u ON e.created_by = u.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  // Get active elections for voters (must be ACTIVE status and current time between start and end)
  static async getActiveElections() {
    const [rows] = await pool.query(
      `SELECT e.*, 
              (SELECT COUNT(*) FROM candidates c WHERE c.election_id = e.id) AS candidate_count
       FROM elections e
       WHERE e.status = 'ACTIVE' 
         AND NOW() >= e.start_date 
         AND NOW() <= e.end_date
       ORDER BY e.end_date ASC`
    );
    return rows;
  }

  // Update election details
  static async update(id, { title, description, start_date, end_date, status }) {
    const [result] = await pool.query(
      `UPDATE elections 
       SET title = ?, description = ?, start_date = ?, end_date = ?, status = ?
       WHERE id = ?`,
      [title, description || null, start_date, end_date, status, id]
    );
    return result.affectedRows > 0;
  }

  // Delete election
  static async delete(id) {
    const [result] = await pool.query('DELETE FROM elections WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Update status directly (e.g. Start / End)
  static async updateStatus(id, status) {
    const [result] = await pool.query(
      'UPDATE elections SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }

  // Get stats for admin dashboard
  static async getStats() {
    const [[votersCount]] = await pool.query('SELECT COUNT(*) AS count FROM users WHERE role = "VOTER"');
    const [[electionsCount]] = await pool.query('SELECT COUNT(*) AS count FROM elections');
    const [[activeElectionsCount]] = await pool.query(
      'SELECT COUNT(*) AS count FROM elections WHERE status = "ACTIVE" AND NOW() BETWEEN start_date AND end_date'
    );
    const [[candidatesCount]] = await pool.query('SELECT COUNT(*) AS count FROM candidates');
    const [[votesCount]] = await pool.query('SELECT COUNT(*) AS count FROM votes');

    return {
      totalVoters: votersCount.count,
      totalElections: electionsCount.count,
      activeElections: activeElectionsCount.count,
      totalCandidates: candidatesCount.count,
      totalVotes: votesCount.count
    };
  }
}

module.exports = ElectionModel;
