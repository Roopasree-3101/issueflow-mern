const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data?.details || [];
    throw error;
  }

  return data;
}

export function fetchHealth() {
  return request('/health');
}

export function fetchStats() {
  return request('/issues/stats');
}

export function fetchIssues(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'All') params.set('status', filters.status);
  if (filters.priority && filters.priority !== 'All') params.set('priority', filters.priority);
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.search && filters.search.trim() !== '') params.set('search', filters.search.trim());

  const query = params.toString();
  return request(`/issues${query ? `?${query}` : ''}`);
}

export function createIssue(payload) {
  return request('/issues', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIssue(id, payload) {
  return request(`/issues/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteIssue(id) {
  return request(`/issues/${id}`, {
    method: 'DELETE',
  });
}
