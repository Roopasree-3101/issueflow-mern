# IssueFlow Architecture Guide

This document explains how every part of **IssueFlow** works so you can maintain, extend, and clearly explain the application during your technical review.

## 1. High-Level MERN Data Flow

```text
React UI (frontend/src/App.jsx)
   │  fetch('/api/issues...') via frontend/src/api/issueApi.js
   ▼
Express Router (backend/src/routes/issueRoutes.js)
   │  runs validateIssuePayload middleware
   ▼
Controller (backend/src/controllers/issueController.js)
   │  builds MongoDB filters & calls Mongoose model
   ▼
Mongoose Model (backend/src/models/Issue.js)
   │  validates schema & persists to MongoDB
   ▼
MongoDB Database (issueflow.issues collection)
```

## 2. Backend Layers (`backend/src/`)

- `server.js`: Loads environment variables (`dotenv`), connects to MongoDB via `connectDB()`, and starts the Express HTTP server.
- `app.js`: Configures CORS, JSON body parsing, `/api/health` endpoint, `/api/issues` router, 404 handler, and centralized error handler. Exporting `createApp({ IssueModel })` lets tests inject an in-memory stub without needing a live MongoDB server.
- `config/db.js`: Wraps `mongoose.connect()` and throws early if `MONGO_URI` is missing.
- `models/Issue.js`: Defines the `Issue` schema (`title`, `description`, `status`, `priority`, `category`, `assignee`, `timestamps`) and an index on `{ status: 1, priority: 1, createdAt: -1 }` for faster filtered queries.
- `middleware/validateIssue.js`: Validates and trims incoming `POST` and `PATCH` payloads before they reach the controller, returning `400 Bad Request` with clear error messages.
- `middleware/errorHandler.js`: Catches Express/Mongoose errors (`CastError`, `ValidationError`, malformed JSON, and `500` server errors) so the API always returns structured `{ error: "..." }` JSON.
- `controllers/issueController.js`: Implements CRUD operations (`listIssues`, `getIssueStats`, `getIssueById`, `createIssue`, `updateIssue`, `deleteIssue`), escapes regex special characters in search queries, and computes dashboard summary metrics (`computeStats`).

## 3. Frontend Layers (`frontend/src/`)

- `api/issueApi.js`: Centralizes all `fetch` calls to `/api`, parses JSON responses, and throws structured `Error` objects when HTTP status is not OK.
- `App.jsx`: Holds top-level state (`issues`, `stats`, `filters`, `editingIssue`, loading/error/success banners, and backend health status) and passes callbacks down to child components.
- `components/StatsCards.jsx`: Displays 5 live summary metrics (Total, Open, In Progress, Resolved, Active Critical).
- `components/IssueForm.jsx`: Handles both creating a new issue and editing an existing one, with client-side validation matching backend rules.
- `components/FilterBar.jsx`: Provides keyword search plus status, priority, and category filters.
- `components/IssueList.jsx`: Renders issue cards with priority/status/category badges, quick inline status updates, edit trigger, and two-step delete confirmation.
