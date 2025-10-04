const Joi = require('joi');
const logger = require('../utils/logger');

// Common programming languages (case-insensitive)
const COMMON_LANGUAGES = [
  'all', 'javascript', 'python', 'java', 'typescript', 'c#', 'php', 'c++', 'c', 'go', 'rust', 
  'swift', 'kotlin', 'ruby', 'scala', 'html', 'css', 'shell', 'powershell', 'r', 'dart', 'lua', 
  'perl', 'haskell', 'clojure', 'elixir', 'erlang', 'ocaml', 'f#', 'vb', 'assembly', 'objective-c', 
  'matlab', 'groovy', 'julia', 'crystal', 'nim', 'zig', 'v', 'd', 'fortran', 'ada', 'cobol', 
  'pascal', 'prolog', 'lisp', 'scheme', 'smalltalk', 'forth', 'tcl', 'awk', 'sed', 'vim', 'emacs', 
  'makefile', 'cmake', 'dockerfile', 'yaml', 'json', 'xml', 'markdown', 'tex', 'rst', 'asciidoc', 
  'org', 'wiki', 'text', 'csv', 'tsv', 'log', 'ini', 'cfg', 'conf', 'properties', 'env', 'gitignore', 
  'gitattributes', 'editorconfig', 'eslintrc', 'prettierrc', 'babelrc', 'webpack', 'rollup', 'vite', 
  'parcel', 'gulp', 'grunt', 'npm', 'yarn', 'pnpm', 'bower', 'composer', 'pip', 'conda', 'maven', 
  'gradle', 'sbt', 'cargo', 'mix', 'hex', 'pub', 'nuget', 'cocoapods', 'spm', 'carthage', 'conan', 
  'vcpkg', 'hunter', 'buck', 'bazel', 'pants', 'please', 'just', 'make', 'ninja', 'ant', 'rake'
];

// Common domains
const COMMON_DOMAINS = [
  'all', 'web', 'mobile', 'desktop', 'backend', 'data', 'devops', 'game', 'blockchain', 'ai', 'ml', 
  'iot', 'security', 'testing', 'documentation', 'education', 'research', 'design', 'ui', 'ux', 
  'frontend', 'fullstack', 'microservices', 'api', 'database', 'cloud', 'serverless', 'containers', 
  'kubernetes', 'docker', 'monitoring', 'logging', 'analytics', 'visualization', 'graphics', 'audio', 
  'video', 'image', 'text', 'nlp', 'computer-vision', 'robotics', 'embedded', 'firmware', 'driver', 
  'kernel', 'system', 'network', 'protocol', 'cryptography', 'compression', 'serialization', 'parsing', 
  'validation', 'transformation', 'conversion', 'migration', 'deployment', 'ci', 'cd', 'automation', 
  'scripting', 'tooling', 'utilities', 'libraries', 'frameworks', 'plugins', 'extensions', 'themes', 
  'templates', 'boilerplates', 'starters', 'examples', 'demos', 'tutorials', 'guides', 'docs', 'books', 
  'papers', 'articles', 'blogs', 'news', 'forums', 'communities', 'social', 'chat', 'messaging', 'email', 
  'notification', 'calendar', 'todo', 'task', 'project', 'management', 'collaboration', 'version-control', 
  'git', 'svn', 'mercurial', 'bazaar', 'darcs', 'fossil', 'monotone', 'arch', 'bitkeeper', 'perforce', 
  'clearcase', 'tfs', 'vss', 'cvs', 'rcs', 'sccs', 'sourcesafe', 'vault', 'accurev', 'dimensions', 
  'harvest', 'serena', 'starteam', 'synergy', 'telelogic', 'windchill', 'teamcenter', 'enovia'
];

/**
 * Custom validation for case-insensitive language
 */
const languageValidation = Joi.string()
  .custom((value, helpers) => {
    if (!value) return 'all';
    
    const normalizedValue = value.toLowerCase();
    
    // Check if it's a valid language
    if (COMMON_LANGUAGES.includes(normalizedValue)) {
      return normalizedValue;
    }
    
    // Allow some common variations
    const languageMap = {
      'js': 'javascript',
      'ts': 'typescript',
      'py': 'python',
      'rb': 'ruby',
      'cpp': 'c++',
      'csharp': 'c#',
      'csharp': 'c#',
      'fsharp': 'f#',
      'fs': 'f#',
      'objc': 'objective-c',
      'obj-c': 'objective-c',
      'sh': 'shell',
      'bash': 'shell',
      'zsh': 'shell',
      'fish': 'shell',
      'ps1': 'powershell',
      'ps': 'powershell',
      'yml': 'yaml',
      'md': 'markdown',
      'txt': 'text',
      'cfg': 'conf',
      'config': 'conf',
      'env': 'properties',
      'git': 'gitignore',
      'docker': 'dockerfile',
      'make': 'makefile',
      'cmake': 'cmake',
      'webpack': 'webpack',
      'rollup': 'rollup',
      'vite': 'vite',
      'parcel': 'parcel',
      'gulp': 'gulp',
      'grunt': 'grunt',
      'npm': 'npm',
      'yarn': 'yarn',
      'pnpm': 'pnpm',
      'bower': 'bower',
      'composer': 'composer',
      'pip': 'pip',
      'conda': 'conda',
      'maven': 'maven',
      'gradle': 'gradle',
      'sbt': 'sbt',
      'cargo': 'cargo',
      'mix': 'mix',
      'hex': 'hex',
      'pub': 'pub',
      'nuget': 'nuget',
      'cocoapods': 'cocoapods',
      'spm': 'spm',
      'carthage': 'carthage',
      'conan': 'conan',
      'vcpkg': 'vcpkg',
      'hunter': 'hunter',
      'buck': 'buck',
      'bazel': 'bazel',
      'pants': 'pants',
      'please': 'please',
      'just': 'just',
      'make': 'make',
      'ninja': 'ninja',
      'ant': 'ant',
      'rake': 'rake'
    };
    
    if (languageMap[normalizedValue]) {
      return languageMap[normalizedValue];
    }
    
    return helpers.error('any.only');
  })
  .default('all')
  .messages({
    'any.only': 'Language must be a valid programming language or "all"'
  });

/**
 * Custom validation for case-insensitive domain
 */
const domainValidation = Joi.string()
  .custom((value, helpers) => {
    if (!value) return 'all';
    
    const normalizedValue = value.toLowerCase();
    
    if (COMMON_DOMAINS.includes(normalizedValue)) {
      return normalizedValue;
    }
    
    return helpers.error('any.only');
  })
  .default('all')
  .messages({
    'any.only': 'Domain must be a valid domain or "all"'
  });

/**
 * Validation schema for search query parameters
 */
const searchQuerySchema = Joi.object({
  q: Joi.string()
    .min(1)
    .max(256)
    .required()
    .messages({
      'string.empty': 'Search query is required',
      'string.min': 'Search query must be at least 1 character long',
      'string.max': 'Search query must be no more than 256 characters long',
      'any.required': 'Search query is required'
    }),
  sort: Joi.string()
    .valid('best-match', 'stars', 'forks', 'help-wanted-issues', 'updated', 'difficulty')
    .default('best-match')
    .messages({
      'any.only': 'Sort must be one of: best-match, stars, forks, help-wanted-issues, updated, difficulty'
    }),
  order: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Order must be either asc or desc'
    }),
  per_page: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.base': 'Per page must be a number',
      'number.integer': 'Per page must be an integer',
      'number.min': 'Per page must be at least 1',
      'number.max': 'Per page must be no more than 100'
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .max(1000)
    .default(1)
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
      'number.max': 'Page must be no more than 1000'
    }),
  language: languageValidation,
  domain: domainValidation,
  difficulty: Joi.string()
    .valid('all', 'beginner', 'intermediate', 'hardcore')
    .default('all')
    .messages({
      'any.only': 'Difficulty must be one of: all, beginner, intermediate, hardcore'
    }),
  has_good_first_issues: Joi.boolean()
    .default(false)
    .messages({
      'boolean.base': 'has_good_first_issues must be a boolean'
    }),
  source: Joi.string()
    .valid('github', 'ecosystem')
    .default('github')
    .messages({
      'any.only': 'Source must be either github or ecosystem'
    })
});

/**
 * Validation schema for filter query parameters (for /api/repos endpoint)
 */
const filterQuerySchema = Joi.object({
  language: languageValidation,
  domain: domainValidation,
  difficulty: Joi.string()
    .valid('all', 'beginner', 'intermediate', 'hardcore')
    .default('all')
    .messages({
      'any.only': 'Difficulty must be one of: all, beginner, intermediate, hardcore'
    }),
  has_good_first_issues: Joi.boolean()
    .default(false)
    .messages({
      'boolean.base': 'has_good_first_issues must be a boolean'
    }),
  sort: Joi.string()
    .valid('best-match', 'stars', 'forks', 'help-wanted-issues', 'updated', 'difficulty')
    .default('best-match')
    .messages({
      'any.only': 'Sort must be one of: best-match, stars, forks, help-wanted-issues, updated, difficulty'
    }),
  order: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Order must be either asc or desc'
    }),
  per_page: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.base': 'Per page must be a number',
      'number.integer': 'Per page must be an integer',
      'number.min': 'Per page must be at least 1',
      'number.max': 'Per page must be no more than 100'
    }),
  page: Joi.number()
    .integer()
    .min(1)
    .max(1000)
    .default(1)
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': 'Page must be at least 1',
      'number.max': 'Page must be no more than 1000'
    }),
  source: Joi.string()
    .valid('github', 'ecosystem')
    .default('github')
    .messages({
      'any.only': 'Source must be either github or ecosystem'
    })
});

/**
 * Validation schema for repository parameters
 */
const repositoryParamsSchema = Joi.object({
  owner: Joi.string()
    .min(1)
    .max(39)
    .pattern(/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?$/)
    .required()
    .messages({
      'string.empty': 'Owner is required',
      'string.min': 'Owner must be at least 1 character long',
      'string.max': 'Owner must be no more than 39 characters long',
      'string.pattern.base': 'Owner must be a valid GitHub username',
      'any.required': 'Owner is required'
    }),
  repo: Joi.string()
    .min(1)
    .max(100)
    .pattern(/^[a-zA-Z0-9._-]+$/)
    .required()
    .messages({
      'string.empty': 'Repository name is required',
      'string.min': 'Repository name must be at least 1 character long',
      'string.max': 'Repository name must be no more than 100 characters long',
      'string.pattern.base': 'Repository name contains invalid characters',
      'any.required': 'Repository name is required'
    })
});

/**
 * Middleware to validate search query parameters
 */
const validateSearchQuery = (req, res, next) => {
  const { error, value } = searchQuerySchema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });
  
  if (error) {
    logger.warn('Search query validation failed:', error.details);
    
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  // Update req.query with validated and sanitized values
  req.query = value;
  next();
};

/**
 * Middleware to validate filter query parameters
 */
const validateFilterQuery = (req, res, next) => {
  const { error, value } = filterQuerySchema.validate(req.query, {
    abortEarly: false,
    stripUnknown: true
  });
  
  if (error) {
    logger.warn('Filter query validation failed:', error.details);
    
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  // Update req.query with validated and sanitized values
  req.query = value;
  next();
};

/**
 * Middleware to validate repository parameters
 */
const validateRepositoryParams = (req, res, next) => {
  const { error, value } = repositoryParamsSchema.validate(req.params, {
    abortEarly: false,
    stripUnknown: true
  });
  
  if (error) {
    logger.warn('Repository params validation failed:', error.details);
    
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  // Update req.params with validated and sanitized values
  req.params = value;
  next();
};

/**
 * Middleware to validate request body
 */
const validateBody = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      logger.warn('Request body validation failed:', error.details);
      
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors
      });
    }
    
    // Update req.body with validated and sanitized values
    req.body = value;
    next();
  };
};

module.exports = {
  validateSearchQuery,
  validateFilterQuery,
  validateRepositoryParams,
  validateBody,
  searchQuerySchema,
  filterQuerySchema,
  repositoryParamsSchema
};