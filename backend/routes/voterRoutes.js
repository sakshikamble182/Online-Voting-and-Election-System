const express = require('express');
const router = express.Router();
const VoteController = require('../controllers/voteController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Apply JWT authentication
router.use(authenticateJWT);

/**
 * @route   GET /api/voter/elections
 * @desc    Get all active elections currently available for voting
 * @access  Private (VOTER or ADMIN)
 */
router.get('/elections', VoteController.getActiveElections);

/**
 * @route   GET /api/voter/elections/:electionId/candidates
 * @desc    Get all candidate choices for a specific election
 * @access  Private (VOTER or ADMIN)
 */
router.get('/elections/:electionId/candidates', VoteController.getCandidatesForElection);

/**
 * @route   GET /api/voter/elections/:electionId/vote-status
 * @desc    Check whether logged-in voter has already voted in this election
 * @access  Private (VOTER)
 */
router.get('/elections/:electionId/vote-status', authorizeRoles('VOTER'), VoteController.getVoteStatus);

/**
 * @route   POST /api/voter/elections/:electionId/vote
 * @desc    Cast a secure vote for a candidate in an ongoing election
 * @access  Private (VOTER only)
 */
router.post('/elections/:electionId/vote', authorizeRoles('VOTER'), VoteController.castVote);

module.exports = router;
