const VoteService = require('../services/voteService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class VoteController {
  // Get active elections for voting
  static async getActiveElections(req, res, next) {
    try {
      const elections = await VoteService.getActiveElections();
      return successResponse(res, 200, 'Active elections fetched successfully', elections);
    } catch (error) {
      next(error);
    }
  }

  // Get candidates for an election
  static async getCandidatesForElection(req, res, next) {
    try {
      const candidates = await VoteService.getCandidatesForElection(req.params.electionId);
      return successResponse(res, 200, 'Candidates fetched successfully', candidates);
    } catch (error) {
      next(error);
    }
  }

  // Check if current authenticated voter has voted in this election
  static async getVoteStatus(req, res, next) {
    try {
      const status = await VoteService.getVoterStatus(req.params.electionId, req.user.id);
      return successResponse(res, 200, 'Vote status fetched', status);
    } catch (error) {
      next(error);
    }
  }

  // Cast vote (voterId taken directly from req.user.id)
  static async castVote(req, res, next) {
    try {
      const { candidateId } = req.body;
      const { electionId } = req.params;

      if (!candidateId) {
        return errorResponse(res, 400, 'Candidate ID is required to cast a vote.');
      }

      const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

      const result = await VoteService.castVote({
        electionId,
        voterId: req.user.id,
        candidateId,
        ipAddress
      });

      return successResponse(res, 201, result.message, result.voteConfirmation);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = VoteController;
