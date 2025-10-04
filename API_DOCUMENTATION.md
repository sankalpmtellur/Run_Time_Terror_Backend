# Repository Finder API Documentation

## Overview

The Repository Finder API provides comprehensive search and filtering capabilities for GitHub repositories with advanced difficulty analysis and domain-specific recommendations.

## Base URL

```
http://localhost:3000/api
```

## Authentication

No authentication required for public endpoints.

## Rate Limiting

- 100 requests per 15 minutes per IP address
- Rate limit headers included in responses

## Endpoints

### 1. Get Filtered Repositories (Main Endpoint)

**GET** `/repos`

The main endpoint for filtering and ranking repositories based on various criteria.

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `language` | string | `all` | Programming language filter |
| `domain` | string | `all` | Domain filter (web, mobile, desktop, etc.) |
| `difficulty` | string | `all` | Difficulty level (beginner, intermediate, hardcore) |
| `has_good_first_issues` | boolean | `false` | Filter for repositories with good first issues |
| `sort` | string | `best-match` | Sort order (best-match, stars, forks, difficulty, etc.) |
| `order` | string | `desc` | Sort direction (asc, desc) |
| `per_page` | number | `10` | Results per page (1-100) |
| `page` | number | `1` | Page number (1-1000) |
| `source` | string | `github` | Data source (github, ecosystem) |

#### Example Request

```bash
GET /api/repos?language=JavaScript&domain=Web&difficulty=beginner&has_good_first_issues=true&sort=difficulty&per_page=20
```

#### Example Response

```json
{
  "success": true,
  "data": {
    "total_count": 150,
    "incomplete_results": false,
    "items": [
      {
        "id": 123456,
        "name": "awesome-project",
        "full_name": "user/awesome-project",
        "owner": {
          "login": "user",
          "avatar_url": "https://avatars.githubusercontent.com/u/123",
          "html_url": "https://github.com/user",
          "type": "User"
        },
        "description": "An awesome project for beginners",
        "html_url": "https://github.com/user/awesome-project",
        "language": "JavaScript",
        "stargazers_count": 150,
        "forks_count": 25,
        "open_issues_count": 5,
        "created_at": "2023-01-01T00:00:00Z",
        "updated_at": "2023-12-01T00:00:00Z",
        "topics": ["javascript", "beginner-friendly", "tutorial"],
        "visibility": "public",
        "has_good_first_issues": true,
        "difficulty": {
          "level": "Beginner",
          "score": 85,
          "description": "Perfect for newcomers to open source",
          "color": "#28a745",
          "factors": [
            {
              "name": "Small codebase",
              "weight": 30,
              "value": "Small"
            },
            {
              "name": "Low popularity",
              "weight": 25,
              "value": "Low"
            }
          ],
          "recommendations": [
            "Great for first-time contributors",
            "Start with documentation or simple bug fixes",
            "Look for issues labeled 'good first issue'"
          ]
        }
      }
    ],
    "source": "github"
  },
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "total_pages": 8
  },
  "filters": {
    "language": "JavaScript",
    "domain": "Web",
    "difficulty": "beginner",
    "has_good_first_issues": true
  }
}
```

### 2. Search Repositories

**GET** `/search`

Search repositories using natural language queries with advanced filtering.

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | Search query |
| `language` | string | No | Programming language filter |
| `domain` | string | No | Domain filter |
| `difficulty` | string | No | Difficulty level filter |
| `has_good_first_issues` | boolean | No | Filter for good first issues |
| `sort` | string | No | Sort order |
| `order` | string | No | Sort direction |
| `per_page` | number | No | Results per page |
| `page` | number | No | Page number |
| `source` | string | No | Data source |

#### Example Request

```bash
GET /api/search?q=react tutorial&language=JavaScript&domain=web&difficulty=beginner
```

### 3. Get Repository Details

**GET** `/search/repository/:owner/:repo`

Get detailed information about a specific repository.

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | Yes | Repository owner username |
| `repo` | string | Yes | Repository name |

#### Example Request

```bash
GET /api/search/repository/facebook/react
```

### 4. Get Trending Repositories

**GET** `/search/trending`

Get trending repositories with optional filtering.

#### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `language` | string | `all` | Programming language filter |
| `domain` | string | `all` | Domain filter |
| `difficulty` | string | `all` | Difficulty level filter |
| `since` | string | `daily` | Time period (daily, weekly, monthly) |
| `per_page` | number | `20` | Results per page |
| `source` | string | `github` | Data source |

#### Example Request

```bash
GET /api/search/trending?language=JavaScript&domain=web&difficulty=beginner&since=weekly
```

### 5. Health Check

**GET** `/health`

Get API health status.

#### Example Response

```json
{
  "status": "OK",
  "timestamp": "2023-12-01T00:00:00.000Z",
  "uptime": 3600,
  "environment": "development",
  "version": "1.0.0",
  "memory": {
    "used": "45 MB",
    "total": "128 MB"
  }
}
```

## Supported Languages

- JavaScript, TypeScript, Python, Java, C#, PHP, C++, C, Go, Rust
- Swift, Kotlin, Ruby, Scala, HTML, CSS, Shell, PowerShell
- R, Dart, Lua, Perl, Haskell, Clojure, Elixir, Erlang
- OCaml, F#, VB, Assembly, Objective-C, MATLAB, Groovy
- Julia, Crystal, Nim, Zig, V, D, Fortran, Ada, COBOL
- Pascal, Prolog, Lisp, Scheme, Smalltalk, Forth, TCL
- And many more...

## Supported Domains

- **Web**: frontend, web, ui, ux, react, vue, angular, svelte
- **Mobile**: mobile, ios, android, react-native, flutter
- **Desktop**: desktop, gui, electron, qt, gtk
- **Backend**: backend, api, server, database, microservice
- **Data**: data, ml, ai, analytics, visualization
- **DevOps**: devops, ci, cd, docker, kubernetes
- **Game**: game, gaming, unity, unreal, opengl
- **Blockchain**: blockchain, crypto, ethereum, bitcoin
- And many more...

## Difficulty Calculation

The API calculates repository difficulty based on multiple factors:

### Factors (0-100 points total)

1. **Codebase Size** (0-30 points)
   - Small (<1K files): 30 points
   - Medium (1K-10K files): 20 points
   - Large (10K-50K files): 10 points
   - Very Large (>50K files): 0 points

2. **Popularity** (0-25 points)
   - Low (<10 stars+forks): 25 points
   - Moderate (10-100): 20 points
   - High (100-1K): 10 points
   - Very High (>1K): 0 points

3. **Issue Complexity** (0-20 points)
   - Low issue ratio: 20 points
   - Moderate ratio: 15 points
   - High ratio: 10 points
   - Very high ratio: 0 points

4. **Good First Issues** (0-15 points)
   - Has good first issues: 15 points
   - No good first issues: 0 points

5. **Language Difficulty** (0-10 points)
   - Beginner-friendly: 10 points
   - Intermediate: 5 points
   - Advanced: 0 points

### Difficulty Levels

- **Beginner** (80-100 points): Perfect for newcomers
- **Intermediate** (50-79 points): Suitable for experienced developers
- **Hardcore** (0-49 points): Challenging for experts

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "language",
      "message": "Language must be a valid programming language or 'all'"
    }
  ]
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Repository not found"
}
```

### 429 Too Many Requests

```json
{
  "success": false,
  "error": "Rate limit exceeded. Please try again later."
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Internal Server Error"
}
```

## Examples

### Find Beginner-Friendly JavaScript Web Projects

```bash
curl "http://localhost:3000/api/repos?language=JavaScript&domain=web&difficulty=beginner&has_good_first_issues=true&sort=difficulty&per_page=10"
```

### Search for React Tutorials

```bash
curl "http://localhost:3000/api/search?q=react tutorial&language=JavaScript&domain=web&difficulty=beginner"
```

### Get Trending Python Data Science Projects

```bash
curl "http://localhost:3000/api/search/trending?language=python&domain=data&difficulty=intermediate&since=weekly"
```

### Find Mobile Development Projects

```bash
curl "http://localhost:3000/api/repos?domain=mobile&difficulty=all&sort=stars&order=desc&per_page=20"
```

## Rate Limits

- **GitHub API**: 5000 requests per hour (with token)
- **Ecosyste.ms API**: 1000 requests per hour
- **Our API**: 100 requests per 15 minutes per IP

## Caching

- Repository data is not cached by default
- Consider implementing Redis caching for production use
- GitHub API responses may be cached by GitHub's CDN

## Monitoring

- Health check endpoint: `/api/health`
- Readiness check: `/api/health/ready`
- Liveness check: `/api/health/live`
- Logs written to `logs/` directory
