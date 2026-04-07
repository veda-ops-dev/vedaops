# Local Development

## Purpose

This document explains how to set up and run VedaOps locally for development.

It is an implementation-facing guide for this code repo.
It does not replace the architectural authority docs in `C:\dev\v-ecosystem-docs`.

---

## Prerequisites

Verify these are installed before starting:

| Dependency | Required version | Notes |
|---|---|---|
| Node.js | >= 20 | Verified at v20.20.0 during Phase 1 |
| pnpm | >= 9 | Install via `npm install -g pnpm` if missing |
| PostgreSQL | 17 | Must be running as a local service |
| Git | Any recent | Verified at 2.52.0 during Phase 1 |

Optional (for desktop work when that phase is active):
- Rust toolchain (`rustup`) — installed during Phase 1; required if Tauri is chosen

---

## Clone and Install

```sh
git clone <repo-url> C:\dev\vedaops
cd C:\dev\vedaops
pnpm install
```

`pnpm install` installs dependencies for all workspace packages at once.

---

## Environment Setup

1. Copy `.env.example` to a local env file:

```sh
cp .env.example .env.local
```

2. Fill in your local Postgres password in `.env.local`:

```
POSTGRES_PASSWORD=your-local-password
```

Do not commit `.env.local`. It is gitignored.

See `docs/repo/environment-variables.md` for a full variable reference.

---

## Local Database Setup

VedaOps uses three canonical local Postgres databases:

| Database | Purpose |
|---|---|
| `project_v` | Project V — planning truth |
| `veda` | VEDA — evidence / signal / observability truth |
| `v_forge` | V Forge — execution truth |

These databases must already exist locally. They were established in Phase 1.

To verify:

```sh
psql -U postgres -c "\l"
```

You should see `project_v`, `veda`, and `v_forge` in the list.

Migrations will be run via scripts defined in a later phase. See `docs/repo/scripts-and-commands.md` for current script availability.

---

## Running the Repo

Service startup scripts are defined in a later phase when implementation surfaces become active.

For now, verify the workspace is wired correctly:

```sh
pnpm typecheck
```

This runs TypeScript checks across all workspace packages that define a `typecheck` script.

---

## SQLite Note

SQLite is used for local desktop/app concerns only.
It is not the canonical system persistence layer.
The three Postgres databases listed above are the real system stores.

---

## Postgres Auth Note

Local Postgres uses password-based auth (established in Phase 1).
Trust-based auth is not the local baseline.
Credentials must come from your local env file.
Do not hardcode passwords anywhere in the repo.
