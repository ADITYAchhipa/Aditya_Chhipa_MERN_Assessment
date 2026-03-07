# Edu-Stream — Technical Documentation

> **Version:** 1.0.0 | **Author:** Aditya Chhipa | **Stack:** MERN (MongoDB, Express, React, Node.js) + TypeScript

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Environment Variables](#5-environment-variables)
6. [Getting Started](#6-getting-started)
7. [Backend — API Reference](#7-backend--api-reference)
8. [Backend — Code Architecture (MVC)](#8-backend--code-architecture-mvc)
9. [Database Schema](#9-database-schema)
10. [Frontend — Component Architecture](#10-frontend--component-architecture)
11. [Frontend — State Management & Data Flow](#11-frontend--state-management--data-flow)
12. [Docker & Containerisation](#12-docker--containerisation)
13. [Testing](#13-testing)
14. [Security Considerations](#14-security-considerations)
15. [Error Handling](#15-error-handling)
16. [Performance Optimisations](#16-performance-optimisations)
17. [Scalability Architecture (Production)](#17-scalability-architecture-production)

---

## 1. Project Overview

**Edu-Stream** is a full-stack Course Catalog application built as a MERN assessment project. It allows users to browse, search, filter, create, and delete online courses organised across four categories. The application showcases core full-stack engineering disciplines: RESTful API design, MongoDB aggregation, React state management, TypeScript type safety, containerisation with Docker, and professional UI/UX design.

### Key Features

| Feature | Details |
|---|---|
| Course Listing | Browse all courses sorted by creation date (newest first) |
| Search | Real-time debounced search by course title (300ms) |
| Category Filtering | Click category metric cards to filter by Tech / Design / Business / Marketing |
| Category Statistics | Live aggregated counts per category with zero-fill for empty categories |
| Create Course | Modal form with full validation — creates course via REST API |
| Delete Course | Trash icon on each card with confirmation dialog |
| Startup Animation | Spinning coin curtain reveal animation on first page load |
| Responsive UI | Mobile-friendly dark-theme dashboard |

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENT (Browser)                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │        React + Vite SPA (TypeScript)                               │ │
│  │  App.tsx ─► MetricCards ─► CourseList ─► CourseCard               │ │
│  │  ─► SearchBar ─► CreateCourseModal ─► SpinningCoinReveal          │ │
│  └──────────────────────────┬─────────────────────────────────────────┘ │
│                             │ HTTP / fetch()                             │
└─────────────────────────────┼───────────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────────────┐
│                       API SERVER (Node.js + Express)                    │
│  ┌──────────────┐   ┌────────────────┐   ┌──────────────────────────┐  │
│  │    Routes    │──►│  Controllers   │──►│       Services           │  │
│  │ /api/courses │   │ Validation /   │   │ Business Logic /         │  │
│  │ /api/health  │   │ HTTP Adapters  │   │ Aggregation / CRUD       │  │
│  └──────────────┘   └────────────────┘   └──────────┬───────────────┘  │
│  Middleware: Helmet, CORS, Morgan, Timeout           │                  │
└─────────────────────────────────────────────────────┼──────────────────┘
                                                      │ Mongoose ODM
┌─────────────────────────────────────────────────────▼──────────────────┐
│                        MongoDB (mongo:7.0)                              │
│  Collection: courses                                                    │
│  Indexes: courseCode (unique), title, category                          │
└────────────────────────────────────────────────────────────────────────┘
```

All three tiers are containerised with Docker Compose, communicating over an isolated internal bridge network (`edustream-net`).

---

## 3. Technology Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 20 (LTS) | JavaScript runtime |
| Express.js | ^4.x | HTTP framework |
| TypeScript | ^5.x | Type safety |
| Mongoose | ^8.x | MongoDB ODM |
| Helmet | ^7.x | HTTP security headers |
| CORS | ^2.x | Cross-Origin Resource Sharing |
| Morgan | ^1.x | HTTP request logging |
| express-async-errors | ^3.x | Async error propagation |
| dotenv | ^16.x | Environment variable management |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | ^5.x | Type safety |
| Vite | ^6.x | Dev server & build tool |
| framer-motion | ^11.x | Spinning coin animation |
| Vanilla CSS | — | Styling (no Tailwind) |

### Infrastructure

| Technology | Purpose |
|---|---|
| Docker | Containerisation |
| Docker Compose | Multi-service orchestration |
| Nginx | Frontend static file serving (production) |
| MongoDB 7.0 | Database |
| Jest + Supertest | Backend integration testing |
| mongodb-memory-server | In-memory MongoDB for tests |

---

## 4. Project Structure

```
Aditya_Chhipa_MERN_Assessment/
│
├── Dockerfile.client          # Multi-stage frontend Docker build
├── Dockerfile.server          # Multi-stage backend Docker build
├── docker-compose.yml         # Service orchestration
├── .gitignore
├── README.md
├── DOCUMENTATION.md           # ← This file
│
├── server/                    # Backend application
│   ├── src/
│   │   ├── app.ts             # Express app factory (middleware, routes)
│   │   ├── server.ts          # DB connection + HTTP server bootstrap
│   │   ├── models/
│   │   │   └── course.ts      # Mongoose schema & TypeScript interface
│   │   ├── controllers/
│   │   │   └── courseController.ts  # HTTP request handlers
│   │   ├── services/
│   │   │   └── courseService.ts     # Business logic & aggregation
│   │   ├── routes/
│   │   │   └── courseRoutes.ts      # Express router definitions
│   │   └── types/
│   │       └── index.ts             # Shared TypeScript type definitions
│   ├── tests/
│   │   └── course.test.ts     # Integration test suite (16 tests)
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.test.json
│   └── .env.example
│
└── client/                    # Frontend application
    ├── src/
    │   ├── main.tsx           # React entry point
    │   ├── App.tsx            # Root component, state, fetch orchestration
    │   ├── index.css          # Global styles (Times New Roman, dark theme)
    │   ├── components/
    │   │   ├── MetricCard.tsx        # Category stats card (clickable filter)
    │   │   ├── SearchBar.tsx         # Debounced search input
    │   │   ├── CourseList.tsx        # Filtered course grid wrapper
    │   │   ├── CourseCard.tsx        # Individual course display card
    │   │   ├── CreateCourseModal.tsx # Form modal for adding courses
    │   │   └── SpinningCoin.tsx      # Startup reveal animation
    │   └── types/
    │       └── api.ts         # TypeScript interfaces for API responses & props
    ├── nginx.conf             # Production Nginx config (gzip, caching)
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    └── package.json
```

---

## 5. Environment Variables

### Backend (`server/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Port the Express server listens on |
| `MONGO_URI` | `mongodb://localhost:27017/edustream` | Full MongoDB connection string |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Allowed CORS origin (frontend URL) |
| `NODE_ENV` | `development` | Set to `production` to silence error details in responses |

Copy `server/.env.example` to `server/.env` and fill in your values.

### Frontend (`client/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | *(empty — falls back to `/api`)* | Backend API base URL for local dev |

---

## 6. Getting Started

### Prerequisites

- Node.js 20+
- Docker Desktop (for containerised setup)
- MongoDB (local) or a MongoDB Atlas connection string

---

### Option A — Local Development (Recommended)

**1. Start MongoDB** (Docker is easiest):
```bash
docker run -d --name edustream-mongo -p 27017:27017 mongo:7.0
```

**2. Start the Backend:**
```bash
cd server
cp .env.example .env         # fill in MONGO_URI etc.
npm install
npm run dev                  # starts on http://localhost:5000
```

**3. Start the Frontend:**
```bash
cd client
npm install
npm run dev                  # starts on http://localhost:3000
```

Open `http://localhost:3000` in your browser.

---

### Option B — Docker Compose (Full Stack)

```bash
# Build and start all 3 services (MongoDB + Backend + Frontend)
docker-compose up --build

# To stop and clean up
docker-compose down -v
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/api/health |

---

### Option C — Individual Docker Builds

```bash
# Build and run backend image standalone
docker build -f Dockerfile.server -t edustream-server ./server
docker run -p 5000:5000 --env-file server/.env edustream-server

# Build and run frontend image standalone
docker build -f Dockerfile.client -t edustream-client ./client
docker run -p 3000:80 edustream-client
```

---

## 7. Backend — API Reference

**Base URL:** `http://localhost:5000`

All responses are `Content-Type: application/json`. All errors follow the uniform `ApiError` shape:
```json
{
  "error": "Human-readable description",
  "code": "ERR_CODE_CONSTANT",
  "details": {}  // optional, only in dev
}
```

---

### `GET /api/health`

Returns the health status of the server and database connection.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "db": "connected",
  "timestamp": "2025-03-06T12:00:00.000Z"
}
```

**Response `503 Service Unavailable`:** DB is not connected.

---

### `GET /api/courses`

Returns a list of all courses, sorted by `createdAt` descending (newest first).

**Query Parameters:**

| Param | Type | Default | Max | Description |
|---|---|---|---|---|
| `limit` | number | `100` | `1000` | Number of results to return |
| `offset` | number | `0` | — | Number of results to skip (pagination) |

**Example Request:**
```
GET /api/courses?limit=20&offset=0
```

**Response `200 OK`:**
```json
[
  {
    "_id": "65f1a2b3c4d5e6f7g8h9i0j1",
    "courseCode": "WEB101",
    "title": "Introduction to Web Development",
    "instructor": "Jane Smith",
    "category": "Tech",
    "durationHrs": 12.5,
    "createdAt": "2025-03-06T10:00:00.000Z",
    "updatedAt": "2025-03-06T10:00:00.000Z"
  }
]
```

---

### `POST /api/courses`

Creates a new course. All fields are required.

**Request Body:**
```json
{
  "courseCode": "WEB101",
  "title": "Introduction to Web Development",
  "instructor": "Jane Smith",
  "category": "Tech",
  "durationHrs": 12.5
}
```

**Field Validation Rules:**

| Field | Type | Constraints |
|---|---|---|
| `courseCode` | string | 2–20 alphanumeric characters (auto-uppercased). Must be unique |
| `title` | string | 2–200 characters, cannot be whitespace-only |
| `instructor` | string | 2–100 characters, cannot be whitespace-only |
| `category` | string | Must be one of: `Tech`, `Design`, `Business`, `Marketing` |
| `durationHrs` | number | Must be a positive finite number greater than 0 |

**Response `201 Created`:** The created course document.

**Error Responses:**

| Status | Code | Reason |
|---|---|---|
| `400` | `ERR_VALIDATION` | Missing field, whitespace-only value, invalid `durationHrs`, or invalid category |
| `409` | `ERR_DUP_COURSE_CODE` | A course with this `courseCode` already exists |

---

### `GET /api/courses/stats`

Returns the count of courses per category. **Always returns all 4 categories**, even if the count is `0` (zero-fill).

> **Note:** This route is defined *before* `/:id` in the router to prevent `"stats"` being misinterpreted as a MongoDB ObjectId.

**Response `200 OK`:**
```json
{
  "Tech": 5,
  "Design": 2,
  "Business": 0,
  "Marketing": 3
}
```

The aggregation uses MongoDB's `$group` pipeline stage:
```js
Course.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
```

---

### `DELETE /api/courses/:id`

Deletes a course by its MongoDB ObjectId.

**Path Parameter:** `:id` — A valid MongoDB ObjectId string.

**Response `204 No Content`:** Successful deletion, no body.

**Error Responses:**

| Status | Code | Reason |
|---|---|---|
| `400` | `ERR_VALIDATION` | The provided `id` is not a valid MongoDB ObjectId format |
| `404` | `ERR_NOT_FOUND` | No course found with the given `id` |

---

## 8. Backend — Code Architecture (MVC)

The backend follows a strict **Model → Service → Controller → Route** separation of concerns.

```
HTTP Request
     │
     ▼
[Routes]           courseRoutes.ts
  Maps URL patterns to controller functions.
  ONLY routing logic — no business logic.
     │
     ▼
[Controllers]      courseController.ts
  HTTP layer ONLY.
  Validates request shape (presence checks, type checks, enum checks).
  Calls the service layer, then formats the HTTP response.
  Never reads from the database directly.
     │
     ▼
[Services]         courseService.ts
  Pure business logic.
  Owns all database interactions via the Mongoose model.
  Has zero knowledge of HTTP (no req/res objects).
  Contains the aggregation pipeline and duplicate-key detection.
     │
     ▼
[Model]            course.ts
  Mongoose Schema definition.
  Declarative validation constraints.
  Database indexes.
```

### Middleware Stack (applied in `app.ts`)

| Middleware | Purpose |
|---|---|
| `helmet()` | Sets 15+ security-focused HTTP response headers |
| `cors()` | Restricts browser cross-origin requests to `CLIENT_ORIGIN` only |
| `express.json({ limit: '1mb' })` | Parses JSON request bodies, caps payload size |
| `morgan()` | HTTP request/response logging (`combined` in prod, `dev` in dev) |
| Custom timeout | Returns `503` if any request exceeds 30 seconds |

---

## 9. Database Schema

**Collection:** `courses`

| Field | BSON Type | Required | Constraints | Index |
|---|---|---|---|---|
| `_id` | ObjectId | Auto | — | Primary (auto) |
| `courseCode` | String | Yes | 2–20 alphanum, uppercase, unique | Unique |
| `title` | String | Yes | 2–200 chars, trimmed | Yes |
| `instructor` | String | Yes | 2–100 chars, trimmed | — |
| `category` | String | Yes | Enum: Tech, Design, Business, Marketing | Yes |
| `durationHrs` | Number | Yes | > 0, finite | — |
| `createdAt` | Date | Auto (timestamps) | — | — |
| `updatedAt` | Date | Auto (timestamps) | — | — |

> `versionKey: false` — The `__v` Mongoose version key is disabled to keep documents clean.

---

## 10. Frontend — Component Architecture

The frontend is a single-page application composed of the following components.

### Component Hierarchy

```
App.tsx  (Root: owns all state, all fetches)
│
├── SpinningCoinReveal          Startup curtain animation (unmounts after complete)
│
├── <main>
│   ├── MetricCard × 4         Category stat card (Tech/Design/Business/Marketing)
│   │                          Acts as a clickable filter toggle
│   │
│   ├── SearchBar              Controlled input; debounce handled by App.tsx
│   │
│   ├── [Clear Filters button] Conditionally shown when filters are active
│   ├── [Add Course button]    Opens CreateCourseModal
│   │
│   └── CourseList             Receives full course array + filters from App.tsx
│       │                      Applies category + search filtering locally (useMemo)
│       └── CourseCard × N     Displays individual course; has delete button
│
└── CreateCourseModal          Controlled form modal for creating a new course
```

### Component Descriptions

| Component | File | Responsibility |
|---|---|---|
| `App` | `App.tsx` | Owns all application state. Orchestrates all API fetches. Implements debounce logic for search |
| `MetricCard` | `MetricCard.tsx` | Displays a category name + course count. Supports `isActive` prop for visual filter feedback and `onClick` for filter toggling |
| `SearchBar` | `SearchBar.tsx` | Controlled input with a clear button. Passes value up via `onChange` callback |
| `CourseList` | `CourseList.tsx` | Receives full course list from parent. Applies `activeCategory` + `searchQuery` filters via `useMemo`. Handles skeleton loading, error, and empty states |
| `CourseCard` | `CourseCard.tsx` | Renders a single course's data. Shows category badge, course code, title, instructor, and duration. Includes a delete button wired to `onDelete` callback |
| `CreateCourseModal` | `CreateCourseModal.tsx` | Controlled modal form. Validates all fields locally before submitting `POST /api/courses`. Shows inline error messages |
| `SpinningCoinReveal` | `SpinningCoin.tsx` | Full-screen curtain animation on first load using `framer-motion`. Shows a spinning coin, then slides two panels apart to reveal the dashboard. Unmounts itself after completion |

---

## 11. Frontend — State Management & Data Flow

All state lives in `App.tsx` (single source of truth). No external state library is used.

### State Variables

| State | Type | Purpose |
|---|---|---|
| `courses` | `CourseDTO[]` | Full list of courses fetched from API |
| `stats` | `CategoryStats \| null` | Category course counts from `/api/courses/stats` |
| `statsLoading` | `boolean` | Controls stats skeleton loading state |
| `coursesLoading` | `boolean` | Controls course grid skeleton loading state |
| `coursesError` | `string \| null` | Non-null when the course fetch fails |
| `inputQuery` | `string` | Drives the `SearchBar` display value immediately |
| `debouncedQuery` | `string` | Used for actual filtering; updated 300ms after `inputQuery` |
| `activeCategory` | `Category \| null` | The currently selected category filter |
| `isAddModalOpen` | `boolean` | Controls `CreateCourseModal` visibility |

### Search Debounce

The search input uses a manual `useRef`-based debounce pattern with a 300ms delay. `inputQuery` updates on every keystroke (keeping the input responsive), while `debouncedQuery` only updates 300ms after the user stops typing (preventing excessive re-renders of the course list).

### Category Filtering

Filtering is done entirely client-side inside `CourseList.tsx` using `useMemo`. The filter logic runs against the already-fetched course list in memory — there are no additional API calls per filter action.

---

## 12. Docker & Containerisation

### Dockerfile.server — Multi-Stage Backend Build

| Stage | Base Image | What it does |
|---|---|---|
| `builder` | `node:20-alpine` | Installs all dependencies, compiles TypeScript to `/dist` |
| `production` | `node:20-alpine` | Copies only the compiled `/dist` and production `node_modules`. Runs as non-root user `node` |

**Benefits:** Small final image (no dev tools or TypeScript compiler), non-root execution for security.

### Dockerfile.client — Multi-Stage Frontend Build

| Stage | Base Image | What it does |
|---|---|---|
| `builder` | `node:20-alpine` | Installs dependencies, runs `npm run build` to generate `/dist` static assets |
| `production` | `nginx:1.25-alpine` | Copies static assets into Nginx's serve directory. Uses custom `nginx.conf` for gzip and aggressive caching |

### docker-compose.yml — Service Graph

```
mongodb  ←── (healthcheck: mongosh ping)
    ↑
backend  ←── (healthcheck: wget /api/health)
              depends_on: mongodb (healthy)
    ↑
frontend
              depends_on: backend (healthy)
```

All three services share the `edustream-net` bridge network. `mongo_data` is a named volume for MongoDB data persistence across restarts.

---

## 13. Testing

### Running Tests

```bash
cd server
npm test
```

The test suite runs against an in-memory MongoDB instance (no real database needed) using `mongodb-memory-server`. This makes tests fast, isolated, and portable.

### Test Coverage

The `server/tests/course.test.ts` file includes **16 integration tests** covering:

| Category | Tests |
|---|---|
| `POST /api/courses` — Validation | Missing fields, whitespace-only values, invalid duration, invalid category |
| `POST /api/courses` — Duplicate detection | Returns `409` with `ERR_DUP_COURSE_CODE` for duplicate `courseCode` |
| `GET /api/courses` — Listing | Returns empty array initially; returns created courses sorted correctly |
| `GET /api/courses/stats` — Aggregation | Returns all 4 categories; counts are accurate; zero-fill works correctly |
| `DELETE /api/courses/:id` | Successful deletion; invalid ObjectId; non-existent ID |

### TypeScript Type Checking

To run a full type-check with zero tolerance for errors:
```bash
# Backend
cd server && npx tsc --noEmit

# Frontend
cd client && npx tsc --noEmit
```

---

## 14. Security Considerations

| Concern | Mitigation |
|---|---|
| HTTP Header security | `helmet()` middleware sets HSTS, X-Frame-Options, X-Content-Type-Options, CSP, and more |
| CORS | Strict allowlist — only requests from `CLIENT_ORIGIN` are permitted |
| Injection | Mongoose schema strict validation and type enforcement prevents NoSQL injection |
| Payload flooding | JSON body parser is capped at `1mb` |
| Request timeouts | All requests timeout at 30 seconds (returns `503`) preventing slow-loris attacks |
| Stack trace leaks | In production (`NODE_ENV=production`), error handlers return only a generic message, never a stack trace |
| Container security | Backend and frontend production containers run as non-root users |
| Input validation | Multi-layer: controller-level checks → service-level guards → Mongoose schema constraints |

---

## 15. Error Handling

### Error Response Shape

All errors across the entire API return a consistent `ApiError` JSON object:

```typescript
interface ApiError {
  error: string;      // Human-readable message
  code: string;       // Machine-readable constant (for frontend handling)
  details?: unknown;  // Additional context (omitted in production)
}
```

### Error Codes Reference

| Code | HTTP Status | Meaning |
|---|---|---|
| `ERR_VALIDATION` | `400` | Request failed validation (missing fields, bad format, invalid enum) |
| `ERR_DUP_COURSE_CODE` | `409` | A course with the provided `courseCode` already exists |
| `ERR_NOT_FOUND` | `404` | Resource (course) was not found by the given ID |
| `ERR_TIMEOUT` | `503` | Request processing exceeded 30 seconds |
| `ERR_INTERNAL` | `500` | Unexpected server error (masked in production) |

---

## 16. Performance Optimisations

### Backend

- **MongoDB Indexes:** `courseCode` (unique), `title`, and `category` fields are indexed for fast query performance.
- **Pagination:** `GET /api/courses` supports `limit` and `offset` query params, capped at 1000 results to prevent memory exhaustion.
- **Async-errors:** `express-async-errors` ensures all async errors bubble to the global error handler without boilerplate `try/catch` in every controller.

### Frontend

- **Debounced Search:** 300ms debounce prevents excessive re-renders during fast typing.
- **Client-Side Filtering:** Category and search filters operate on the in-memory course list using `useMemo`, avoiding redundant network requests.
- **AbortController:** All `fetch` calls in `useEffect` are tied to an `AbortController` to prevent state updates on unmounted components.
- **Skeleton Loading:** Skeleton cards are displayed during data fetching, preventing layout shifts.
- **Optimistic UI (Delete):** When a course is deleted, it is immediately removed from the local `courses` state before the server confirms, giving instant visual feedback.

### Production (Nginx)

- **Gzip compression** for all static assets.
- **Aggressive caching** headers for JS/CSS bundles (hashed filenames allow long cache TTLs).
- **SPA routing** — all unknown paths fall back to `index.html`.

---

## 17. Scalability Architecture (Production)

For a high-traffic, production deployment, the following architecture is recommended:

```
Users
  │
  ▼
CDN (CloudFront / Cloudflare)
  │  Static assets (React SPA, JS, CSS, images)
  │
  ▼
Application Load Balancer (ALB)
  │  + WAF (DDoS protection, rate limiting)
  │
  ▼
Auto-Scaling Group
  [Node.js API Container] [Node.js API Container] [Node.js API Container]
  │
  ├──► Redis Cache (ElastiCache)
  │     Caches: GET /api/courses, GET /api/courses/stats
  │     TTL: 30–60 seconds
  │
  └──► MongoDB Atlas Replica Set
        ├── Primary Node   (Writes: POST, DELETE)
        └── Read Replicas  (Reads: GET queries distributed across replicas)
```

**Key Scaling Principles:**
- **Read/Write separation** — GET operations hit read replicas; write operations target the primary.
- **Cache-aside pattern** — Redis absorbs the majority of read traffic for course listings and stats.
- **Horizontal scaling** — Stateless Node.js API containers can scale to any number of replicas behind the ALB.
- **Health-check driven** — Load balancer routes only to healthy containers (using `/api/health`).

---

*Documentation generated for Edu-Stream MERN Assessment — Aditya Chhipa, 2025.*
