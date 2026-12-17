const express = require('express');
const router = express.Router();
const ResultController = require('../controllers/resultController');
const { authenticateJWT } = require('../middleware/authMiddleware');

// Results can be viewed by all authenticated users (both Voter and Admin)
router.use(authenticateJWT);

/**
 * @route   GET /api/elections/:electionId/results
 * @desc    Get aggregated vote tally, winner information, and candidate percentages
 * @access  Private (Authenticated)
 */
router.get('/:electionId/results', ResultController.getResults);

/**
 * @route   GET /api/elections/:electionId/statistics
 * @desc    Get turnout statistics for an election
 * @access  Private (Authenticated)
 */
router.get('/:electionId/statistics', ResultController.getStatistics);

module.exports = router;
