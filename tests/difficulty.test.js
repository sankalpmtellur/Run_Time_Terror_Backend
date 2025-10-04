const { 
  calculateDifficulty, 
  calculateDomainAdjustment, 
  getDifficultyAnalysis 
} = require('../src/utils/difficultyCalculator');

describe('Difficulty Calculator', () => {
  describe('calculateDifficulty', () => {
    it('should calculate beginner difficulty for small, low-popularity repo', () => {
      const repo = {
        stargazers_count: 5,
        forks_count: 2,
        open_issues_count: 1,
        size: 500,
        language: 'javascript',
        topics: ['good-first-issue'],
        has_good_first_issues: true
      };
      
      const result = calculateDifficulty(repo);
      
      expect(result.level).toBe('Beginner');
      expect(result.score).toBeGreaterThan(80);
      expect(result.factors).toHaveLength(6);
      expect(result.description).toContain('newcomers');
    });
    
    it('should calculate intermediate difficulty for medium repo', () => {
      const repo = {
        stargazers_count: 100,
        forks_count: 50,
        open_issues_count: 10,
        size: 5000,
        language: 'python',
        topics: [],
        has_good_first_issues: false
      };
      
      const result = calculateDifficulty(repo);
      
      expect(result.level).toBe('Intermediate');
      expect(result.score).toBeGreaterThanOrEqual(50);
      expect(result.score).toBeLessThan(80);
    });
    
    it('should calculate hardcore difficulty for large, complex repo', () => {
      const repo = {
        stargazers_count: 10000,
        forks_count: 5000,
        open_issues_count: 1000,
        size: 100000,
        language: 'c++',
        topics: [],
        has_good_first_issues: false
      };
      
      const result = calculateDifficulty(repo);
      
      expect(result.level).toBe('Hardcore');
      expect(result.score).toBeLessThan(50);
    });
    
    it('should handle missing properties gracefully', () => {
      const repo = {};
      
      const result = calculateDifficulty(repo);
      
      expect(result).toHaveProperty('level');
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('factors');
      expect(result.factors).toHaveLength(6);
    });
  });
  
  describe('calculateDomainAdjustment', () => {
    it('should adjust difficulty for web domain with JavaScript', () => {
      const repo = { language: 'javascript' };
      const adjustment = calculateDomainAdjustment(repo, 'web');
      
      expect(adjustment.domain).toBe('web');
      expect(adjustment.level).toBe('Beginner');
      expect(adjustment.score).toBe(20);
    });
    
    it('should adjust difficulty for mobile domain with Swift', () => {
      const repo = { language: 'swift' };
      const adjustment = calculateDomainAdjustment(repo, 'mobile');
      
      expect(adjustment.domain).toBe('mobile');
      expect(adjustment.level).toBe('Beginner');
      expect(adjustment.score).toBe(20);
    });
    
    it('should handle unknown domain', () => {
      const repo = { language: 'javascript' };
      const adjustment = calculateDomainAdjustment(repo, 'unknown');
      
      expect(adjustment.domain).toBe('unknown');
      expect(adjustment.level).toBe('Unknown');
      expect(adjustment.score).toBe(0);
    });
  });
  
  describe('getDifficultyAnalysis', () => {
    it('should return complete difficulty analysis', () => {
      const repo = {
        stargazers_count: 10,
        forks_count: 5,
        open_issues_count: 2,
        size: 1000,
        language: 'javascript',
        topics: ['good-first-issue'],
        has_good_first_issues: true
      };
      
      const result = getDifficultyAnalysis(repo, 'web');
      
      expect(result).toHaveProperty('level');
      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('description');
      expect(result).toHaveProperty('color');
      expect(result).toHaveProperty('factors');
      expect(result).toHaveProperty('domainAdjustment');
      expect(result).toHaveProperty('recommendations');
      expect(result.recommendations).toBeInstanceOf(Array);
    });
    
    it('should include domain-specific recommendations', () => {
      const repo = {
        stargazers_count: 10,
        forks_count: 5,
        open_issues_count: 2,
        size: 1000,
        language: 'javascript',
        topics: [],
        has_good_first_issues: false
      };
      
      const result = getDifficultyAnalysis(repo, 'web');
      
      expect(result.recommendations).toContain('Domain-specific: web development');
    });
  });
});
