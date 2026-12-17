const ResultModel = require('../models/resultModel');

class ResultService {
  // Get complete election results
  static async getResults(electionId) {
    const results = await ResultModel.getElectionResults(electionId);
    if (!results) {
      const error = new Error('Election not found.');
      error.statusCode = 404;
      throw error;
    }
    return results;
  }

  // Get turnout statistics
  static async getStatistics(electionId) {
    const stats = await ResultModel.getTurnoutStatistics(electionId);
    return stats;
  }
}

module.exports = ResultService;
