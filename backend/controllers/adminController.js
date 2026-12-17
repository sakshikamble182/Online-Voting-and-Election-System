const AdminService = require('../services/adminService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

class AdminController {
  // Get admin dashboard stats
  static async getDashboard(req, res, next) {
    try {
      const stats = await AdminService.getDashboardStats();
      return successResponse(res, 200, 'Dashboard statistics fetched', stats);
    } catch (error) {
      next(error);
    }
  }

  // Voters
  static async getAllVoters(req, res, next) {
    try {
      const voters = await AdminService.getAllVoters();
      return successResponse(res, 200, 'Voters retrieved', voters);
    } catch (error) {
      next(error);
    }
  }

  static async getVoterById(req, res, next) {
    try {
      const voter = await AdminService.getVoterById(req.params.id);
      return successResponse(res, 200, 'Voter details retrieved', voter);
    } catch (error) {
      next(error);
    }
  }

  static async toggleVoterStatus(req, res, next) {
    try {
      const { is_active } = req.body;
      const result = await AdminService.updateVoterStatus(req.params.id, is_active);
      return successResponse(res, 200, 'Voter status updated', result);
    } catch (error) {
      next(error);
    }
  }

  // Elections
  static async createElection(req, res, next) {
    try {
      const election = await AdminService.createElection(req.body, req.user.id);
      return successResponse(res, 201, 'Election created successfully', election);
    } catch (error) {
      next(error);
    }
  }

  static async getAllElections(req, res, next) {
    try {
      const elections = await AdminService.getAllElections();
      return successResponse(res, 200, 'Elections retrieved', elections);
    } catch (error) {
      next(error);
    }
  }

  static async getElectionById(req, res, next) {
    try {
      const election = await AdminService.getElectionById(req.params.id);
      return successResponse(res, 200, 'Election details retrieved', election);
    } catch (error) {
      next(error);
    }
  }

  static async updateElection(req, res, next) {
    try {
      const updated = await AdminService.updateElection(req.params.id, req.body);
      return successResponse(res, 200, 'Election updated successfully', updated);
    } catch (error) {
      next(error);
    }
  }

  static async deleteElection(req, res, next) {
    try {
      const result = await AdminService.deleteElection(req.params.id);
      return successResponse(res, 200, 'Election deleted successfully', result);
    } catch (error) {
      next(error);
    }
  }

  static async updateElectionStatus(req, res, next) {
    try {
      const { status } = req.body;
      const result = await AdminService.updateElectionStatus(req.params.id, status);
      return successResponse(res, 200, `Election status updated to ${status}`, result);
    } catch (error) {
      next(error);
    }
  }

  // Candidates
  static async addCandidate(req, res, next) {
    try {
      const candidate = await AdminService.addCandidate(req.params.electionId, req.body);
      return successResponse(res, 201, 'Candidate added successfully', candidate);
    } catch (error) {
      next(error);
    }
  }

  static async getCandidatesByElection(req, res, next) {
    try {
      const candidates = await AdminService.getCandidatesByElection(req.params.electionId);
      return successResponse(res, 200, 'Candidates retrieved', candidates);
    } catch (error) {
      next(error);
    }
  }

  static async updateCandidate(req, res, next) {
    try {
      const updated = await AdminService.updateCandidate(req.params.id, req.body);
      return successResponse(res, 200, 'Candidate updated successfully', updated);
    } catch (error) {
      next(error);
    }
  }

  static async deleteCandidate(req, res, next) {
    try {
      const result = await AdminService.deleteCandidate(req.params.id);
      return successResponse(res, 200, 'Candidate deleted successfully', result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;
