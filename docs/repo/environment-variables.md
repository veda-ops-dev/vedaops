# Environment Variables

## Purpose

This document describes the environment variables used in VedaOps local development.

The canonical reference is `.env.example` in the repo root.
Copy that file to a local-only env file (e.g. `.env.local`) and fill in real values.

Do not commit real credentials to the repo.

---

## Convention

Variable names follow this pattern:

- `POSTGRES_*` — Postgres connection settings
- `POSTGRES_DB_*` — canonical per-system database names

Names are uppercase, underscore-separated.
Do not invent new env vars outside of the active phase scope.

---

## Current Variables

### Postgres connection baseline

| Variable | Description | Example value |
|---|---|---|
| `POSTGRES_HOST` | Postgres server hostname | `localhost` |
| `POSTGRES_PORT` | Postgres server port | `5432` |
| `POSTGRES_USER` | Postgres username | `postgres` |
| `POSTGRES_PASSWORD` | Postgres password — **never commit a real value** | `replace-with-your-local-password` |

### Canonical VedaOps databases

| Variable | Description | Value |
|---|---|---|
| `POSTGRES_DB_PROJECT_V` | Project V database name | `project_v` |
| `POSTGRES_DB_VEDA` | VEDA database name | `veda` |
| `POSTGRES_DB_V_FORGE` | V Forge database name | `v_forge` |

These database names are fixed.
Do not rename them to `_dev`, `_local`, or similar drift names.

---

## Adding New Variables

New environment variables should only be added when an active phase actually requires them.

When adding a variable:
1. Add it to `.env.example` with a placeholder value and a comment explaining its purpose.
2. Update this document.
3. Do not add variables speculatively.

---

## Local Env File

The recommended local env file name is `.env.local`.
It is gitignored by default (see `.gitignore`).

Any file matching `.env.*` (except `.env.example`) is gitignored.
