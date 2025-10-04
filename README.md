# Repository Finder Backend

A Node.js/Express backend API for searching and discovering GitHub repositories based on user prompts.

## Features

- 🔍 **Repository Search**: Search GitHub repositories using natural language queries
- 📊 **Repository Details**: Get detailed information about specific repositories
- 🔥 **Trending Repositories**: Discover trending repositories by language
- 🛡️ **Security**: Rate limiting, CORS, and input validation
- 📝 **Logging**: Comprehensive logging with Winston
- ✅ **Testing**: Unit tests with Jest and Supertest
- 🔧 **Validation**: Request validation with Joi

## API Endpoints

### Search
- `GET /api/search` - Search repositories
- `GET /api/search/repository/:owner/:repo` - Get repository details
- `GET /api/search/trending` - Get trending repositories

### Health
- `GET /api/health` - Health check
- `GET /api/health/ready` - Readiness check
- `GET /api/health/live` - Liveness check

## Quick Start

### Prerequisites
- Node.js >= 16.0.0
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the backend directory:
   ```bash
   cd Backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create environment file:
   ```bash
   cp env.example .env
   ```

5. Configure environment variables in `.env`:
   ```env
   PORT=3000
   NODE_ENV=development
   GITHUB_API_URL=https://api.github.com
   GITHUB_TOKEN=your_github_token_here
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `GITHUB_API_URL` | GitHub API URL | https://api.github.com |
| `GITHUB_TOKEN` | GitHub personal access token | - |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |
| `CORS_ORIGIN` | CORS origin | http://localhost:3000 |
| `LOG_LEVEL` | Log level | info |

## API Usage

### Search Repositories

```bash
GET /api/search?q=react&sort=stars&order=desc&per_page=10&page=1
```

**Query Parameters:**
- `q` (required): Search query
- `sort`: Sort by (best-match, stars, forks, help-wanted-issues, updated)
- `order`: Sort order (asc, desc)
- `per_page`: Results per page (1-100)
- `page`: Page number (1-1000)

### Get Repository Details

```bash
GET /api/search/repository/facebook/react
```

### Get Trending Repositories

```bash
GET /api/search/trending?language=javascript&since=daily
```

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

### Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── routes/          # API routes
└── utils/           # Utility functions
tests/               # Test files
logs/                # Log files (created automatically)
```

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm test -- --watch
```

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid input parameters
- **401 Unauthorized**: Missing or invalid GitHub token
- **403 Forbidden**: Rate limit exceeded
- **404 Not Found**: Repository not found
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server error
- **502 Bad Gateway**: External service error
- **503 Service Unavailable**: External service unavailable
- **504 Gateway Timeout**: External service timeout

## Rate Limiting

The API implements rate limiting to prevent abuse:

- Default: 100 requests per 15 minutes per IP
- Configurable via environment variables
- Returns 429 status when limit exceeded

## Security

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: Request rate limiting
- **Input Validation**: Request parameter validation
- **Error Handling**: Secure error responses

## Logging

Logs are written to:
- Console (development)
- `logs/combined.log` (all logs)
- `logs/error.log` (error logs only)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run the test suite
6. Submit a pull request

## License

ISC
