# Issues - OpenCode ntfy Plugin

## [2026-02-02T17:15:23Z] Session Start
Session: ses_3e0d1a095ffeXiiP3SOLUBKvUI
Plan: opencode-ntfy-plugin

---

## [2026-02-02] Missing Dependencies
- `drizzle-orm` is not installed in the project, causing `bun run` to fail for the schema file.
- Syntax verification was performed via `bun build` with the `--external` flag.
