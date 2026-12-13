/**
 * 404 handler for unknown API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose validation/cast errors and unexpected server errors into consistent JSON responses.
 */
export function errorHandler(err, req, res, _next) {
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource ID format.' });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      error: messages[0] || 'Validation failed.',
      details: messages,
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body.' });
  }

  const statusCode = err?.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Internal server error. Please try again later.' : err.message;

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  return res.status(statusCode).json({ error: message });
}
