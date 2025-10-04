const axios = require('axios');
const logger = require('../utils/logger');

const ECOSYSTEM_API_URL = 'https://ecosyste.ms/api';

// Configure axios for Ecosyste.ms API
const ecosystemApi = axios.create({
  baseURL: ECOSYSTEM_API_URL,
  headers: {
    'Accept': 'application/json',
    'User-Agent': 'Repo-Finder-API/1.0.0'
  },
  timeout: 10000
});

/**
 * Search repositories using Ecosyste.ms API
 * @param {Object} params - Search parameters
 * @returns {Object} Search results
 */
const searchRepositories = async (params) => {
  try {
    const { query, language, domain, limit = 20 } = params;
    
    logger.info(`Searching repositories via Ecosyste.ms: ${query}`);
    
    // Build search query for Ecosyste.ms
    let searchQuery = query;
    if (language && language !== 'all') {
      searchQuery += ` language:${language}`;
    }
    
    const response = await ecosystemApi.get('/repositories/search', {
      params: {
        q: searchQuery,
        limit: Math.min(limit, 100)
      }
    });
    
    const repositories = response.data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner: {
        login: repo.owner,
        avatar_url: repo.avatar_url,
        html_url: `https://github.com/${repo.owner}`,
        type: 'User'
      },
      description: repo.description,
      html_url: repo.html_url,
      clone_url: repo.clone_url,
      language: repo.language,
      stargazers_count: repo.stars_count || 0,
      watchers_count: repo.stars_count || 0,
      forks_count: repo.forks_count || 0,
      open_issues_count: repo.issues_count || 0,
      created_at: repo.created_at,
      updated_at: repo.updated_at,
      pushed_at: repo.pushed_at,
      size: repo.size || 0,
      default_branch: repo.default_branch || 'main',
      topics: repo.topics || [],
      visibility: repo.private ? 'private' : 'public',
      license: repo.license ? {
        key: repo.license,
        name: repo.license,
        spdx_id: repo.license,
        url: null
      } : null,
      score: repo.score || 0,
      // Ecosyste.ms specific fields
      ecosystem_data: {
        package_manager: repo.package_manager,
        platform: repo.platform,
        dependencies_count: repo.dependencies_count,
        dependents_count: repo.dependents_count,
        downloads: repo.downloads,
        rank: repo.rank
      }
    }));
    
    logger.info(`Found ${repositories.length} repositories via Ecosyste.ms`);
    
    return {
      total_count: repositories.length,
      incomplete_results: false,
      items: repositories,
      source: 'ecosystem'
    };
    
  } catch (error) {
    logger.error('Error searching repositories via Ecosyste.ms:', error.message);
    
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || 'Ecosyste.ms API error';
      
      if (status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else if (status === 404) {
        throw new Error('No repositories found.');
      } else {
        throw new Error(`Ecosyste.ms API error: ${message}`);
      }
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    } else {
      throw new Error('Failed to search repositories via Ecosyste.ms. Please try again later.');
    }
  }
};

/**
 * Get repository details from Ecosyste.ms
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Object} Repository details
 */
const getRepositoryDetails = async (owner, repo) => {
  try {
    logger.info(`Fetching repository details via Ecosyste.ms: ${owner}/${repo}`);
    
    const response = await ecosystemApi.get(`/repositories/lookup`, {
      params: {
        host: 'github.com',
        owner,
        name: repo
      }
    });
    
    const repoData = response.data;
    
    const repository = {
      id: repoData.id,
      name: repoData.name,
      full_name: repoData.full_name,
      owner: {
        login: repoData.owner,
        avatar_url: repoData.avatar_url,
        html_url: `https://github.com/${repoData.owner}`,
        type: 'User'
      },
      description: repoData.description,
      html_url: repoData.html_url,
      clone_url: repoData.clone_url,
      language: repoData.language,
      stargazers_count: repoData.stars_count || 0,
      watchers_count: repoData.stars_count || 0,
      forks_count: repoData.forks_count || 0,
      open_issues_count: repoData.issues_count || 0,
      created_at: repoData.created_at,
      updated_at: repoData.updated_at,
      pushed_at: repoData.pushed_at,
      size: repoData.size || 0,
      default_branch: repoData.default_branch || 'main',
      topics: repoData.topics || [],
      visibility: repoData.private ? 'private' : 'public',
      license: repoData.license ? {
        key: repoData.license,
        name: repoData.license,
        spdx_id: repoData.license,
        url: null
      } : null,
      // Ecosyste.ms specific fields
      ecosystem_data: {
        package_manager: repoData.package_manager,
        platform: repoData.platform,
        dependencies_count: repoData.dependencies_count,
        dependents_count: repoData.dependents_count,
        downloads: repoData.downloads,
        rank: repoData.rank,
        last_synced_at: repoData.last_synced_at
      }
    };
    
    logger.info(`Successfully fetched repository details via Ecosyste.ms: ${owner}/${repo}`);
    
    return repository;
    
  } catch (error) {
    logger.error('Error fetching repository details via Ecosyste.ms:', error.message);
    throw error;
  }
};

/**
 * Get trending repositories from Ecosyste.ms
 * @param {Object} params - Trending parameters
 * @returns {Object} Trending repositories
 */
const getTrendingRepositories = async (params) => {
  try {
    const { language, since = 'daily', limit = 20 } = params;
    
    logger.info(`Fetching trending repositories via Ecosyste.ms: language=${language}, since=${since}`);
    
    const response = await ecosystemApi.get('/repositories/trending', {
      params: {
        language: language !== 'all' ? language : undefined,
        since,
        limit: Math.min(limit, 100)
      }
    });
    
    const repositories = response.data.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner: {
        login: repo.owner,
        avatar_url: repo.avatar_url,
        html_url: `https://github.com/${repo.owner}`,
        type: 'User'
      },
      description: repo.description,
      html_url: repo.html_url,
      language: repo.language,
      stargazers_count: repo.stars_count || 0,
      forks_count: repo.forks_count || 0,
      created_at: repo.created_at,
      updated_at: repo.updated_at,
      pushed_at: repo.pushed_at,
      topics: repo.topics || [],
      visibility: repo.private ? 'private' : 'public',
      score: repo.score || 0,
      trending_data: {
        stars_gained: repo.stars_gained || 0,
        rank: repo.rank,
        period: since
      }
    }));
    
    logger.info(`Found ${repositories.length} trending repositories via Ecosyste.ms`);
    
    return {
      total_count: repositories.length,
      incomplete_results: false,
      items: repositories,
      source: 'ecosystem',
      period: since
    };
    
  } catch (error) {
    logger.error('Error fetching trending repositories via Ecosyste.ms:', error.message);
    throw error;
  }
};

module.exports = {
  searchRepositories,
  getRepositoryDetails,
  getTrendingRepositories
};
