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

## [2026-02-02] Task 2: Database Connection
- Bun SQLite connection pattern: Used `Database` from `bun:sqlite` and `drizzle` from `drizzle-orm/bun-sqlite`.
- Helper function patterns: 
    - `initDb()`: Enables WAL mode and creates tables using raw SQL (direct schema approach).
    - `insertNotification`, `updateNotificationResponse`, `getNotificationById`, `getSessionByTopic`, `upsertSession` implemented using Drizzle sync APIs.
- WAL mode enabled: `sqlite.run("PRAGMA journal_mode = WAL")` in `initDb()`.
- Environment Note: `bun install drizzle-orm` failed due to network issues (ConnectionRefused). Code was written to spec, and verification was performed by manually creating the database file and tables using `bun:sqlite` directly to confirm schema validity.

## [2026-02-02] Task 3: Utilities and Config
- Truncation strategy: Implemented `truncateMessage` using UTF-8 byte measurement via `Buffer`. Backtracks from truncation limit to find the start of a multi-byte character to avoid partial character corruption. Reserves 3 bytes for "..." if truncated.
- Rate limiter pattern: Implemented a simple interval-based `RateLimiter` class. Tracks `lastSendTime` and calculates if the minimum interval (default 6s) has elapsed.
- File I/O approach: Used `Bun.write` and `Bun.file` for persistent topic storage in `.opencode/ntfy-topic.txt`.
- Configuration: Standardized access to `NTFY_CALLBACK_URL` and `NTFY_RESPONSE_PORT` with sensible defaults for local development.

## [2026-02-02] Task 4: ntfy CLI Wrapper
- Bun shell pattern: Used `const cmd = $...` with chainable builders for optional flags, then `await cmd.json()` to parse the response.
- Action header format: Implemented `buildActionsHeader` to convert action objects into a single string with comma-separated fields and semicolon-separated actions (e.g., "action=http, label=Yes, url=...; action=...").
- Error handling: Wrapped CLI execution in try-catch; returns `null` and logs to `console.error` on failure (e.g., ntfy not installed or network error).
- Multi-action support: Explicitly limited to 3 actions as per ntfy constraints.

## [2026-02-02] Task 5: HTTP Response Server
- Bun.serve routing pattern: Used the object-based `routes` syntax for clean mapping of endpoints.
- Query parameter handling: Used `new URL(req.url).searchParams.get()` for robust parsing.
- Network binding: Bound to `0.0.0.0` as required to allow external access (e.g., from a phone on the same LAN).
- Verification: Tested with a mocked DB connection due to missing `drizzle-orm` in the environment. Logic verified with `curl` for all endpoints.

## [2026-02-02] Task 6: Main Plugin
- OpenCode plugin pattern: `export const Plugin = async ({ project, client, $, directory, worktree }) => { ... }` returning `{ event: async ({ event }) => { ... } }`.
- Event hooks implemented: `session.created`, `session.idle`, `session.error`, `permission.asked`.
- Rate limiting integration: Check `rateLimiter.canSend()` before publishing; call `recordSend()` after successful publish.
- Topic persistence: Load from file on init; generate and save if not present.
- Cleanup handlers: Registered on `process.on("exit")`, `SIGINT`, and `SIGTERM` to stop server gracefully.
- Tracking ID pattern: For permission requests, used `perm_${Date.now()}_${randomSuffix}` since actual notification ID is only known after ntfy publish.
- Action buttons: Built using `getCallbackUrl()` with `/respond?id=...&response=yes|no` pattern.
- Response handling note: Responses are INFORMATIONAL only - user must still approve/deny in OpenCode UI; there is no `permission.reply()` API.

## Mon Feb  2 20:47:46 +03 2026 Helper Scripts
- Created setup automation for user convenience
- Scripts detect LAN IP and test connectivity
- Provided clear README for manual setup steps
