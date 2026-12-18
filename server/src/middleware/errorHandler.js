import { HttpError } from '../utils/validation.js';

export function apiNotFound(req, res, next) {
  next(new HttpError(404, 'API route not found.'));
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = 500;
  let message = 'Something went wrong. Please try again.';
  let details;
  if (err instanceof HttpError) {
    status = err.status;
    message = err.message;
    details = err.details;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request contains invalid JSON.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Database validation failed.';
    details = Object.fromEntries(Object.entries(err.errors).map(([key, val]) => [key, val.message]));
  } else if (err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError') {
    status = 503;
    message = 'Database unavailable. Please try again later.';
  } else {
    console.error('Unhandled API error:', err);
  }
  res.status(status).json({ error: { message, ...(details ? { details } : {}) } });
}
