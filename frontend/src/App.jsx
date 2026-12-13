import { useCallback, useEffect, useState } from 'react';
import {
  createIssue,
  deleteIssue,
  fetchHealth,
  fetchIssues,
  fetchStats,
  updateIssue,
} from './api/issueApi.js';
import FilterBar from './components/FilterBar.jsx';
import IssueForm from './components/IssueForm.jsx';
import IssueList from './components/IssueList.jsx';
import StatsCards from './components/StatsCards.jsx';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  category: 'All',
};

const EMPTY_STATS = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  critical: 0,
};

export default function App() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [editingIssue, setEditingIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyIssueId, setBusyIssueId] = useState(null);
  const [errorBanner, setErrorBanner] = useState('');
  const [successBanner, setSuccessBanner] = useState('');
  const [health, setHealth] = useState({ status: 'checking', database: 'unknown' });

  const loadData = useCallback(async (activeFilters) => {
    setLoading(true);
    setErrorBanner('');
    try {
      const [issuesRes, statsRes] = await Promise.all([
        fetchIssues(activeFilters),
        fetchStats(),
      ]);
      setIssues(issuesRes.issues || []);
      setStats(statsRes.stats || EMPTY_STATS);
    } catch (err) {
      setErrorBanner(err.message || 'Unable to load issues from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth()
      .then((res) => setHealth({ status: res.status, database: res.database }))
      .catch(() => setHealth({ status: 'offline', database: 'disconnected' }));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData(filters);
    }, 180);

    return () => clearTimeout(timer);
  }, [filters, loadData]);

  function showSuccess(message) {
    setSuccessBanner(message);
    setTimeout(() => {
      setSuccessBanner((current) => (current === message ? '' : current));
    }, 3500);
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setErrorBanner('');
    try {
      if (editingIssue) {
        await updateIssue(editingIssue._id, payload);
        setEditingIssue(null);
        showSuccess('Issue updated.');
      } else {
        await createIssue(payload);
        showSuccess('Issue created.');
      }
      await loadData(filters);
      return true;
    } catch (err) {
      setErrorBanner(err.message || 'Failed to save issue.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setBusyIssueId(id);
    setErrorBanner('');
    try {
      await updateIssue(id, { status: nextStatus });
      showSuccess(`Status moved to "${nextStatus}".`);
      await loadData(filters);
    } catch (err) {
      setErrorBanner(err.message || 'Failed to update status.');
    } finally {
      setBusyIssueId(null);
    }
  }

  async function handleDelete(id) {
    setBusyIssueId(id);
    setErrorBanner('');
    try {
      await deleteIssue(id);
      if (editingIssue?._id === id) {
        setEditingIssue(null);
      }
      showSuccess('Issue deleted.');
      await loadData(filters);
    } catch (err) {
      setErrorBanner(err.message || 'Failed to delete issue.');
    } finally {
      setBusyIssueId(null);
    }
  }

  const isHealthy = health.status === 'ok' && health.database === 'connected';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>IssueFlow</h1>
          <p className="subtitle">
            Full-Stack MERN Issue &amp; Incident Tracker for Small Engineering Teams
          </p>
        </div>

        <div className={`health-pill ${isHealthy ? 'health-ok' : 'health-warn'}`}>
          <span className="health-dot" />
          <span>
            API: {health.status} · DB: {health.database}
          </span>
        </div>
      </header>

      <main className="app-main">
        <StatsCards stats={stats} />

        {errorBanner && (
          <div className="alert alert-error" role="alert">
            <span>{errorBanner}</span>
            <button
              type="button"
              className="alert-close"
              onClick={() => setErrorBanner('')}
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {successBanner && (
          <div className="alert alert-success" role="status">
            <span>{successBanner}</span>
          </div>
        )}

        <div className="workspace-grid">
          <aside className="workspace-sidebar">
            <IssueForm
              editingIssue={editingIssue}
              onSubmit={handleFormSubmit}
              onCancelEdit={() => setEditingIssue(null)}
              submitting={submitting}
            />
          </aside>

          <section className="workspace-content">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
            <IssueList
              issues={issues}
              loading={loading}
              onStatusChange={handleStatusChange}
              onEdit={setEditingIssue}
              onDelete={handleDelete}
              busyIssueId={busyIssueId}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
