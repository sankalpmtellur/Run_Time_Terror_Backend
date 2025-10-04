const logger = require('../utils/logger');

/**
 * Global error handling middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // Log error
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }
  
  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }
  
  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }
  
  // Axios errors
  if (err.isAxiosError) {
    if (err.response) {
      // Server responded with error status
      const status = err.response.status;
      const message = err.response.data?.message || 'External API error';
      
      if (status === 401) {
        error = { message: 'Unauthorized access to external API', statusCode: 401 };
      } else if (status === 403) {
        error = { message: 'Rate limit exceeded', statusCode: 429 };
      } else if (status === 404) {
        error = { message: 'Resource not found', statusCode: 404 };
      } else if (status >= 500) {
        error = { message: 'External service unavailable', statusCode: 503 };
      } else {
        error = { message, statusCode: status };
      }
    } else if (err.request) {
      // Request was made but no response received
      error = { message: 'External service timeout', statusCode: 504 };
    } else {
      // Something else happened
      error = { message: 'External service error', statusCode: 502 };
    }
  }
  
  // Default error response
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  
  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  const errorResponse = {
    success: false,
    error: message,
    ...(isDevelopment && { stack: err.stack })
  };
  
  // Add additional error details for specific error types
  if (err.details) {
    errorResponse.details = err.details;
  }
  
  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;
