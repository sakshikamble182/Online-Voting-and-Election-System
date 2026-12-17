const ResultService = require('../services/resultService');
const { successResponse } = require('../utils/apiResponse');

class ResultController {
  // Get election results
  static async getResults(req, res, next) {
    try {
      const data = await ResultService.getResults(req.params.electionId);
      return successResponse(res, 200, 'Election results fetched successfully', data);
    } catch (error) {
      next(error);
    }
  }

  // Get turnout statistics
  static async getStatistics(req, res, next) {
    try {
      const data = await ResultService.getStatistics(req.params.electionId);
      return successResponse(res, 200, 'Election statistics fetched successfully', data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ResultController;
