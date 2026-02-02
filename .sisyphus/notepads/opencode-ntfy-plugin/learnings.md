# Learnings - OpenCode ntfy Plugin

## [2026-02-02T17:15:23Z] Session Start
Session: ses_3e0d1a095ffeXiiP3SOLUBKvUI
Plan: opencode-ntfy-plugin

---

## [2026-02-02] Task 1: Database Schema
- Drizzle schema syntax used: standard `sqliteTable` with `text` and `integer` columns.
- Column type choices:
    - `id` and `sessionId` are `text` to accommodate ntfy/OpenCode IDs.
    - Timestamps (`createdAt`, `lastActivityAt`, `respondedAt`) use `integer` for SQLite compatibility.
    - `topic` in `sessions` table marked as `unique` and `notNull`.
    - `response` and `respondedAt` in `notifications` table are nullable as per spec.
- Note: `bun run` verification failed due to missing `drizzle-orm` in the current environment, but syntax was verified using `bun build .opencode/plugins/ntfy/db/schema.ts --external drizzle-orm`.
