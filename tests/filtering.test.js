const request = require('supertest');
const app = require('../src/server');

describe('Repository Filtering API', () => {
  describe('GET /api/repos', () => {
    it('should filter repositories by language', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ language: 'javascript' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.language).toBe('javascript');
    });
    
    it('should filter repositories by domain', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ domain: 'web' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.domain).toBe('web');
    });
    
    it('should filter repositories by difficulty', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ difficulty: 'beginner' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.difficulty).toBe('beginner');
    });
    
    it('should filter repositories with good first issues', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ has_good_first_issues: true })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.has_good_first_issues).toBe(true);
    });
    
    it('should combine multiple filters', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ 
          language: 'python', 
          domain: 'data', 
          difficulty: 'intermediate',
          has_good_first_issues: true
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.filters.language).toBe('python');
      expect(response.body.filters.domain).toBe('data');
      expect(response.body.filters.difficulty).toBe('intermediate');
      expect(response.body.filters.has_good_first_issues).toBe(true);
    });
    
    it('should sort by difficulty', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ sort: 'difficulty' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
    });
    
    it('should use ecosystem source', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ source: 'ecosystem' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
    });
    
    it('should return 400 for invalid language', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ language: 'invalid-language' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should return 400 for invalid domain', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ domain: 'invalid-domain' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should return 400 for invalid difficulty', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ difficulty: 'invalid-difficulty' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
    
    it('should return 400 for invalid source', async () => {
      const response = await request(app)
        .get('/api/repos')
        .query({ source: 'invalid-source' })
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation failed');
    });
  });
  
  describe('GET /api/search with enhanced filtering', () => {
    it('should search with language filter', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'react', language: 'javascript' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.language).toBe('javascript');
    });
    
    it('should search with domain filter', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'web framework', domain: 'web' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.domain).toBe('web');
    });
    
    it('should search with difficulty filter', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'tutorial', difficulty: 'beginner' })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.difficulty).toBe('beginner');
    });
    
    it('should search with good first issues filter', async () => {
      const response = await request(app)
        .get('/api/search')
        .query({ q: 'open source', has_good_first_issues: true })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.has_good_first_issues).toBe(true);
    });
  });
  
  describe('GET /api/search/trending with enhanced filtering', () => {
    it('should get trending repositories with filters', async () => {
      const response = await request(app)
        .get('/api/search/trending')
        .query({ 
          language: 'javascript', 
          domain: 'web',
          difficulty: 'intermediate'
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.filters.language).toBe('javascript');
      expect(response.body.filters.domain).toBe('web');
      expect(response.body.filters.difficulty).toBe('intermediate');
    });
  });
});
