import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} from '../models/Issue.js';

const ALLOWED_FIELDS = ['title', 'description', 'status', 'priority', 'category', 'assignee'];

/**
 * Validates issue payloads for POST (create) and PATCH (partial update).
 * Attaches sanitized fields onto req.validatedBody.
 */
export function validateIssuePayload({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Request body must be a JSON object.' });
    }

    const errors = [];
    const sanitized = {};

    for (const field of ALLOWED_FIELDS) {
      if (body[field] !== undefined) {
        sanitized[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
      }
    }

    if (partial && Object.keys(sanitized).length === 0) {
      return res.status(400).json({
        error: 'Provide at least one valid field to update (title, description, status, priority, category, assignee).',
      });
    }

    if (!partial || sanitized.title !== undefined) {
      if (typeof sanitized.title !== 'string' || sanitized.title.length < 3 || sanitized.title.length > 120) {
        errors.push('Title must be between 3 and 120 characters.');
      }
    }

    if (!partial || sanitized.description !== undefined) {
      if (
        typeof sanitized.description !== 'string' ||
        sanitized.description.length < 5 ||
        sanitized.description.length > 2000
      ) {
        errors.push('Description must be between 5 and 2000 characters.');
      }
    }

    if (sanitized.status !== undefined && !ISSUE_STATUSES.includes(sanitized.status)) {
      errors.push(`Status must be one of: ${ISSUE_STATUSES.join(', ')}.`);
    }

    if (sanitized.priority !== undefined && !ISSUE_PRIORITIES.includes(sanitized.priority)) {
      errors.push(`Priority must be one of: ${ISSUE_PRIORITIES.join(', ')}.`);
    }

    if (sanitized.category !== undefined && !ISSUE_CATEGORIES.includes(sanitized.category)) {
      errors.push(`Category must be one of: ${ISSUE_CATEGORIES.join(', ')}.`);
    }

    if (sanitized.assignee !== undefined) {
      if (typeof sanitized.assignee !== 'string' || sanitized.assignee.length > 80) {
        errors.push('Assignee must be a string up to 80 characters.');
      } else if (sanitized.assignee === '') {
        sanitized.assignee = 'Unassigned';
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], details: errors });
    }

    req.validatedBody = sanitized;
    return next();
  };
}
