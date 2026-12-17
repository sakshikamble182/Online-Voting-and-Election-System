const VoteModel = require('../models/voteModel');
const ElectionModel = require('../models/electionModel');
const CandidateModel = require('../models/candidateModel');

class VoteService {
  // Get active elections for voting
  static async getActiveElections() {
    return await ElectionModel.getActiveElections();
  }

  // Get candidates for an election
  static async getCandidatesForElection(electionId) {
    const election = await ElectionModel.findById(electionId);
    if (!election) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    return await CandidateModel.findByElectionId(electionId);
  }

  // Check if voter has already voted in this election
  static async getVoterStatus(electionId, voterId) {
    const election = await ElectionModel.findById(electionId);
    if (!election) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }

    const vote = await VoteModel.hasUserVoted(voterId, electionId);
    const now = new Date();
    const isOngoing = election.status === 'ACTIVE' && now >= new Date(election.start_date) && now <= new Date(election.end_date);

    return {
      electionId: Number(electionId),
      electionTitle: election.title,
      hasVoted: !!vote,
      votedAt: vote ? vote.voted_at : null,
      isOngoing,
      status: election.status
    };
  }

  // Submit vote with concurrency and transaction protection
  static async castVote({ electionId, voterId, candidateId, ipAddress }) {
    try {
      const result = await VoteModel.castVoteWithTransaction({
        electionId: Number(electionId),
        voterId: Number(voterId),
        candidateId: Number(candidateId),
        ipAddress
      });

      return {
        success: true,
        message: 'Vote cast successfully!',
        voteConfirmation: {
          voteId: result.voteId,
          electionId: result.electionId,
          timestamp: result.votedAt
        }
      };
    } catch (error) {
      if (error.message === 'ELECTION_NOT_FOUND') {
        const err = new Error('Election not found.');
        err.statusCode = 404;
        throw err;
      }
      if (error.message === 'ELECTION_NOT_ACTIVE') {
        const err = new Error('Voting is closed or election is not currently active.');
        err.statusCode = 400;
        throw err;
      }
      if (error.message === 'INVALID_CANDIDATE') {
        const err = new Error('Selected candidate does not exist or does not belong to this election.');
        err.statusCode = 400;
        throw err;
      }
      if (error.message === 'ALREADY_VOTED') {
        const err = new Error('You have already cast your vote in this election. Multiple voting is strictly prohibited.');
        err.statusCode = 409;
        throw err;
      }
      throw error;
    }
  }
}

module.exports = VoteService;
