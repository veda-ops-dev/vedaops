# Scripts and Commands

## Purpose

This document lists the scripts available in the VedaOps repo and what they do.

Scripts are defined in the root `package.json` and run via `pnpm run <script>`.

This document is kept honest: scripts that are stubs or placeholders are labelled as such.

---

## Root Scripts

Run from `C:\dev\vedaops`.

| Command | Description | Status |
|---|---|---|
| `pnpm run install:all` | Install all workspace dependencies | Active |
| `pnpm run typecheck` | Run TypeScript checks across all packages | Active (delegates to each workspace package) |
| `pnpm run lint` | Run linting across all packages | Stub — no packages define this yet |
| `pnpm run test` | Run tests across all packages | Stub — no packages define this yet |
| `pnpm run migrate` | Run all migrations for all system DBs | Active |
| `pnpm run migrate:project-v` | Run migrations for the project_v database only | Active |
| `pnpm run migrate:v-forge` | Run migrations for the v_forge database only | Active |
| `pnpm run hammer:validate-activity-record` | Phase 3 hammer: activity record validator | Active |
| `pnpm run hammer:handoff-contract` | Phase 4 hammer: handoff DB contract and constraints | Active |
| `pnpm run hammer:task-contract` | Phase 4 hammer: task DB contract and constraints | Active |
| `pnpm run hammer:execution-return-contract` | Phase 4 hammer: execution_return DB contract and constraints | Active |
| `pnpm run hammer:mvp-slice-seam` | Phase 4 hammer: full spine integration, atomicity, seam posture | Active |
| `pnpm run hammer:phase4` | Phase 4 hammer: run all four Phase 4 hammer scripts in sequence | Active |

### Stub note

A "stub" means the root script is wired but the individual workspace packages don't define the script yet.

---

## Direct commands (from repo root)

These work after `pnpm install`:

```sh
# Run all migrations
pnpm run migrate

# Run migrations for one system only
pnpm run migrate:project-v
pnpm run migrate:v-forge

# Phase 3 hammer test
pnpm run hammer:validate-activity-record

# Phase 4 hammer tests (individual)
pnpm run hammer:handoff-contract
pnpm run hammer:task-contract
pnpm run hammer:execution-return-contract
pnpm run hammer:mvp-slice-seam

# Phase 4 hammer gate (all four in sequence)
pnpm run hammer:phase4
```

### Environment prerequisite for Phase 4 hammer tests

The Phase 4 hammer tests connect to real Postgres databases. Before running them:

1. Ensure `.env.local` exists at the repo root with the `POSTGRES_*` variables
   (copy from `.env.example` and fill in real values).
2. Run `pnpm run migrate` to ensure all migrations have been applied.
3. Run the Phase 3 hammer first to verify the shared foundation is sound:
   `pnpm run hammer:validate-activity-record`

---

## Root-level dependency posture

`tsx` and `typescript` are declared as root `devDependencies` so that scripts running
from the repo root (migrations, hammer tests) can invoke `tsx` without a global install.

`dotenv` is declared as a root `devDependency` so that Phase 4 hammer tests can load
`.env.local` via `import "dotenv/config"` when invoked with `tsx` from the repo root.

`pg` is declared as a root `dependency` so that `infra/migrations/run-migrations.ts`
can resolve it when run directly from the repo root via `tsx`. The migration runner
lives outside the workspace package graph (`infra/` is not a workspace package), so `pg`
must be available at the root level. It is also declared in `packages/shared-runtime`
for workspace package consumers — both declarations are intentional.

---

## Package Manager

The repo uses `pnpm` as the package manager. Do not use `npm` or `yarn`.

Common pnpm commands:

| Command | Description |
|---|---|
| `pnpm install` | Install all workspace and root dependencies |
| `pnpm -r run <script>` | Run a script recursively across all workspace packages |
| `pnpm --filter <package> run <script>` | Run a script in a specific package |
| `pnpm add -D <pkg> --filter <package>` | Add a dev dependency to a specific package |
| `pnpm add -D <pkg> -w` | Add a dev dependency to the workspace root |

---

## Scripts Not Yet Defined

| Script | Planned phase | Purpose |
|---|---|---|
| `db:reset` | Phase 3 / Phase 10 | Reset local databases to a clean baseline |
| `dev` | Phase 7 | Start local development runtime |
| `desktop:build` | Phase 7 | Build desktop app |
| `desktop:start` | Phase 7 | Launch desktop app locally |
