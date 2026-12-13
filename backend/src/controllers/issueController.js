import mongoose from 'mongoose';
import Issue, {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} from '../models/Issue.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterQuery(queryParams) {
  const filter = {};
  const { status, priority, category, search } = queryParams;

  if (status && status !== 'All') {
    if (!ISSUE_STATUSES.includes(status)) {
      const err = new Error(`Invalid status filter: ${status}`);
      err.statusCode = 400;
      throw err;
    }
    filter.status = status;
  }

  if (priority && priority !== 'All') {
    if (!ISSUE_PRIORITIES.includes(priority)) {
      const err = new Error(`Invalid priority filter: ${priority}`);
      err.statusCode = 400;
      throw err;
    }
    filter.priority = priority;
  }

  if (category && category !== 'All') {
    if (!ISSUE_CATEGORIES.includes(category)) {
      const err = new Error(`Invalid category filter: ${category}`);
      err.statusCode = 400;
      throw err;
    }
    filter.category = category;
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { assignee: pattern }];
  }

  return filter;
}

/**
 * Factory for issue route handlers.
 * Accepting IssueModel allows unit/integration tests to inject an in-memory stub.
 */
export function createIssueController(IssueModel = Issue) {
  return {
    async listIssues(req, res, next) {
      try {
        const filter = buildFilterQuery(req.query || {});
        const issues = await IssueModel.find(filter).sort({ createdAt: -1 });
        const stats = computeStats(issues);
        return res.json({ issues, count: issues.length, stats });
      } catch (err) {
        return next(err);
      }
    },

    async getIssueStats(_req, res, next) {
      try {
        const allIssues = await IssueModel.find({});
        return res.json({ stats: computeStats(allIssues) });
      } catch (err) {
        return next(err);
      }
    },

    async getIssueById(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ error: 'Invalid issue ID format.' });
        }

        const issue = await IssueModel.findById(id);
        if (!issue) {
          return res.status(404).json({ error: 'Issue not found.' });
        }

        return res.json({ issue });
      } catch (err) {
        return next(err);
      }
    },

    async createIssue(req, res, next) {
      try {
        const issue = await IssueModel.create(req.validatedBody);
        return res.status(201).json({ issue });
      } catch (err) {
        return next(err);
      }
    },

    async updateIssue(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ error: 'Invalid issue ID format.' });
        }

        const updated = await IssueModel.findByIdAndUpdate(id, req.validatedBody, {
          new: true,
          runValidators: true,
        });

        if (!updated) {
          return res.status(404).json({ error: 'Issue not found.' });
        }

        return res.json({ issue: updated });
      } catch (err) {
        return next(err);
      }
    },

    async deleteIssue(req, res, next) {
      try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
          return res.status(400).json({ error: 'Invalid issue ID format.' });
        }

        const deleted = await IssueModel.findByIdAndDelete(id);
        if (!deleted) {
          return res.status(404).json({ error: 'Issue not found.' });
        }

        return res.json({ message: 'Issue deleted successfully.', id: deleted._id });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export function computeStats(issues) {
  const stats = {
    total: issues.length,
    open: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0,
  };

  for (const issue of issues) {
    if (issue.status === 'Open') stats.open += 1;
    else if (issue.status === 'In Progress') stats.inProgress += 1;
    else if (issue.status === 'Resolved') stats.resolved += 1;

    if (issue.priority === 'Critical' && issue.status !== 'Resolved') {
      stats.critical += 1;
    }
  }

  return stats;
}
