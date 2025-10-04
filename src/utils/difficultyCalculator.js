/**
 * Difficulty Calculator Utility
 * Calculates repository difficulty based on various metadata
 */

/**
 * Calculate difficulty level based on repository metadata
 * @param {Object} repo - Repository object
 * @returns {Object} Difficulty information
 */
const calculateDifficulty = (repo) => {
  const {
    stargazers_count = 0,
    forks_count = 0,
    open_issues_count = 0,
    size = 0,
    language,
    created_at,
    updated_at,
    topics = [],
    has_good_first_issues = false
  } = repo;

  let score = 0;
  const factors = [];

  // Size factor (0-30 points)
  if (size < 1000) {
    score += 30;
    factors.push({ name: 'Small codebase', weight: 30, value: 'Small' });
  } else if (size < 10000) {
    score += 20;
    factors.push({ name: 'Medium codebase', weight: 20, value: 'Medium' });
  } else if (size < 50000) {
    score += 10;
    factors.push({ name: 'Large codebase', weight: 10, value: 'Large' });
  } else {
    score += 0;
    factors.push({ name: 'Very large codebase', weight: 0, value: 'Very Large' });
  }

  // Popularity factor (0-25 points)
  const totalEngagement = stargazers_count + forks_count;
  if (totalEngagement < 10) {
    score += 25;
    factors.push({ name: 'Low popularity', weight: 25, value: 'Low' });
  } else if (totalEngagement < 100) {
    score += 20;
    factors.push({ name: 'Moderate popularity', weight: 20, value: 'Moderate' });
  } else if (totalEngagement < 1000) {
    score += 10;
    factors.push({ name: 'High popularity', weight: 10, value: 'High' });
  } else {
    score += 0;
    factors.push({ name: 'Very high popularity', weight: 0, value: 'Very High' });
  }

  // Issue complexity factor (0-20 points)
  const issueRatio = open_issues_count / Math.max(stargazers_count, 1);
  if (issueRatio < 0.01) {
    score += 20;
    factors.push({ name: 'Low issue complexity', weight: 20, value: 'Low' });
  } else if (issueRatio < 0.05) {
    score += 15;
    factors.push({ name: 'Moderate issue complexity', weight: 15, value: 'Moderate' });
  } else if (issueRatio < 0.1) {
    score += 10;
    factors.push({ name: 'High issue complexity', weight: 10, value: 'High' });
  } else {
    score += 0;
    factors.push({ name: 'Very high issue complexity', weight: 0, value: 'Very High' });
  }

  // Good first issues bonus (0-15 points)
  if (has_good_first_issues) {
    score += 15;
    factors.push({ name: 'Has good first issues', weight: 15, value: 'Yes' });
  } else {
    score += 0;
    factors.push({ name: 'Has good first issues', weight: 0, value: 'No' });
  }

  // Language difficulty factor (0-10 points)
  const beginnerLanguages = ['html', 'css', 'javascript', 'python', 'ruby', 'php'];
  const intermediateLanguages = ['java', 'c#', 'go', 'rust', 'swift', 'kotlin'];
  const advancedLanguages = ['c', 'c++', 'assembly', 'haskell', 'ocaml', 'erlang'];

  if (language) {
    const lang = language.toLowerCase();
    if (beginnerLanguages.includes(lang)) {
      score += 10;
      factors.push({ name: 'Beginner-friendly language', weight: 10, value: language });
    } else if (intermediateLanguages.includes(lang)) {
      score += 5;
      factors.push({ name: 'Intermediate language', weight: 5, value: language });
    } else if (advancedLanguages.includes(lang)) {
      score += 0;
      factors.push({ name: 'Advanced language', weight: 0, value: language });
    } else {
      score += 7;
      factors.push({ name: 'Unknown language difficulty', weight: 7, value: language });
    }
  } else {
    score += 5;
    factors.push({ name: 'No primary language', weight: 5, value: 'None' });
  }

  // Determine difficulty level
  let level, description, color;
  if (score >= 80) {
    level = 'Beginner';
    description = 'Perfect for newcomers to open source';
    color = '#28a745';
  } else if (score >= 50) {
    level = 'Intermediate';
    description = 'Suitable for developers with some experience';
    color = '#ffc107';
  } else {
    level = 'Hardcore';
    description = 'Challenging for experienced developers';
    color = '#dc3545';
  }

  return {
    level,
    score: Math.min(100, Math.max(0, score)),
    description,
    color,
    factors,
    maxScore: 100
  };
};

/**
 * Calculate domain-specific difficulty adjustments
 * @param {Object} repo - Repository object
 * @param {string} domain - Domain (web, mobile, desktop, etc.)
 * @returns {Object} Domain adjustments
 */
const calculateDomainAdjustment = (repo, domain) => {
  const adjustments = {
    web: {
      beginner: ['html', 'css', 'javascript', 'typescript'],
      intermediate: ['react', 'vue', 'angular', 'svelte'],
      advanced: ['webassembly', 'webgl', 'webgpu']
    },
    mobile: {
      beginner: ['swift', 'kotlin', 'dart'],
      intermediate: ['react-native', 'flutter', 'xamarin'],
      advanced: ['native-ios', 'native-android', 'c++']
    },
    desktop: {
      beginner: ['python', 'electron'],
      intermediate: ['c#', 'java', 'qt'],
      advanced: ['c++', 'rust', 'go']
    },
    backend: {
      beginner: ['python', 'node.js', 'php'],
      intermediate: ['java', 'c#', 'go'],
      advanced: ['rust', 'c++', 'haskell']
    },
    data: {
      beginner: ['python', 'r'],
      intermediate: ['scala', 'julia'],
      advanced: ['c++', 'fortran']
    }
  };

  const domainConfig = adjustments[domain.toLowerCase()] || adjustments.web;
  const repoLanguage = repo.language?.toLowerCase();
  
  let domainScore = 0;
  let domainLevel = 'Unknown';

  if (domainConfig.beginner.includes(repoLanguage)) {
    domainScore = 20;
    domainLevel = 'Beginner';
  } else if (domainConfig.intermediate.includes(repoLanguage)) {
    domainScore = 10;
    domainLevel = 'Intermediate';
  } else if (domainConfig.advanced.includes(repoLanguage)) {
    domainScore = 0;
    domainLevel = 'Advanced';
  }

  return {
    domain,
    score: domainScore,
    level: domainLevel,
    languageMatch: repoLanguage
  };
};

/**
 * Get difficulty recommendations for a repository
 * @param {Object} repo - Repository object
 * @param {string} domain - Domain filter
 * @returns {Object} Complete difficulty analysis
 */
const getDifficultyAnalysis = (repo, domain = null) => {
  const baseDifficulty = calculateDifficulty(repo);
  const domainAdjustment = domain ? calculateDomainAdjustment(repo, domain) : null;
  
  let finalScore = baseDifficulty.score;
  let finalLevel = baseDifficulty.level;
  let finalDescription = baseDifficulty.description;

  if (domainAdjustment) {
    finalScore = Math.min(100, Math.max(0, baseDifficulty.score + domainAdjustment.score));
    
    // Recalculate level based on adjusted score
    if (finalScore >= 80) {
      finalLevel = 'Beginner';
      finalDescription = 'Perfect for newcomers to open source';
    } else if (finalScore >= 50) {
      finalLevel = 'Intermediate';
      finalDescription = 'Suitable for developers with some experience';
    } else {
      finalLevel = 'Hardcore';
      finalDescription = 'Challenging for experienced developers';
    }
  }

  return {
    ...baseDifficulty,
    score: finalScore,
    level: finalLevel,
    description: finalDescription,
    domainAdjustment,
    recommendations: generateRecommendations(repo, finalLevel, domain)
  };
};

/**
 * Generate recommendations based on difficulty level
 * @param {Object} repo - Repository object
 * @param {string} level - Difficulty level
 * @param {string} domain - Domain filter
 * @returns {Array} Array of recommendations
 */
const generateRecommendations = (repo, level, domain) => {
  const recommendations = [];

  if (level === 'Beginner') {
    recommendations.push('Great for first-time contributors');
    recommendations.push('Start with documentation or simple bug fixes');
    if (repo.has_good_first_issues) {
      recommendations.push('Look for issues labeled "good first issue"');
    }
  } else if (level === 'Intermediate') {
    recommendations.push('Good for developers with some experience');
    recommendations.push('Consider contributing to features or improvements');
    recommendations.push('Review existing code before contributing');
  } else {
    recommendations.push('Challenging project for experienced developers');
    recommendations.push('Thoroughly understand the codebase before contributing');
    recommendations.push('Consider starting with documentation or tests');
  }

  if (domain) {
    recommendations.push(`Domain-specific: ${domain} development`);
  }

  return recommendations;
};

module.exports = {
  calculateDifficulty,
  calculateDomainAdjustment,
  getDifficultyAnalysis,
  generateRecommendations
};
