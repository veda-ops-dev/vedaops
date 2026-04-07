-- migrations/v-forge/001-create-task.sql
--
-- Creates the task table in the v_forge database.
--
-- Authority: v-forge/v-forge-schema-authority.md — Task Entity Schema Contract.
--
-- Field mapping:
--   Every column maps directly to a field in the authority doc schema table.
--   No columns are added beyond what the authority doc defines.
--
-- Lifecycle states:
--   created, assigned, in_progress, completed, failed, cancelled
--   Source: v-forge-schema-authority.md — Task lifecycle states.
--
-- Key cross-system reference rules (from authority doc):
--   originating_handoff_ref: thin reference to Project V handoff_id only.
--     V Forge must not store handoff content — only the identifier + provenance.
--   execution_scope_id: carried unchanged from the originating confirmed handoff.
--     Assigned by Project V. V Forge must not modify this value.

CREATE TABLE IF NOT EXISTS task (
  -- Identity
  task_id                  TEXT        NOT NULL,

  -- Scope (from confirmed handoff)
  project_id               TEXT        NOT NULL,

  -- Thin reference to the originating Project V handoff_id.
  -- Source: v-forge-schema-authority.md — originating_handoff_ref field.
  originating_handoff_ref  TEXT        NOT NULL,

  -- The execution_scope_id from the originating confirmed handoff.
  -- Assigned by Project V. V Forge carries it unchanged.
  -- Source: v-forge-schema-authority.md — execution_scope_id field.
  execution_scope_id       TEXT        NOT NULL,

  -- Task description
  task_objective           TEXT        NOT NULL,

  -- Lifecycle
  lifecycle_state          TEXT        NOT NULL DEFAULT 'created',

  -- Actor assignment. Null if not yet assigned.
  -- Uses actor_id value class per governance/actor-identity-schema-spec.md.
  assigned_to              TEXT        NULL,

  -- Timestamps (all UTC)
  created_at               TIMESTAMPTZ NOT NULL,
  started_at               TIMESTAMPTZ NULL,      -- null until in_progress
  completed_at             TIMESTAMPTZ NULL,       -- null until terminal state
  updated_at               TIMESTAMPTZ NOT NULL,

  -- Outcome summary. Null until terminal state.
  outcome_summary          JSONB       NULL,

  -- Constraints
  CONSTRAINT task_pkey PRIMARY KEY (task_id),

  CONSTRAINT task_lifecycle_state_check CHECK (
    lifecycle_state IN (
      'created', 'assigned', 'in_progress',
      'completed', 'failed', 'cancelled'
    )
  )
);

-- Index: project-scoped task lookups
CREATE INDEX IF NOT EXISTS idx_task_project_id
  ON task (project_id);

-- Index: execution scope lookups (ties tasks back to their handoff scope)
CREATE INDEX IF NOT EXISTS idx_task_execution_scope_id
  ON task (execution_scope_id);

-- Index: handoff reference lookups
CREATE INDEX IF NOT EXISTS idx_task_originating_handoff_ref
  ON task (originating_handoff_ref);

-- Index: lifecycle state queries
CREATE INDEX IF NOT EXISTS idx_task_lifecycle_state
  ON task (lifecycle_state);
