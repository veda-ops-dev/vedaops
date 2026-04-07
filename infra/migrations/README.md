# infra/migrations

Database migration files for the canonical VedaOps system databases:
- `project_v`
- `veda`
- `v_forge`

Migration tooling and exact directory structure will be finalized in Phase 3
once tooling and runtime choices are confirmed.

Rules:
- migrations are append-only
- do not delete or rewrite applied migration files
- each system's migrations stay in their own subdirectory
- migration naming must be deterministic and ordered
