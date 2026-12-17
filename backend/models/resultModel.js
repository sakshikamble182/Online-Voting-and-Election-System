const pool = require('../config/db');

class ResultModel {
  // Get aggregated results for an election
  static async getElectionResults(electionId) {
    // 1. Fetch Election Info
    const [electionRows] = await pool.query(
      'SELECT id, title, description, status, start_date, end_date FROM elections WHERE id = ?',
      [electionId]
    );

    if (electionRows.length === 0) {
      return null;
    }

    const election = electionRows[0];

    // 2. Fetch Total Votes
    const [[totalVotesRow]] = await pool.query(
      'SELECT COUNT(*) AS total_votes FROM votes WHERE election_id = ?',
      [electionId]
    );
    const totalVotes = totalVotesRow.total_votes || 0;

    // 3. Fetch Candidate Vote Breakdown with Percentages via MySQL Query
    const [candidateResults] = await pool.query(
      `SELECT 
         c.id AS candidate_id,
         c.name AS candidate_name,
         c.party,
         c.symbol_url,
         COUNT(v.id) AS vote_count,
         ROUND(
           IFNULL((COUNT(v.id) / NULLIF(?, 0)) * 100, 0),
           2
         ) AS percentage
       FROM candidates c
       LEFT JOIN votes v ON c.id = v.candidate_id AND v.election_id = c.election_id
       WHERE c.election_id = ?
       GROUP BY c.id, c.name, c.party, c.symbol_url
       ORDER BY vote_count DESC, c.name ASC`,
      [totalVotes, electionId]
    );

    // 4. Calculate Winner / Tie Detection
    let winner = null;
    let isTie = false;
    let tiedCandidates = [];

    if (totalVotes > 0 && candidateResults.length > 0) {
      const highestVotes = candidateResults[0].vote_count;

      if (highestVotes > 0) {
        const topCandidates = candidateResults.filter(c => c.vote_count === highestVotes);

        if (topCandidates.length === 1) {
          winner = topCandidates[0];
        } else {
          isTie = true;
          tiedCandidates = topCandidates;
        }
      }
    }

    return {
      election,
      totalVotes,
      candidates: candidateResults,
      winner,
      isTie,
      tiedCandidates
    };
  }

  // Get voter turnout statistics
  static async getTurnoutStatistics(electionId) {
    const [[votersCount]] = await pool.query('SELECT COUNT(*) AS total_voters FROM users WHERE role = "VOTER" AND is_active = TRUE');
    const [[votesCast]] = await pool.query('SELECT COUNT(*) AS votes_cast FROM votes WHERE election_id = ?', [electionId]);

    const totalVoters = votersCount.total_voters || 0;
    const votesCount = votesCast.votes_cast || 0;
    const turnoutPercentage = totalVoters > 0 ? Number(((votesCount / totalVoters) * 100).toFixed(2)) : 0;

    return {
      totalRegisteredVoters: totalVoters,
      votesCast: votesCount,
      turnoutPercentage
    };
  }
}

module.exports = ResultModel;
