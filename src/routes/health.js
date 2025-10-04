const express = require('express');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/', (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
    }
  };
  
  logger.info('Health check requested');
  res.status(200).json(healthCheck);
});

/**
 * @route   GET /api/health/ready
 * @desc    Readiness check endpoint
 * @access  Public
 */
router.get('/ready', (req, res) => {
  // Add any readiness checks here (database connections, external services, etc.)
  const readinessCheck = {
    status: 'READY',
    timestamp: new Date().toISOString(),
    checks: {
      server: 'OK',
      // Add more checks as needed
    }
  };
  
  res.status(200).json(readinessCheck);
});

/**
 * @route   GET /api/health/live
 * @desc    Liveness check endpoint
 * @access  Public
 */
router.get('/live', (req, res) => {
  const livenessCheck = {
    status: 'ALIVE',
    timestamp: new Date().toISOString()
  };
  
  res.status(200).json(livenessCheck);
});

module.exports = router;
