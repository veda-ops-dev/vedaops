# VedaOps

VedaOps is the implementation repo for the VedaOps application.

## Read this first

Use these files as the primary repo orientation set:

- `PROJECT-OVERVIEW.md`
- `ARCHITECTURE-SOURCE-OF-TRUTH.md`
- `dev-roadmap/00a-llm-session-bootstrap.md`
- `dev-roadmap/00b-authority-and-guardrails.md`
- `dev-roadmap/00c-current-status.md`
- `docs/repo/repo-structure.md`

## Architecture authority

The architectural source of truth does **not** live in this repo.
It lives in:

`C:\dev\v-ecosystem-docs`

This repo implements that authority.
It must not silently redefine architecture in code.

## Project identity

VedaOps is the product/application.

The internal architecture model inside VedaOps is the **V Ecosystem**:

- **Project V** = planning truth
- **VEDA** = evidence / signal / observability truth
- **V Forge** = execution truth

Do not confuse the product name with the internal architecture model.

## Repo document roles

- `README.md` = repo front door and orientation
- `PROJECT-OVERVIEW.md` = concise product/system overview
- `ARCHITECTURE-SOURCE-OF-TRUTH.md` = authority boundary and hierarchy reminder
- `dev-roadmap/` = implementation control and execution guidance
- `docs/` = implementation-facing local documentation

None of these replace the architecture authority in `C:\dev\v-ecosystem-docs`.

## Current implementation posture

This repo is being developed under a phased implementation roadmap located in:

`C:\dev\vedaops\dev-roadmap`

Those roadmap documents govern implementation execution in this repo.
They do **not** replace the authority docs in `C:\dev\v-ecosystem-docs`.

## Current repo shape

Top-level repo areas are intentionally structured to preserve bounded ownership and clean LLM/human navigation:

- `apps/`
- `services/`
- `packages/`
- `scripts/`
- `infra/`
- `tests/`
- `docs/`
- `dev-roadmap/`

## Immediate implementation path

The current implementation sequence is:

1. Phase 1 — environment and machine reset
2. Phase 2 — repo bootstrap and dev standards
3. Phase 3 — shared contracts and data layer
4. Phase 4 — MVP slice: handoff → task → execution_return

## Guardrail summary

- do not invent schema because it is convenient
- do not invent endpoints because it is convenient
- do not blur system ownership boundaries
- do not duplicate canonical truth across systems
- do not bypass documented seams or lifecycle rules
- do not treat SQLite as the core system persistence layer
- do not skip activity-trail obligations
- hammer tests are gates, not optional tests
