const UserModel = require('../models/userModel');
const ElectionModel = require('../models/electionModel');
const CandidateModel = require('../models/candidateModel');

class AdminService {
  // Dashboard stats
  static async getDashboardStats() {
    return await ElectionModel.getStats();
  }

  // Voters management
  static async getAllVoters() {
    return await UserModel.getAllVoters();
  }

  static async getVoterById(id) {
    const voter = await UserModel.findById(id);
    if (!voter || voter.role !== 'VOTER') {
      const error = new Error('Voter not found.');
      error.statusCode = 404;
      throw error;
    }
    return voter;
  }

  static async updateVoterStatus(id, isActive) {
    const voter = await UserModel.findById(id);
    if (!voter || voter.role !== 'VOTER') {
      const error = new Error('Voter not found.');
      error.statusCode = 404;
      throw error;
    }
    await UserModel.updateStatus(id, isActive);
    return { id, is_active: isActive };
  }

  // Election management
  static async createElection(data, adminId) {
    const electionId = await ElectionModel.create({
      ...data,
      created_by: adminId
    });
    return await ElectionModel.findById(electionId);
  }

  static async getAllElections() {
    return await ElectionModel.findAll();
  }

  static async getElectionById(id) {
    const election = await ElectionModel.findById(id);
    if (!election) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    return election;
  }

  static async updateElection(id, data) {
    const existing = await ElectionModel.findById(id);
    if (!existing) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    await ElectionModel.update(id, data);
    return await ElectionModel.findById(id);
  }

  static async deleteElection(id) {
    const existing = await ElectionModel.findById(id);
    if (!existing) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    await ElectionModel.delete(id);
    return { id, message: 'Election deleted successfully' };
  }

  static async updateElectionStatus(id, status) {
    const validStatuses = ['UPCOMING', 'ACTIVE', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      const error = new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }
    const existing = await ElectionModel.findById(id);
    if (!existing) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    await ElectionModel.updateStatus(id, status);
    return { id, status };
  }

  // Candidate management
  static async addCandidate(electionId, candidateData) {
    const election = await ElectionModel.findById(electionId);
    if (!election) {
      const error = new Error('Associated election not found.');
      error.statusCode = 404;
      throw error;
    }

    const candidateId = await CandidateModel.create({
      election_id: electionId,
      ...candidateData
    });
    return await CandidateModel.findById(candidateId);
  }

  static async getCandidatesByElection(electionId) {
    const election = await ElectionModel.findById(electionId);
    if (!election) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    return await CandidateModel.findByElectionId(electionId);
  }

  static async updateCandidate(candidateId, candidateData) {
    const candidate = await CandidateModel.findById(candidateId);
    if (!candidate) {
      const error = new Error('Candidate not found.');
      error.statusCode = 404;
      throw error;
    }
    await CandidateModel.update(candidateId, candidateData);
    return await CandidateModel.findById(candidateId);
  }

  static async deleteCandidate(candidateId) {
    const candidate = await CandidateModel.findById(candidateId);
    if (!candidate) {
      const error = new Error('Candidate not found.');
      error.statusCode = 404;
      throw error;
    }
    await CandidateModel.delete(candidateId);
    return { id: candidateId, message: 'Candidate removed successfully' };
  }
}

module.exports = AdminService;
