const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authenticateJWT } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { validateElection, validateCandidate } = require('../middleware/validate');

// Apply JWT authentication and ADMIN role check to all admin routes
router.use(authenticateJWT, authorizeRoles('ADMIN'));

// --- Dashboard ---
router.get('/dashboard', AdminController.getDashboard);

// --- Voter Management ---
router.get('/voters', AdminController.getAllVoters);
router.get('/voters/:id', AdminController.getVoterById);
router.patch('/voters/:id/status', AdminController.toggleVoterStatus);

// --- Election Management ---
router.post('/elections', validateElection, AdminController.createElection);
router.get('/elections', AdminController.getAllElections);
router.get('/elections/:id', AdminController.getElectionById);
router.put('/elections/:id', validateElection, AdminController.updateElection);
router.delete('/elections/:id', AdminController.deleteElection);
router.patch('/elections/:id/status', AdminController.updateElectionStatus);

// --- Candidate Management ---
router.post('/elections/:electionId/candidates', validateCandidate, AdminController.addCandidate);
router.get('/elections/:electionId/candidates', AdminController.getCandidatesByElection);
router.put('/candidates/:id', validateCandidate, AdminController.updateCandidate);
router.delete('/candidates/:id', AdminController.deleteCandidate);

module.exports = router;
