const request = require('supertest');
const app = require('../src/server');

describe('Search API', () => {
  describe('GET /api/search', () => {
    it('should search repositories with valid query', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'react' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.data).toHaveProperty('total_count');
      expect(response.body.pagination).toHaveProperty('page');
      expect(response.body.pagination).toHaveProperty('per_page');
    });
    
    it('should return 400 for missing query parameter', async () => {
      const response = await request(app)
        .get('/api/search')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should return 400 for invalid sort parameter', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'react', sort: 'invalid' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should handle pagination correctly', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'javascript', page: 2, per_page: 5 })
        .expect(200);
      
      expect(response.body.pagination.page).toBe(2);
      expect(response.body.pagination.per_page).toBe(5);
    });
  });
  
  describe('GET /api/search/repository/:owner/:repo', () => {
    it('should get repository details for valid owner/repo', async () => {
      const response = await request(app)
        .get('/api/search/repository/facebook/react')
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('name', 'react');
      expect(response.body.data).toHaveProperty('full_name', 'facebook/react');
    });
    
    it('should return 400 for invalid owner format', async () => {
      const response = await request(app)
        .get('/api/search/repository/invalid-owner!/react')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should return 400 for invalid repo format', async () => {
      const response = await request(app)
        .get('/api/search/repository/facebook/invalid-repo!')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
  });
  
  describe('GET /api/search/trending', () => {
    it('should get trending repositories', async () => {
      const response = await request(app)
        .get('/api/search/trending')
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters).toHaveProperty('language');
      expect(response.body.filters).toHaveProperty('since');
    });
    
    it('should filter trending repositories by language', async () => {
      const response = await request(app)
        .get('/api/search/trending')
        .query({ language: 'javascript' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.filters.language).toBe('javascript');
    });
  });
});
