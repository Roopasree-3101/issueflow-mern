import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { computeStats } from '../src/controllers/issueController.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { validateIssuePayload } from '../src/middleware/validateIssue.js';

function createInMemoryIssueModel(initialItems = []) {
  const store = [...initialItems];
  let counter = 1;

  return {
    find(filter = {}) {
      const matched = store.filter((doc) => {
        if (filter.status && doc.status !== filter.status) return false;
        if (filter.priority && doc.priority !== filter.priority) return false;
        if (filter.category && doc.category !== filter.category) return false;
        if (filter.$or) {
          const anyMatch = filter.$or.some((clause) => {
            const [[field, regex]] = Object.entries(clause);
            return regex.test(doc[field] || '');
          });
          if (!anyMatch) return false;
        }
        return true;
      });

      return {
        sort() {
          return Promise.resolve([...matched].reverse());
        },
        then(resolve, reject) {
          return Promise.resolve(matched).then(resolve, reject);
        },
      };
    },
    async findById(id) {
      return store.find((item) => item._id === id) || null;
    },
    async create(data) {
      const hex = String(counter++).padStart(24, '0');
      const now = new Date().toISOString();
      const created = {
        _id: hex,
        status: 'Open',
        priority: 'Medium',
        category: 'Bug',
        assignee: 'Unassigned',
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      store.push(created);
      return created;
    },
    async findByIdAndUpdate(id, updates) {
      const index = store.findIndex((item) => item._id === id);
      if (index === -1) return null;
      store[index] = {
        ...store[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      return store[index];
    },
    async findByIdAndDelete(id) {
      const index = store.findIndex((item) => item._id === id);
      if (index === -1) return null;
      const [removed] = store.splice(index, 1);
      return removed;
    },
  };
}

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('computeStats accurately aggregates issue counts', () => {
  const stats = computeStats([
    { status: 'Open', priority: 'Critical' },
    { status: 'In Progress', priority: 'High' },
    { status: 'Resolved', priority: 'Critical' },
    { status: 'Open', priority: 'Low' },
  ]);

  assert.deepEqual(stats, {
    total: 4,
    open: 2,
    inProgress: 1,
    resolved: 1,
    critical: 1,
  });
});

test('validateIssuePayload rejects short titles and empty partial updates', () => {
  const createValidator = validateIssuePayload({ partial: false });
  const res1 = createMockRes();
  let nextCalled = false;
  createValidator(
    { body: { title: 'Hi', description: 'Valid description' } },
    res1,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, false);
  assert.equal(res1.statusCode, 400);

  const patchValidator = validateIssuePayload({ partial: true });
  const res2 = createMockRes();
  patchValidator({ body: {} }, res2, () => {
    nextCalled = true;
  });
  assert.equal(res2.statusCode, 400);
});

test('errorHandler maps CastError and ValidationError to 400', () => {
  const res1 = createMockRes();
  errorHandler({ name: 'CastError' }, {}, res1, () => {});
  assert.equal(res1.statusCode, 400);

  const res2 = createMockRes();
  errorHandler(
    { name: 'ValidationError', errors: { title: { message: 'Title is required' } } },
    {},
    res2,
    () => {}
  );
  assert.equal(res2.statusCode, 400);
  assert.equal(res2.body.error, 'Title is required');
});

test('REST API supports full CRUD lifecycle and validation errors', async (t) => {
  const IssueModel = createInMemoryIssueModel();
  const app = createApp({ IssueModel });
  const server = app.listen(0);

  t.after(() => {
    server.close();
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.status, 'ok');

  const invalidRes = await fetch(`${baseUrl}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'No', description: 'Too' }),
  });
  assert.equal(invalidRes.status, 400);

  const createRes = await fetch(`${baseUrl}/issues`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Fix login timeout',
      description: 'Token refresh fails after 15 minutes of inactivity.',
      priority: 'High',
      category: 'Security',
      assignee: 'Roopa Sree',
    }),
  });
  assert.equal(createRes.status, 201);
  const { issue: created } = await createRes.json();
  assert.equal(created.status, 'Open');

  const listRes = await fetch(`${baseUrl}/issues?priority=High`);
  assert.equal(listRes.status, 200);
  const listData = await listRes.json();
  assert.equal(listData.count, 1);

  const patchRes = await fetch(`${baseUrl}/issues/${created._id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'Resolved' }),
  });
  assert.equal(patchRes.status, 200);
  const { issue: updated } = await patchRes.json();
  assert.equal(updated.status, 'Resolved');

  const badIdRes = await fetch(`${baseUrl}/issues/not-a-valid-id`);
  assert.equal(badIdRes.status, 400);

  const deleteRes = await fetch(`${baseUrl}/issues/${created._id}`, {
    method: 'DELETE',
  });
  assert.equal(deleteRes.status, 200);

  const missingRes = await fetch(`${baseUrl}/issues/${created._id}`);
  assert.equal(missingRes.status, 404);
});
