const pool = require('../config/db');

class CandidateModel {
  // Create candidate
  static async create({ election_id, name, party, manifesto, symbol_url }) {
    const [result] = await pool.query(
      `INSERT INTO candidates (election_id, name, party, manifesto, symbol_url)
       VALUES (?, ?, ?, ?, ?)`,
      [election_id, name, party, manifesto, symbol_url || null]
    );
    return result.insertId;
  }

  // Find candidates for an election
  static async findByElectionId(electionId) {
    const [rows] = await pool.query(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM votes v WHERE v.candidate_id = c.id) AS votes_count
       FROM candidates c 
       WHERE c.election_id = ?
       ORDER BY c.name ASC`,
      [electionId]
    );
    return rows;
  }

  // Find candidate by ID
  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM candidates WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  // Update candidate
  static async update(id, { name, party, manifesto, symbol_url }) {
    const [result] = await pool.query(
      `UPDATE candidates 
       SET name = ?, party = ?, manifesto = ?, symbol_url = ?
       WHERE id = ?`,
      [name, party, manifesto, symbol_url || null, id]
    );
    return result.affectedRows > 0;
  }

  // Delete candidate
  static async delete(id) {
    const [result] = await pool.query('DELETE FROM candidates WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = CandidateModel;
