import { useEffect, useState } from 'react';

const STATUSES = ['Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const CATEGORIES = ['Bug', 'Feature', 'Infrastructure', 'Security', 'Documentation'];

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'Open',
  priority: 'Medium',
  category: 'Bug',
  assignee: '',
};

export default function IssueForm({ editingIssue, onSubmit, onCancelEdit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingIssue) {
      setForm({
        title: editingIssue.title || '',
        description: editingIssue.description || '',
        status: editingIssue.status || 'Open',
        priority: editingIssue.priority || 'Medium',
        category: editingIssue.category || 'Bug',
        assignee: editingIssue.assignee === 'Unassigned' ? '' : editingIssue.assignee || '',
      });
      setValidationError('');
    } else {
      setForm(EMPTY_FORM);
      setValidationError('');
    }
  }, [editingIssue]);

  function validateClientInput() {
    const trimmedTitle = form.title.trim();
    const trimmedDescription = form.description.trim();

    if (trimmedTitle.length < 3 || trimmedTitle.length > 120) {
      return 'Title must be between 3 and 120 characters.';
    }
    if (trimmedDescription.length < 5 || trimmedDescription.length > 2000) {
      return 'Description must be between 5 and 2000 characters.';
    }
    if (form.assignee.trim().length > 80) {
      return 'Assignee cannot exceed 80 characters.';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const clientError = validateClientInput();
    if (clientError) {
      setValidationError(clientError);
      return;
    }

    setValidationError('');
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      category: form.category,
      assignee: form.assignee.trim() || 'Unassigned',
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !editingIssue) {
      setForm(EMPTY_FORM);
    }
  }

  return (
    <section className="panel issue-form-panel">
      <div className="panel-header">
        <h2>{editingIssue ? 'Edit Issue' : 'Log New Issue'}</h2>
        {editingIssue && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancelEdit}>
            Cancel Edit
          </button>
        )}
      </div>

      {validationError && (
        <div className="alert alert-error" role="alert">
          {validationError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="issue-form" noValidate>
        <div className="form-group">
          <label htmlFor="issue-title">Title *</label>
          <input
            id="issue-title"
            type="text"
            placeholder="e.g., Auth service returns 500 on empty token"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={120}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="issue-description">Description *</label>
          <textarea
            id="issue-description"
            rows={4}
            placeholder="Describe what happened, expected behavior, and steps to reproduce..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            maxLength={2000}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="issue-priority">Priority</label>
            <select
              id="issue-priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="issue-category">Category</label>
            <select
              id="issue-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="issue-status">Status</label>
            <select
              id="issue-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="issue-assignee">Assignee</label>
            <input
              id="issue-assignee"
              type="text"
              placeholder="e.g., Roopa Sree"
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              maxLength={80}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary submit-btn" disabled={submitting}>
          {submitting ? 'Saving...' : editingIssue ? 'Save Changes' : 'Create Issue'}
        </button>
      </form>
    </section>
  );
}
