# IssueFlow — MERN Stack Issue & Incident Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built to help small engineering teams log, prioritize, filter, and resolve bugs, tasks, and infrastructure incidents in one place.

## Problem Statement

Early-stage teams and student engineering groups often track bugs and tasks across scattered chat messages or spreadsheets, making it hard to see what is critical, who owns an issue, or what has already been resolved. **IssueFlow** solves this with a structured, fast dashboard backed by MongoDB and a RESTful Express API.

## Features & Functionality

- **Live Summary Dashboard**: Tracks Total Issues, Open, In Progress, Resolved, and Active Critical counts.
- **Create & Edit Issues**: Validated form supporting `title`, `description`, `priority` (`Low`, `Medium`, `High`, `Critical`), `category` (`Bug`, `Feature`, `Infrastructure`, `Security`, `Documentation`), `status`, and `assignee`.
- **Search & Multi-Facet Filtering**: Filter issues by status, priority, category, or search keywords across title, description, and assignee.
- **Inline Status Workflow**: Move issues directly between `Open`, `In Progress`, and `Resolved` from the issue card.
- **Safe Deletion**: Two-step inline delete confirmation prevents accidental data loss.
- **Health Monitoring**: Live API and MongoDB connection status indicator via `/api/health`.
- **Input Validation & Error Handling**: Both client-side form validation and server-side Express/Mongoose validation with consistent JSON error responses.

## Technologies Used

- **MongoDB & Mongoose**: Document database and schema modeling/indexing
- **Express.js**: REST API routing, middleware, and centralized error handling
- **React.js (Vite)**: Component-based frontend UI
- **Node.js**: Backend runtime and built-in `node --test` test suite

## Application Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for a detailed layer-by-layer breakdown.

```text
issueflow-mern/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/issueController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validateIssue.js
│   │   ├── models/Issue.js
│   │   ├── routes/issueRoutes.js
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── tests/issue.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/issueApi.js
│   │   ├── components/
│   │   │   ├── FilterBar.jsx
│   │   │   ├── IssueForm.jsx
│   │   │   ├── IssueList.jsx
│   │   │   └── StatsCards.jsx
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── ARCHITECTURE.md
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check API server and MongoDB connection state |
| `GET` | `/api/issues/stats` | Get aggregated issue counts |
| `GET` | `/api/issues` | List issues (supports `status`, `priority`, `category`, `search` query params) |
| `GET` | `/api/issues/:id` | Get a single issue by MongoDB ObjectId |
| `POST` | `/api/issues` | Create a new issue (validated) |
| `PATCH` | `/api/issues/:id` | Partially update an existing issue |
| `DELETE` | `/api/issues/:id` | Delete an issue |

## Setup & Installation

### Prerequisites

- **Node.js** (v18 or higher, includes `npm`)
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repository

```bash
git clone <your-public-github-repo-url>
cd issueflow-mern
```

### 2. Configure Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` if needed (default local MongoDB URI is `mongodb://127.0.0.1:27017/issueflow`). If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

Optional — seed sample issues into MongoDB:

```bash
npm run seed
```

### 3. Configure Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

## Running the Application

1. **Start Backend** (inside `backend/`):
   ```bash
   npm run dev
   ```
   API runs on `http://localhost:5000`.

2. **Start Frontend** (inside `frontend/`):
   ```bash
   npm run dev
   ```
   React app runs on `http://localhost:5173`.

## Running Tests

Run the backend unit and API integration test suite (inside `backend/`):

```bash
npm test
```

## Screenshots / Demonstration

> **Note:** Add screenshots of your running dashboard here after starting the backend and frontend locally (for example, `docs/dashboard.png` and `docs/create-issue.png`).

## Known Limitations

- Single-workspace model without user authentication/JWT login (designed to keep the core issue-tracking workflow focused and easy to test).
- Stats are computed in JavaScript from queried documents, which is fast for small/medium teams; for tens of thousands of documents, switching to a MongoDB `$facet` aggregation pipeline would scale better.
- No real-time WebSocket push yet; UI refreshes after mutations or filter updates.

## AI Development Experience (Code0)

> **Instructions before submitting:** Open this project in VS Code with the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) installed, perform 3–5 real development/review/testing tasks with Code0, verify every result yourself, and fill in the exact details below before pushing to GitHub.

### 1. Architecture & Codebase Understanding
- **Task:** Used Code0 in VS Code to inspect `backend/src/app.js` and `backend/src/controllers/issueController.js` and trace how requests flow from React to MongoDB.
- **How Code0 Helped:** *(Fill in your observation after running Code0)*
- **Independent Verification:** *(Explain what you checked manually)*
- **Outcome:** *(Final result)*

### 2. Validation & Edge-Case Review
- **Task:** Used Code0 to review `backend/src/middleware/validateIssue.js` for edge cases (empty updates, whitespace-only titles, invalid ObjectIds).
- **How Code0 Helped:** *(Fill in your observation)*
- **Independent Verification:** *(Explain the invalid API requests you tested)*
- **Outcome:** *(Final result)*

### 3. Frontend Component Enhancement
- **Task:** Used Code0 to review or extend a React component (e.g., `frontend/src/components/IssueList.jsx` or adding a new feature such as sorting or CSV export).
- **How Code0 Helped:** *(Fill in your observation)*
- **Independent Verification:** *(Explain how you tested it in the browser)*
- **Outcome:** *(Final result)*

### 4. Testing & Debugging
- **Task:** Used Code0 to review `backend/tests/issue.test.js` and add/verify test cases.
- **How Code0 Helped:** *(Fill in your observation)*
- **Independent Verification:** *(Ran `npm test` and verified all assertions pass)*
- **Outcome:** *(Final result)*
