export class AppError extends Error {
  constructor(
    public statusCode: number,
    public name: string,
    message: string,
    public details?: any
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, 'ValidationError', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(401, 'UnauthorizedError', message);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(429, 'RateLimitError', message);
  }
}

export class ProviderError extends AppError {
  constructor(provider: string, message: string) {
    super(502, 'ProviderError', `${provider}: ${message}`);
  }
}
