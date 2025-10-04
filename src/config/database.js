// Database configuration file
// This file can be extended to include database connections if needed in the future

const config = {
  // MongoDB configuration (if needed in the future)
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/repo-finder',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },
  
  // Redis configuration (if needed for caching)
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || null,
    db: process.env.REDIS_DB || 0,
    retryDelayOnFailover: 100,
    enableReadyCheck: false,
    maxRetriesPerRequest: null,
  },
  
  // GitHub API configuration
  github: {
    baseUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
    token: process.env.GITHUB_TOKEN,
    timeout: 10000,
    retries: 3,
    retryDelay: 1000
  }
};

module.exports = config;
