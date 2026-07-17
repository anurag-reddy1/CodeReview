# CodeReview

A collaborative code review platform built with React, Node.js, Express, and MongoDB.

## Features

- JWT authentication with access tokens (in-memory) and refresh tokens (httpOnly cookie)
- Repository and pull request management
- Inline code comments with threaded replies anchored to line numbers
- Review verdicts (Approve / Request Changes / Comment) with auto-approval at 2 approvals
- Analytics dashboard with charts powered by MongoDB aggregation pipelines

## Project Structure

```
CodeReview/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── context/        # AuthContext for global auth state
│       ├── hooks/          # useAuth, usePullRequest, useComments, useAnalytics
│       ├── pages/          # Login, Register, Dashboard, Repositories, CodeReview
│       └── services/       # axios API client with auto token refresh
└── server/                 # Node.js + Express backend
    ├── config/             # MongoDB connection
    ├── controllers/        # Business logic per resource
    ├── middleware/         # authenticateToken, errorHandler, requestValidator
    ├── models/             # Mongoose schemas
    ├── routes/             # Express routers
    └── seed.js             # Database seed script
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Setup

### 1. Clone and install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment variables

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/codereview
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates:
- 3 users (alice@example.com, bob@example.com, carol@example.com — password: `password123`)
- 2 repositories
- 5 pull requests with varying statuses
- 17 comments including threaded replies
- 7 reviews

### 4. Run the application

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Open http://localhost:5173 in your browser.

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Login and receive tokens |
| POST | /api/auth/refresh | Refresh access token using cookie |
| POST | /api/auth/logout | Logout and clear refresh token |
| GET | /api/repositories | List accessible repositories |
| POST | /api/repositories | Create a repository |
| GET | /api/repositories/:id | Get repository details |
| DELETE | /api/repositories/:id | Delete owned repository |
| GET | /api/repositories/:repoId/pullrequests | List pull requests |
| POST | /api/repositories/:repoId/pullrequests | Create pull request |
| GET | /api/repositories/:repoId/pullrequests/:prId | Get pull request |
| PATCH | /api/repositories/:repoId/pullrequests/:prId/status | Update PR status |
| GET | /api/pullrequests/:prId/comments | Get all comments |
| POST | /api/pullrequests/:prId/comments | Add a comment |
| PATCH | /api/comments/:commentId/resolve | Resolve a comment |
| POST | /api/comments/:commentId/reply | Reply to a comment |
| POST | /api/pullrequests/:prId/reviews | Submit a review |
| GET | /api/pullrequests/:prId/reviews | Get all reviews |
| GET | /api/analytics/overview | PR counts, avg comments, top reviewers |
| GET | /api/analytics/activity | PRs opened per day (last 30 days) |

## Component Overview

| Component | Description |
|-----------|-------------|
| `AuthContext` | Global auth state — user, accessToken, login/logout/refresh functions |
| `useAuth` | Wires token accessors into the axios instance and exposes auth context |
| `usePullRequest` | Fetches PR list or single PR; handles create and status update |
| `useComments` | Fetches, posts, and resolves comments for a PR |
| `useAnalytics` | Fetches overview and activity data for the dashboard |
| `CodeViewer` | Line-by-line code display; clickable lines open inline comment input |
| `CommentPanel` | Right-panel list of comment threads grouped by top-level comment |
| `CommentThread` | Single comment with its replies and resolve/reply actions |
| `ReviewSection` | Displays existing reviews and form to submit a new verdict |

## Security

- Passwords hashed with bcrypt (10 salt rounds)
- Access tokens expire in 15 minutes; refresh tokens in 7 days
- Refresh tokens stored in httpOnly, sameSite=strict cookies
- All request bodies validated with Joi before reaching controllers
- Repository and comment ownership enforced on all mutating endpoints
- CORS restricted to configured CLIENT_URL

## Real-Time Architecture

### Why WebSockets over SSE

Code review is an inherently collaborative, bi-directional activity. Multiple reviewers can be on the same pull request page simultaneously, and each one both produces and consumes events — posting comments, resolving threads, submitting verdicts. Server-Sent Events (SSE) only push data one way (server → client) and cannot carry client-initiated join/leave signals. Socket.io's bi-directional channel lets each client tell the server which PR room it's watching, so the server only broadcasts to the relevant audience.

By contrast, FlagFlow's SSE implementation is appropriate there because flag toggle notifications flow purely from server to client — no client-to-server signalling is needed, and all clients care about all flags.

### Room-Based Architecture

Each pull request gets its own Socket.io room named `pr:<prId>`. When a user opens a PR detail page, the client emits `joinPullRequest` and the server runs `socket.join('pr:<prId>')`. All five broadcast events (`commentAdded`, `replyAdded`, `commentResolved`, `reviewAdded`, `prStatusChanged`) are emitted exclusively to that room — users viewing other PRs or other pages receive nothing. Socket.io handles room cleanup automatically when a socket disconnects.

### Join / Leave Lifecycle

1. User navigates to `/repositories/:repoId/pullrequests/:prId` → `usePullRequestSocket` mounts → client emits `joinPullRequest({ prId })`
2. User navigates away → React unmounts the hook → cleanup function emits `leavePullRequest({ prId })` and calls `socket.off()` on all five listeners
3. If the connection drops, Socket.io reconnects automatically and the `joinPullRequest` emit fires again on reconnect via the `useSocket` effect

### Deduplication Strategy

When the current user posts a comment, two things happen nearly simultaneously: the REST response adds the comment to local state, and the socket event broadcasts it to the room (including back to the sender). Without deduplication, the comment would appear twice. Before appending any socket payload to state, the callbacks in `CodeReview.jsx` check whether an item with the same `_id` already exists:

```js
setComments((prev) => {
  if (prev.some((c) => c._id === data.comment._id)) return prev
  return [...prev, data.comment]
})
```

The same guard is applied to `onReplyAdded` and in `ReviewSection` for `onReviewAdded`.

### Socket Authentication

The JWT access token is passed during the Socket.io handshake (`{ auth: { token: accessToken } }`). A server-side middleware verifies it before the connection is established, so unauthenticated clients are rejected at the transport level — not just at the REST layer.
