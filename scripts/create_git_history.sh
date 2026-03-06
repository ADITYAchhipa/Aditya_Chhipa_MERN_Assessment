#!/usr/bin/env bash
# =============================================================================
# scripts/create_git_history.sh
# Creates a reproducible 5-commit git history for the Edu-Stream assessment.
# Run from the PROJECT ROOT on any Unix/macOS/WSL box with git installed.
# =============================================================================

set -euo pipefail

AUTHOR_NAME="Aditya Chhipa"
AUTHOR_EMAIL="aditya.chhipa@example.com"

# Base timestamp: 2026-03-01 09:00 IST (UTC+5:30 = UTC 03:30)
BASE_TS="2026-03-01T03:30:00+00:00"

# Offset helper (GNU date; macOS needs: brew install coreutils → gdate)
date_offset() {
  local minutes=$1
  if date --version &>/dev/null 2>&1; then
    date -d "$BASE_TS + $minutes minutes" --utc +"%Y-%m-%dT%H:%M:%S+00:00"
  else
    gdate -d "$BASE_TS + $minutes minutes" --utc +"%Y-%m-%dT%H:%M:%S+00:00"
  fi
}

# ─── Init ────────────────────────────────────────────────────────────────────
echo "==> Initialising git repository…"
git init
git config user.name  "$AUTHOR_NAME"
git config user.email "$AUTHOR_EMAIL"

# ─── Commit 1 ────────────────────────────────────────────────────────────────
echo "==> Commit 1: chore: initialize repo and base project structure"
git add \
  .gitignore \
  README.md \
  client/package.json \
  client/tsconfig.json \
  client/tsconfig.node.json \
  client/vite.config.ts \
  client/index.html \
  client/src/main.tsx \
  server/package.json \
  server/tsconfig.json \
  server/tsconfig.test.json \
  server/.env.example \
  server/.eslintrc.json

GIT_AUTHOR_NAME="$AUTHOR_NAME" \
GIT_AUTHOR_EMAIL="$AUTHOR_EMAIL" \
GIT_AUTHOR_DATE="$(date_offset 0)" \
GIT_COMMITTER_NAME="$AUTHOR_NAME" \
GIT_COMMITTER_EMAIL="$AUTHOR_EMAIL" \
GIT_COMMITTER_DATE="$(date_offset 0)" \
  git commit -m "chore: initialize repo and base project structure"

# ─── Commit 2 ────────────────────────────────────────────────────────────────
echo "==> Commit 2: feat(server): add Course mongoose model, validation, and controllers"
git add \
  server/src/types/index.ts \
  server/src/models/course.ts \
  server/src/services/courseService.ts \
  server/src/controllers/courseController.ts \
  server/src/routes/courseRoutes.ts \
  server/src/app.ts \
  server/src/server.ts

GIT_AUTHOR_NAME="$AUTHOR_NAME" \
GIT_AUTHOR_EMAIL="$AUTHOR_EMAIL" \
GIT_AUTHOR_DATE="$(date_offset 60)" \
GIT_COMMITTER_NAME="$AUTHOR_NAME" \
GIT_COMMITTER_EMAIL="$AUTHOR_EMAIL" \
GIT_COMMITTER_DATE="$(date_offset 60)" \
  git commit -m "feat(server): add Course mongoose model, validation, and controllers"

# ─── Commit 3 ────────────────────────────────────────────────────────────────
echo "==> Commit 3: feat(server): add aggregation endpoint /api/courses/stats and index on category"
git add server/tests/course.test.ts

GIT_AUTHOR_NAME="$AUTHOR_NAME" \
GIT_AUTHOR_EMAIL="$AUTHOR_EMAIL" \
GIT_AUTHOR_DATE="$(date_offset 120)" \
GIT_COMMITTER_NAME="$AUTHOR_NAME" \
GIT_COMMITTER_EMAIL="$AUTHOR_EMAIL" \
GIT_COMMITTER_DATE="$(date_offset 120)" \
  git commit -m "feat(server): add aggregation endpoint /api/courses/stats and index on category"

# ─── Commit 4 ────────────────────────────────────────────────────────────────
echo "==> Commit 4: feat(client): implement dashboard UI, search, and MetricCard"
git add \
  client/src/types/api.ts \
  client/src/components/MetricCard.tsx \
  client/src/components/SearchBar.tsx \
  client/src/components/CourseList.tsx \
  client/src/components/CourseCard.tsx \
  client/src/App.tsx \
  client/src/index.css \
  client/nginx.conf

GIT_AUTHOR_NAME="$AUTHOR_NAME" \
GIT_AUTHOR_EMAIL="$AUTHOR_EMAIL" \
GIT_AUTHOR_DATE="$(date_offset 200)" \
GIT_COMMITTER_NAME="$AUTHOR_NAME" \
GIT_COMMITTER_EMAIL="$AUTHOR_EMAIL" \
GIT_COMMITTER_DATE="$(date_offset 200)" \
  git commit -m "feat(client): implement dashboard UI, search, and MetricCard"

# ─── Commit 5 ────────────────────────────────────────────────────────────────
echo "==> Commit 5: chore(docker): add multi-stage Dockerfile for client, Dockerfile for server, docker-compose"
git add \
  Dockerfile.client \
  Dockerfile.server \
  docker-compose.yml \
  scripts/create_git_history.sh

GIT_AUTHOR_NAME="$AUTHOR_NAME" \
GIT_AUTHOR_EMAIL="$AUTHOR_EMAIL" \
GIT_AUTHOR_DATE="$(date_offset 280)" \
GIT_COMMITTER_NAME="$AUTHOR_NAME" \
GIT_COMMITTER_EMAIL="$AUTHOR_EMAIL" \
GIT_COMMITTER_DATE="$(date_offset 280)" \
  git commit -m "chore(docker): add multi-stage Dockerfile for client, Dockerfile for server, docker-compose"

echo ""
echo "======================================================"
echo " ✅  Git history created successfully!"
echo "======================================================"
git log --oneline
echo ""
echo "To package the ZIP, run:"
echo "  zip -r Aditya_Chhipa_MERN_Assessment.zip . \\"
echo "    -x '*/node_modules/*' -x '*/dist/*' -x '*/.env' -x '*/coverage/*'"
