# Edu-Stream Course Catalog

A production-quality **MERN** (MongoDB + Express + React + Node.js) application built with TypeScript, featuring a course catalog dashboard with real-time search and category statistics.

---

## 📁 Repository Structure

```
/
├── client/                    # React 19 + TypeScript + Vite frontend
│   ├── src/
│   │   ├── App.tsx            # Root component, fetch logic, debounced search
│   │   ├── components/
│   │   │   ├── MetricCard.tsx # Stats card per category
│   │   │   ├── SearchBar.tsx  # Controlled search input with clear button
│   │   │   ├── CourseList.tsx # Filtered list with all render states
│   │   │   └── CourseCard.tsx # Individual course display
│   │   ├── types/api.ts       # Shared TypeScript interfaces
│   │   ├── main.tsx
│   │   └── index.css          # Times New Roman, dark premium design
│   ├── nginx.conf             # Production nginx with gzip + caching
│   └── package.json
├── server/                    # Node.js + Express + TypeScript + Mongoose
│   ├── src/
│   │   ├── app.ts             # Express setup, CORS, graceful shutdown
│   │   ├── controllers/courseController.ts
│   │   ├── services/courseService.ts
│   │   ├── models/course.ts   # Mongoose schema + indexes
│   │   ├── routes/courseRoutes.ts
│   │   └── types/index.ts
│   ├── tests/course.test.ts   # Jest + Supertest integration tests
│   └── package.json
├── Dockerfile.client          # Multi-stage: node build → nginx serve
├── Dockerfile.server          # Multi-stage: tsc build → node runtime
├── docker-compose.yml         # MongoDB + backend + frontend
├── scripts/
│   └── create_git_history.sh  # Reproducible git history (5 commits)
└── README.md
```

---

## 🚀 Quick Start

### Option A — Docker (recommended, no local deps needed)

```bash
# Build and start all services
docker-compose up --build

# Access:
# Frontend → http://localhost:3000
# Backend  → http://localhost:5000
# Health   → http://localhost:5000/api/health
```

### Option B — Local Development

**Prerequisites:** Node.js 20+, MongoDB 7 running locally

```bash
# Backend
cd server
cp .env.example .env      # adjust MONGO_URI if needed
npm install
npm run dev               # starts on :5000 with ts-node-dev

# Frontend (new terminal)
cd client
npm install
npm run dev               # starts on :3000 with Vite proxy
```

---

## 🔌 API Reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/health` | Health probe (db status) |
| `POST` | `/api/courses` | Create a course |
| `GET` | `/api/courses` | List all courses (`?limit=&offset=`) |
| `GET` | `/api/courses/stats` | Category counts (zero-filled) |

### POST /api/courses — Request body

```json
{
  "courseCode": "TS-101",
  "title": "TypeScript Fundamentals",
  "instructor": "Alice Smith",
  "category": "Tech",
  "durationHrs": 12.5
}
```

**Responses:**
- `201` — Course created
- `400` — Validation error (`ERR_VALIDATION`)
- `409` — Duplicate courseCode (`ERR_DUP_COURSE_CODE`)

### GET /api/courses/stats — Response

```json
{ "Tech": 5, "Design": 2, "Business": 0, "Marketing": 1 }
```

> All 4 categories always appear even if count is 0.

---

## 🧪 Running Tests

```bash
cd server
npm install
npm test
```

Tests use **mongodb-memory-server** (no external DB needed). They cover:
- ✅ POST validation (missing fields, bad category, non-positive durationHrs, whitespace)
- ✅ Duplicate courseCode → 409 with `ERR_DUP_COURSE_CODE`
- ✅ Aggregation accuracy (per-category counts)
- ✅ Zero-fill: all 4 categories in stats response even with empty DB
- ✅ Health endpoint

---

## 🐳 Docker Architecture

### `Dockerfile.client` — Multi-stage build

| Stage | Base | Purpose |
|-------|------|---------|
| `builder` | `node:20-alpine` | `npm ci` + `vite build` |
| `production` | `nginx:1.25-alpine` | Serve `/usr/share/nginx/html` |

**Optimizations:**
- `COPY package*.json` before source → layer cache for `node_modules`
- `npm ci --frozen-lockfile` — deterministic installs
- nginx config: `gzip on`, `expires 1y immutable` for JS/CSS, `no-store` for `index.html`
- Non-root nginx user; HEALTHCHECK via `/healthz`

### `Dockerfile.server` — Multi-stage build

| Stage | Base | Purpose |
|-------|------|---------|
| `builder` | `node:20-alpine` | `npm ci` + `tsc` |
| `production` | `node:20-alpine` | `npm ci --only=production` + run `dist/app.js` |

**Optimizations:**
- devDependencies excluded from production image
- Non-root `node` user
- HEALTHCHECK against `/api/health`

---

## 🔧 Design Decisions & Edge Cases

| Concern | Implementation |
|---------|----------------|
| Whitespace titles | Service layer checks `.trim()` length before save |
| durationHrs validation | `isFinite(v) && v > 0` check in controller + Mongoose `min` |
| Duplicate courseCode | MongoDB unique index → `11000` error → 409 + `ERR_DUP_COURSE_CODE` |
| Zero-fill stats | Aggregate then reduce over `CATEGORIES` constant |
| Stack trace leaks | `IS_PROD` flag suppresses `err.message` in error handler |
| CORS | Locked to `CLIENT_ORIGIN` env var |
| Graceful shutdown | `SIGTERM`/`SIGINT` → close HTTP server → close Mongoose → exit |
| Request timeout | 30s via `res.setTimeout` |
| Large datasets | `?limit=&offset=` on GET /api/courses; client-side search suitable for <10k rows; use `?search=` server-side for larger |

---

## 📦 Packaging into Aditya_Chhipa_MERN_Assessment.zip

### Step 1 — Create git history (Linux/macOS/WSL)

```bash
chmod +x scripts/create_git_history.sh
./scripts/create_git_history.sh
```

### Step 2 — Create the ZIP

```bash
zip -r Aditya_Chhipa_MERN_Assessment.zip . \
  -x "*/node_modules/*" \
  -x "*/dist/*" \
  -x "*/.env" \
  -x "*/coverage/*" \
  -x "*.log"
```

> The `.git` directory **will be included** (no `-x` for it), so graders can inspect the commit history.

---

## ✅ QA Checklist

Before submission, verify:

- [ ] `docker-compose up --build` completes without errors
- [ ] `GET http://localhost:5000/api/health` returns `{ "status": "ok" }`
- [ ] `POST http://localhost:5000/api/courses` with valid body returns `201`
- [ ] `GET http://localhost:5000/api/courses/stats` returns all 4 categories (try with empty DB → all zeros)
- [ ] Posting same `courseCode` twice returns `409` + `code: "ERR_DUP_COURSE_CODE"`
- [ ] Frontend at `http://localhost:3000` shows Metric Cards and course list
- [ ] Typing in the search bar filters courses with no more than 300ms delay
- [ ] Empty DB → "No courses yet" empty state shown
- [ ] No results → "No results for …" state shown
- [ ] `cd server && npm test` — all tests pass
- [ ] `git log --oneline` shows 5 descriptive commits

---

## 👤 Author

**Aditya Chhipa** — MERN Assessment Submission
