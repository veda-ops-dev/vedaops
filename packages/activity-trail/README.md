# packages/activity-trail

Activity trail writing, validation, and shared support.

Activity trail obligations are not optional. This package provides the shared
infrastructure for emitting canonical activity trail records across all systems.

Allowed contents:
- activity record writers
- activity record validators
- shared activity trail types and enumerations
- test fixtures for activity trail verification

This package must remain append-only in its design.
Activity records are never rewritten.

Implementation begins in Phase 3.
