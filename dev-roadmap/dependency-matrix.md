# VedaOps Dependency Matrix

## Purpose

This file tracks the local development dependencies, runtime prerequisites, and toolchain expectations for building and running VedaOps.

It exists so dependency facts are recorded in one place instead of being rediscovered mid-build.

This file should be updated as the implementation stack becomes more concrete.

---

## Project Context

- **Project / app:** VedaOps
- **Authority / source docs:** `C:\dev\v-ecosystem-docs`
- **Implementation / code repo:** `C:\dev\vedaops`

VedaOps implements the V Ecosystem model:
- Project V
- VEDA
- V Forge

---

## Dependency Status Legend

- **Required** — needed for current or near-term development
- **Planned** — expected later, not yet needed immediately
- **Verified** — confirmed installed / available
- **Missing** — not installed / not available yet
- **Deferred** — intentionally not locked yet

---

## Machine Baseline (Verified)

| Item | Value |
|---|---|
| OS | Windows 11 Pro |
| OS Build | 10.0.26200 |
| Architecture | 64-bit |
| CPU | Intel Core Ultra 7 255H |
| RAM | 31.5 GB |
| PowerShell | 7.6.0 |

### Summary
The machine is strong enough for local VedaOps development, local Postgres, and future desktop runtime work.

---

## Core Development Tooling

| Dependency | Purpose | Status | Notes |
|---|---|---|---|
| Git | source control | Verified | `git version 2.52.0.windows.1` |
| Node.js | application/runtime tooling | Verified | `v20.20.0` |
| npm | Node package manager/runtime baseline | Verified | `11.11.0` |
| pnpm | workspace/package manager for VedaOps | Verified | installed during Phase 1; use this as the repo package manager |
| Python | scripts/tools if used | Verified | `Python 3.14.2` |
| Postgres server | canonical local system DBs | Verified | PostgreSQL 17 installed and running |
| Postgres client tools | DB inspection/admin/scripts | Verified | `psql.exe` and related tools available |
| SQLite CLI | local desktop app DB/tooling support | Verified | installed during Phase 1 |
| TypeScript compiler (`tsc`) | TypeScript compile/check | Missing as global CLI | expected to be installed through repo dependencies rather than globally |
| Yarn | alternate package manager | Missing | not needed; do not standardize on Yarn |

---

## Local Database Runtime

### Canonical local Postgres databases
These are the established local core system databases for VedaOps:

- `project_v`
- `veda`
- `v_forge`

### Verified Postgres runtime facts
| Item | Value |
|---|---|
| Installed version | PostgreSQL 17.9-1 |
| Windows service | `postgresql-x64-17` |
| Service status | Running |
| Port | `5432` |
| System DB retained | `postgres` |

### Local auth posture
The local Postgres environment was tightened during Phase 1:
- password-based auth is now active for local connections
- `postgres` local dev password is set
- trust-based local auth is no longer the baseline
- credentials must be provided through local environment configuration, not assumed implicitly

### Rules
- these are the canonical local core system stores
- stale unrelated local DBs should be removed during environment reset where appropriate
- SQLite is later for desktop/local-app concerns only
- SQLite must not replace the core system DB posture
- do not introduce `_local`, `_dev`, or other drift names for canonical system DBs

---

## Desktop / Local App Runtime Dependencies

| Dependency | Purpose | Status | Notes |
|---|---|---|---|
| Desktop runtime framework | launch/run local VedaOps app | Deferred | exact choice not locked yet |
| Desktop build tooling | local builds / packaging | Deferred | depends on chosen desktop stack |
| SQLite support | local app state/cache/session store | Verified | tooling available; remains desktop/local concern only |
| Rust toolchain bootstrap | support Tauri path if chosen | Verified | `rustup` installed during Phase 1 |
| Cargo / rustc in active shell | Rust command availability | Pending shell refresh | install completed; terminal restart may be required for PATH refresh |
| OS-specific runtime prerequisites | local desktop execution | Verified enough for current planning | no blocking machine constraint identified |

### Note
The machine is prepared for either Electron-style or Tauri-style desktop work, but the runtime choice is not yet locked.

---

## Development Environment Requirements

| Area | Requirement | Status | Notes |
|---|---|---|---|
| Local repo workspace | clean code repo under `C:\dev\vedaops` | Verified | repo structure/control layer established |
| Source docs access | readable `C:\dev\v-ecosystem-docs` | Required | mandatory for authority-backed coding |
| Environment variables | standardized local naming | In Progress | `.env.example` to define baseline shape |
| Run scripts | standard local start/test commands | Planned | define during repo bootstrap |
| Migration tooling | schema/bootstrap execution | Planned | define once stack is fixed |
| Package manager standard | one boring repo-wide choice | Verified | use `pnpm` |

---

## Hammer / Verification Tooling

| Dependency | Purpose | Status | Notes |
|---|---|---|---|
| Hammer framework / scripts | structural verification gates | Planned | must grow with implemented system surface |
| DB stress / integrity probes | invalid transitions / rollback / constraints | Planned | part of hammer posture |
| API/endpoint verification tooling | seam and contract enforcement | Planned | phase-dependent |

### Rule
Hammer is a gate, not a cosmetic test layer.
A phase is not done because code runs. A phase is done when the relevant hammer gate passes.

---

## Phase 1 Verification Outcome

The following were completed and verified in Phase 1:

1. Git installed and usable
2. Node.js installed and usable
3. `pnpm` installed and selected as the standard package manager
4. Postgres installed and service state verified
5. Postgres client tools available
6. SQLite tooling installed
7. desktop runtime prerequisites checked to a useful baseline
8. local DB inventory completed
9. canonical local DB posture established
10. stale old local DBs removed
11. local password-backed Postgres auth established

---

## Immediate Follow-On Rules

- use `pnpm` for repo bootstrap unless an explicit later decision changes it
- do not commit real local secrets
- keep real Postgres credentials in local env files only
- commit examples/templates only
- do not let repo scripts assume trust auth or blank Postgres passwords

---

## Notes

- Do not add random dependencies just because an LLM suggests them
- Any major dependency should align to the active phase and documented stack direction
- Desktop/runtime choices should not silently change the core DB or architecture model
- Update this file as facts are verified, not with guesses disguised as certainty
