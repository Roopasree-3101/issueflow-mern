import { useState } from 'react';

const STATUSES = ['Open', 'In Progress', 'Resolved'];

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function IssueList({
  issues,
  loading,
  onStatusChange,
  onEdit,
  onDelete,
  busyIssueId,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  if (loading) {
    return (
      <section className="panel empty-state">
        <p>Loading issues...</p>
      </section>
    );
  }

  if (issues.length === 0) {
    return (
      <section className="panel empty-state">
        <h3>No matching issues found</h3>
        <p>Create a new issue on the left or adjust your search and filters.</p>
      </section>
    );
  }

  return (
    <section className="issue-list" aria-label="Issues list">
      {issues.map((issue) => {
        const isBusy = busyIssueId === issue._id;
        const isConfirmingDelete = confirmDeleteId === issue._id;

        return (
          <article key={issue._id} className="panel issue-card">
            <div className="issue-card-top">
              <div className="badge-row">
                <span className={`badge priority-${issue.priority.toLowerCase()}`}>
                  {issue.priority}
                </span>
                <span className={`badge status-${issue.status.toLowerCase().replace(/\s+/g, '-')}`}>
                  {issue.status}
                </span>
                <span className="badge badge-category">{issue.category}</span>
              </div>
              <span className="issue-date">Updated {formatDate(issue.updatedAt || issue.createdAt)}</span>
            </div>

            <h3 className="issue-title">{issue.title}</h3>
            <p className="issue-description">{issue.description}</p>

            <div className="issue-card-footer">
              <span className="issue-assignee">
                Assignee: <strong>{issue.assignee || 'Unassigned'}</strong>
              </span>

              <div className="issue-actions">
                <label className="sr-only" htmlFor={`status-${issue._id}`}>
                  Update status for {issue.title}
                </label>
                <select
                  id={`status-${issue._id}`}
                  className="status-select"
                  value={issue.status}
                  disabled={isBusy}
                  onChange={(e) => onStatusChange(issue._id, e.target.value)}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={isBusy}
                  onClick={() => onEdit(issue)}
                >
                  Edit
                </button>

                {isConfirmingDelete ? (
                  <div className="confirm-delete-group">
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={isBusy}
                      onClick={() => {
                        setConfirmDeleteId(null);
                        onDelete(issue._id);
                      }}
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteId(issue._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
