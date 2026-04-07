# packages/shared-runtime

True shared runtime helpers only.

Allowed contents:
- config loading utilities
- time/date helpers
- database connection primitives
- logging primitives

Not allowed:
- planning logic
- evidence logic
- execution logic
- cross-system orchestration
- workflow abstractions that blur ownership

This package must never become a mixed-responsibility dumping ground.
If something does not have a genuine shared justification, it belongs in its owning service instead.

Implementation begins in Phase 3.
