const express = require('express');
const { 
  searchRepositories, 
  getRepositoryDetails, 
  getFilteredRepositories 
} = require('../controllers/searchController');
const { 
  validateSearchQuery, 
  validateRepositoryParams, 
  validateFilterQuery 
} = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * @route   GET /api/search
 * @desc    Search repositories based on user query
 * @access  Public
 */
router.get('/', validateSearchQuery, async (req, res, next) => {
  try {
    const { 
      q, 
      sort = 'best-match', 
      order = 'desc', 
      per_page = 10, 
      page = 1,
      language = 'all',
      domain = 'all',
      difficulty = 'all',
      has_good_first_issues = false,
      source = 'github'
    } = req.query;
    
    logger.info(`Search request: ${q}, sort: ${sort}, order: ${order}, page: ${page}, language: ${language}, domain: ${domain}, difficulty: ${difficulty}`);
    
    const results = await searchRepositories({
      query: q,
      sort,
      order,
      per_page: parseInt(per_page),
      page: parseInt(page),
      language,
      domain,
      difficulty,
      has_good_first_issues: has_good_first_issues === 'true',
      source
    });
    
    res.json({
      success: true,
      data: results,
      pagination: {
        page: parseInt(page),
        per_page: parseInt(per_page),
        total: results.total_count || 0,
        total_pages: Math.ceil((results.total_count || 0) / parseInt(per_page))
      },
      filters: results.filters || {}
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/search/repository/:owner/:repo
 * @desc    Get detailed information about a specific repository
 * @access  Public
 */
router.get('/repository/:owner/:repo', validateRepositoryParams, async (req, res, next) => {
  try {
    const { owner, repo } = req.params;
    
    logger.info(`Repository details request: ${owner}/${repo}`);
    
    const repository = await getRepositoryDetails(owner, repo);
    
    res.json({
      success: true,
      data: repository
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/repos
 * @desc    Get filtered and ranked repository list (main endpoint)
 * @access  Public
 */
router.get('/repos', validateFilterQuery, async (req, res, next) => {
  try {
    const { 
      language = 'all', 
      domain = 'all', 
      difficulty = 'all',
      has_good_first_issues = false,
      sort = 'best-match',
      order = 'desc',
      per_page = 10,
      page = 1,
      source = 'github'
    } = req.query;
    
    logger.info(`Filtered repos request: language=${language}, domain=${domain}, difficulty=${difficulty}`);
    
    const results = await getFilteredRepositories({
      language,
      domain,
      difficulty,
      has_good_first_issues: has_good_first_issues === 'true',
      sort,
      order,
      per_page: parseInt(per_page),
      page: parseInt(page),
      source
    });
    
    res.json({
      success: true,
      data: results,
      pagination: {
        page: parseInt(page),
        per_page: parseInt(per_page),
        total: results.total_count || 0,
        total_pages: Math.ceil((results.total_count || 0) / parseInt(per_page))
      },
      filters: results.filters || {}
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/search/trending
 * @desc    Get trending repositories
 * @access  Public
 */
router.get('/trending', async (req, res, next) => {
  try {
    const { 
      language = 'all', 
      since = 'daily', 
      domain = 'all',
      difficulty = 'all',
      per_page = 20,
      source = 'github'
    } = req.query;
    
    logger.info(`Trending repositories request: language=${language}, since=${since}, domain=${domain}`);
    
    // Build query for trending repositories
    let query = 'stars:>1000';
    if (language && language !== 'all') {
      query += ` language:${language}`;
    }
    
    const results = await searchRepositories({
      query,
      sort: 'stars',
      order: 'desc',
      per_page: parseInt(per_page),
      page: 1,
      language,
      domain,
      difficulty,
      source
    });
    
    res.json({
      success: true,
      data: results,
      filters: {
        language: language || 'all',
        domain: domain || 'all',
        difficulty: difficulty || 'all',
        since
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
