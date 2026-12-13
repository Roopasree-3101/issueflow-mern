import mongoose from 'mongoose';

export const ISSUE_STATUSES = ['Open', 'In Progress', 'Resolved'];
export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const ISSUE_CATEGORIES = ['Bug', 'Feature', 'Infrastructure', 'Security', 'Documentation'];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUSES,
        message: 'Status must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },
    priority: {
      type: String,
      enum: {
        values: ISSUE_PRIORITIES,
        message: 'Priority must be Low, Medium, High, or Critical',
      },
      default: 'Medium',
    },
    category: {
      type: String,
      enum: {
        values: ISSUE_CATEGORIES,
        message: 'Category must be Bug, Feature, Infrastructure, Security, or Documentation',
      },
      default: 'Bug',
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
      default: 'Unassigned',
    },
  },
  {
    timestamps: true,
  }
);

// Index common filter fields for faster queries on status/priority lists
issueSchema.index({ status: 1, priority: 1, createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
