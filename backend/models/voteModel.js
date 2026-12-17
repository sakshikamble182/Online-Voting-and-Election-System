const pool = require('../config/db');

class VoteModel {
  // Check if a voter has already cast a vote in an election
  static async hasUserVoted(voterId, electionId, connection = null) {
    const executor = connection || pool;
    const [rows] = await executor.query(
      'SELECT id, voted_at FROM votes WHERE voter_id = ? AND election_id = ? LIMIT 1',
      [voterId, electionId]
    );
    return rows.length > 0 ? rows[0] : null;
  }

  // Cast vote within a secure ACID Transaction
  static async castVoteWithTransaction({ electionId, voterId, candidateId, ipAddress }) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Verify election is currently active and within time range (Lock for update / read)
      const [electionRows] = await connection.query(
        'SELECT id, status, start_date, end_date FROM elections WHERE id = ? FOR UPDATE',
        [electionId]
      );

      if (electionRows.length === 0) {
        throw new Error('ELECTION_NOT_FOUND');
      }

      const election = electionRows[0];
      const now = new Date();
      if (election.status !== 'ACTIVE' || now < new Date(election.start_date) || now > new Date(election.end_date)) {
        throw new Error('ELECTION_NOT_ACTIVE');
      }

      // 2. Verify candidate belongs to this election
      const [candidateRows] = await connection.query(
        'SELECT id FROM candidates WHERE id = ? AND election_id = ?',
        [candidateId, electionId]
      );

      if (candidateRows.length === 0) {
        throw new Error('INVALID_CANDIDATE');
      }

      // 3. Double-check duplicate vote inside transaction
      const existingVote = await this.hasUserVoted(voterId, electionId, connection);
      if (existingVote) {
        throw new Error('ALREADY_VOTED');
      }

      // 4. Insert vote (Unique constraint `uk_voter_election` ensures database-level atomicity)
      const [result] = await connection.query(
        `INSERT INTO votes (election_id, voter_id, candidate_id, ip_address)
         VALUES (?, ?, ?, ?)`,
        [electionId, voterId, candidateId, ipAddress || null]
      );

      await connection.commit();
      return {
        voteId: result.insertId,
        electionId,
        votedAt: new Date()
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Get vote counts for an election
  static async getVoteCountsByElection(electionId) {
    const [rows] = await pool.query(
      `SELECT c.id AS candidate_id, c.name, c.party, c.symbol_url,
              COUNT(v.id) AS vote_count
       FROM candidates c
       LEFT JOIN votes v ON c.id = v.candidate_id AND v.election_id = c.election_id
       WHERE c.election_id = ?
       GROUP BY c.id, c.name, c.party, c.symbol_url
       ORDER BY vote_count DESC`,
      [electionId]
    );
    return rows;
  }
}

module.exports = VoteModel;
