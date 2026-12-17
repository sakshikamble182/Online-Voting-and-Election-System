const express = require('express');
const router = express.Router();
const pool = require('../config/db');

/**
 * @route   GET /api/health
 * @desc    Health check endpoint to verify backend server & database status
 * @access  Public
 */
router.get('/health', async (req, res) => {
  let dbStatus = 'DISCONNECTED';
  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    dbStatus = 'CONNECTED';
  } catch (error) {
    dbStatus = 'FAILED: ' + error.message;
  }

  res.status(200).json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: dbStatus,
    service: 'Online Voting System API'
  });
});

module.exports = router;
