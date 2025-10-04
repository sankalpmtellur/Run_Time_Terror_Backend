const axios = require('axios');
const logger = require('../utils/logger');
const { getDifficultyAnalysis } = require('../utils/difficultyCalculator');
const ecosystemApi = require('../services/ecosystemApi');

const GITHUB_API_URL = process.env.GITHUB_API_URL || 'https://api.github.com';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// Configure axios defaults
const githubApi = axios.create({
  baseURL: GITHUB_API_URL,
  headers: {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'Repo-Finder-API/1.0.0'
  },
  timeout: 10000
});

// Add GitHub token if available
if (GITHUB_TOKEN) {
  githubApi.defaults.headers.common['Authorization'] = `token ${GITHUB_TOKEN}`;
}

/**
 * Search repositories using GitHub API or Ecosyste.ms
 * @param {Object} params - Search parameters
 * @returns {Object} Search results
 */
const searchRepositories = async (params) => {
  try {
    const { 
      query, 
      sort, 
      order, 
      per_page, 
      page, 
      language, 
      domain, 
      difficulty, 
      has_good_first_issues,
      source = 'github' 
    } = params;
    
    logger.info(`Searching repositories with query: ${query}, source: ${source}`);
    
    let response;
    
    if (source === 'ecosystem') {
      response = await ecosystemApi.searchRepositories({
        query,
        language,
        domain,
        limit: per_page
      });
    } else {
      // Build GitHub search query with filters
      let searchQuery = query;
      
      if (language && language !== 'all') {
        searchQuery += ` language:${language}`;
      }
      
      if (has_good_first_issues) {
        searchQuery += ' label:"good first issue"';
      }
      
      // Add domain-specific search terms (simplified)
      if (domain && domain !== 'all') {
        const domainTerms = getDomainFilters(domain);
        if (domainTerms.length > 0) {
          searchQuery += ` ${domainTerms.slice(0, 2).join(' ')}`;
        }
      }
      
      logger.info(`GitHub search query: ${searchQuery}`);
      
      const githubResponse = await githubApi.get('/search/repositories', {
        params: {
          q: searchQuery,
          sort,
          order,
          per_page: Math.min(per_page, 100), // GitHub API limit
          page
        }
      });
      
      response = {
        total_count: githubResponse.data.total_count,
        incomplete_results: githubResponse.data.incomplete_results,
        items: githubResponse.data.items,
        source: 'github'
      };
    }
    
    // Process repositories and add difficulty analysis
    const repositories = response.items.map(repo => {
      const baseRepo = {
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        owner: {
          login: repo.owner.login,
          avatar_url: repo.owner.avatar_url,
          html_url: repo.owner.html_url,
          type: repo.owner.type
        },
        description: repo.description,
        html_url: repo.html_url,
        clone_url: repo.clone_url,
        ssh_url: repo.ssh_url,
        language: repo.language,
        languages_url: repo.languages_url,
        stargazers_count: repo.stargazers_count,
        watchers_count: repo.watchers_count,
        forks_count: repo.forks_count,
        open_issues_count: repo.open_issues_count,
        created_at: repo.created_at,
        updated_at: repo.updated_at,
        pushed_at: repo.pushed_at,
        size: repo.size,
        default_branch: repo.default_branch,
        topics: repo.topics || [],
        visibility: repo.visibility || (repo.private ? 'private' : 'public'),
        license: repo.license ? {
          key: repo.license.key,
          name: repo.license.name,
          spdx_id: repo.license.spdx_id,
          url: repo.license.url
        } : null,
        score: repo.score,
        has_good_first_issues: checkGoodFirstIssues(repo),
        source: response.source || 'github'
      };
      
      // Add ecosystem-specific data if available
      if (repo.ecosystem_data) {
        baseRepo.ecosystem_data = repo.ecosystem_data;
      }
      
      // Calculate difficulty
      baseRepo.difficulty = getDifficultyAnalysis(baseRepo, domain);
      
      return baseRepo;
    });
    
    // Filter by difficulty if specified
    let filteredRepos = repositories;
    if (difficulty && difficulty !== 'all') {
      filteredRepos = repositories.filter(repo => 
        repo.difficulty.level.toLowerCase() === difficulty.toLowerCase()
      );
    }
    
    // Sort by difficulty score if requested
    if (sort === 'difficulty') {
      filteredRepos.sort((a, b) => b.difficulty.score - a.difficulty.score);
    }
    
    logger.info(`Found ${filteredRepos.length} repositories (${repositories.length} total, filtered by difficulty: ${difficulty || 'none'})`);
    
    return {
      total_count: response.total_count,
      incomplete_results: response.incomplete_results,
      items: filteredRepos,
      source: response.source,
      filters: {
        language: language || 'all',
        domain: domain || 'all',
        difficulty: difficulty || 'all',
        has_good_first_issues: has_good_first_issues || false
      }
    };
    
  } catch (error) {
    logger.error('Error searching repositories:', error.message);
    
    if (error.response) {
      // API error
      const status = error.response.status;
      const message = error.response.data?.message || 'API error';
      
      if (status === 401) {
        throw new Error('GitHub API authentication required. Please add a GITHUB_TOKEN to your environment variables.');
      } else if (status === 403) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else if (status === 422) {
        throw new Error(`Invalid search parameters: ${message}`);
      } else if (status === 404) {
        throw new Error('No repositories found.');
      } else {
        throw new Error(`API error: ${message}`);
      }
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    } else {
      throw new Error('Failed to search repositories. Please try again later.');
    }
  }
};

/**
 * Get detailed information about a specific repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Object} Repository details
 */
const getRepositoryDetails = async (owner, repo) => {
  try {
    logger.info(`Fetching repository details: ${owner}/${repo}`);
    
    const [repoResponse, languagesResponse, readmeResponse] = await Promise.allSettled([
      githubApi.get(`/repos/${owner}/${repo}`),
      githubApi.get(`/repos/${owner}/${repo}/languages`),
      githubApi.get(`/repos/${owner}/${repo}/readme`)
    ]);
    
    if (repoResponse.status === 'rejected') {
      const error = repoResponse.reason;
      if (error.response?.status === 404) {
        throw new Error('Repository not found.');
      }
      throw new Error(`Failed to fetch repository: ${error.message}`);
    }
    
    const repository = repoResponse.value.data;
    const languages = languagesResponse.status === 'fulfilled' ? languagesResponse.value.data : {};
    const readme = readmeResponse.status === 'fulfilled' ? {
      content: readmeResponse.value.data.content,
      encoding: readmeResponse.value.data.encoding,
      name: readmeResponse.value.data.name,
      path: readmeResponse.value.data.path,
      sha: readmeResponse.value.data.sha,
      size: readmeResponse.value.data.size,
      url: readmeResponse.value.data.url,
      html_url: readmeResponse.value.data.html_url,
      download_url: readmeResponse.value.data.download_url
    } : null;
    
    const detailedRepo = {
      id: repository.id,
      name: repository.name,
      full_name: repository.full_name,
      owner: {
        login: repository.owner.login,
        id: repository.owner.id,
        avatar_url: repository.owner.avatar_url,
        html_url: repository.owner.html_url,
        type: repository.owner.type,
        site_admin: repository.owner.site_admin
      },
      description: repository.description,
      html_url: repository.html_url,
      clone_url: repository.clone_url,
      ssh_url: repository.ssh_url,
      language: repository.language,
      languages: languages,
      stargazers_count: repository.stargazers_count,
      watchers_count: repository.watchers_count,
      forks_count: repository.forks_count,
      open_issues_count: repository.open_issues_count,
      created_at: repository.created_at,
      updated_at: repository.updated_at,
      pushed_at: repository.pushed_at,
      size: repository.size,
      default_branch: repository.default_branch,
      topics: repository.topics || [],
      visibility: repository.visibility || (repository.private ? 'private' : 'public'),
      license: repository.license ? {
        key: repository.license.key,
        name: repository.license.name,
        spdx_id: repository.license.spdx_id,
        url: repository.license.url
      } : null,
      has_issues: repository.has_issues,
      has_projects: repository.has_projects,
      has_downloads: repository.has_downloads,
      has_wiki: repository.has_wiki,
      has_pages: repository.has_pages,
      archived: repository.archived,
      disabled: repository.disabled,
      fork: repository.fork,
      forks: repository.forks,
      open_issues: repository.open_issues,
      watchers: repository.watchers,
      readme: readme
    };
    
    logger.info(`Successfully fetched repository details: ${owner}/${repo}`);
    
    return detailedRepo;
    
  } catch (error) {
    logger.error('Error fetching repository details:', error.message);
    throw error;
  }
};

/**
 * Get domain-specific search filters
 * @param {string} domain - Domain name
 * @returns {Array} Array of search filters
 */
const getDomainFilters = (domain) => {
  const domainFilters = {
    web: ['frontend', 'web', 'ui', 'ux', 'react', 'vue', 'angular', 'svelte', 'html', 'css', 'javascript'],
    mobile: ['mobile', 'ios', 'android', 'react-native', 'flutter', 'swift', 'kotlin'],
    desktop: ['desktop', 'gui', 'electron', 'qt', 'gtk', 'win32'],
    backend: ['backend', 'api', 'server', 'database', 'microservice', 'rest', 'graphql'],
    data: ['data', 'ml', 'ai', 'analytics', 'visualization', 'pandas', 'numpy', 'tensorflow'],
    devops: ['devops', 'ci', 'cd', 'docker', 'kubernetes', 'terraform', 'ansible'],
    game: ['game', 'gaming', 'unity', 'unreal', 'opengl', 'directx', 'sdl'],
    blockchain: ['blockchain', 'crypto', 'ethereum', 'bitcoin', 'defi', 'nft']
  };
  
  return domainFilters[domain.toLowerCase()] || [];
};

/**
 * Check if repository has good first issues
 * @param {Object} repo - Repository object
 * @returns {boolean} True if has good first issues
 */
const checkGoodFirstIssues = (repo) => {
  // This is a simplified check - in a real implementation,
  // you might want to fetch issues from the GitHub API
  return repo.topics?.some(topic => 
    topic.toLowerCase().includes('good-first-issue') ||
    topic.toLowerCase().includes('beginner') ||
    topic.toLowerCase().includes('easy')
  ) || false;
};

/**
 * Get repositories with advanced filtering
 * @param {Object} params - Filter parameters
 * @returns {Object} Filtered repositories
 */
const getFilteredRepositories = async (params) => {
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
    } = params;
    
    // Build search query based on filters
    let query = 'stars:>10'; // Start with a basic query for popular repos
    
    if (language !== 'all') {
      query += ` language:${language}`;
    }
    
    if (has_good_first_issues) {
      query += ' label:"good first issue"';
    }
    
    // Add domain-specific search terms
    if (domain !== 'all') {
      const domainTerms = getDomainFilters(domain);
      if (domainTerms.length > 0) {
        // Add domain terms as search keywords
        query += ` ${domainTerms.slice(0, 3).join(' ')}`;
      }
    }
    
    const results = await searchRepositories({
      query,
      language,
      domain,
      difficulty,
      has_good_first_issues,
      sort,
      order,
      per_page,
      page,
      source
    });
    
    return results;
    
  } catch (error) {
    logger.error('Error getting filtered repositories:', error.message);
    throw error;
  }
};

module.exports = {
  searchRepositories,
  getRepositoryDetails,
  getFilteredRepositories,
  getDomainFilters,
  checkGoodFirstIssues
};
