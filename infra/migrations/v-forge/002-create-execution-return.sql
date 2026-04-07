-- migrations/v-forge/002-create-execution-return.sql
--
-- Creates the execution_return table in the v_forge database.
--
-- Authority: v-forge/v-forge-schema-authority.md — Execution Return Entity Schema Contract.
--
-- Field mapping:
--   Every column maps directly to a field in the authority doc schema table.
--   No columns are added beyond what the authority doc defines.
--
-- Delivery states:
--   pending, delivered, confirmed, failed, voided
--   Source: v-forge-schema-authority.md — Execution return delivery states.
--
-- Key constraints from authority doc:
--   finding_boundary_marker must be TRUE on every record.
--     This makes the finding-report boundary contract-explicit at the record level.
--   trigger_reason must be one of the five valid trigger categories.
--   execution_posture_at_return must be one of four valid values.

CREATE TABLE IF NOT EXISTS execution_return (
  -- Identity
  execution_return_id      TEXT        NOT NULL,
  project_id               TEXT        NOT NULL,

  -- Thin reference to the originating Project V handoff_id.
  -- Ties this return to its governing approved scope.
  originating_handoff_ref  TEXT        NOT NULL,

  -- Trigger classification
  -- Must be one of the five valid categories from the interface doc.
  trigger_reason           TEXT        NOT NULL,

  -- Execution posture at return time.
  execution_posture_at_return TEXT     NOT NULL,

  -- Findings fields (all execution-side reporting — not planning instructions)
  bounded_findings_summary          TEXT NOT NULL,
  scope_completion_summary          TEXT NOT NULL,
  execution_constraints_or_blockers TEXT NOT NULL,
  finding_basis_summary             TEXT NOT NULL,
  planning_concern_implicated       TEXT NOT NULL,

  -- Thin references to VEDA evidence consulted. May be empty array [].
  -- Each entry carries: entity_type, entity_id, source_system, evidence_id,
  --   gathered_at, freshness_status, trust_classification.
  finding_provenance_refs  JSONB       NOT NULL DEFAULT '[]',

  -- Contract-explicit boundary marker. Must be TRUE on every record.
  -- Source: v-forge-schema-authority.md — finding_boundary_marker field.
  finding_boundary_marker  BOOLEAN     NOT NULL DEFAULT TRUE,

  -- When the triggering condition was observed. UTC.
  observation_timestamp    TIMESTAMPTZ NOT NULL,

  -- Delivery lifecycle
  delivery_state           TEXT        NOT NULL DEFAULT 'pending',

  -- Timestamps (all UTC)
  delivered_at             TIMESTAMPTZ NULL,   -- null until delivery begins
  confirmed_at             TIMESTAMPTZ NULL,   -- null until Project V confirms

  -- Revision tracking
  package_version_posture  TEXT        NOT NULL DEFAULT 'original',
  prior_execution_return_ref TEXT      NULL,   -- required when revision

  -- Record timestamps
  created_at               TIMESTAMPTZ NOT NULL,
  updated_at               TIMESTAMPTZ NOT NULL,

  -- Constraints
  CONSTRAINT execution_return_pkey PRIMARY KEY (execution_return_id),

  CONSTRAINT execution_return_trigger_reason_check CHECK (
    trigger_reason IN (
      'execution_blocked',
      'execution_failed',
      'execution_incomplete',
      'changed_conditions_invalidated_assumptions',
      'findings_require_planning_reconsideration'
    )
  ),

  CONSTRAINT execution_return_posture_check CHECK (
    execution_posture_at_return IN (
      'halted', 'paused', 'completed_bounded', 'continuing_degraded'
    )
  ),

  CONSTRAINT execution_return_delivery_state_check CHECK (
    delivery_state IN (
      'pending', 'delivered', 'confirmed', 'failed', 'voided'
    )
  ),

  CONSTRAINT execution_return_version_posture_check CHECK (
    package_version_posture IN ('original', 'revision')
  ),

  -- A revision must reference its prior package
  CONSTRAINT execution_return_revision_requires_prior CHECK (
    package_version_posture = 'original' OR prior_execution_return_ref IS NOT NULL
  ),

  -- finding_boundary_marker must always be TRUE
  -- This is a contract-explicit schema constraint.
  CONSTRAINT execution_return_boundary_marker_check CHECK (
    finding_boundary_marker = TRUE
  )
);

-- Index: project-scoped queries
CREATE INDEX IF NOT EXISTS idx_execution_return_project_id
  ON execution_return (project_id);

-- Index: handoff reference lookups
CREATE INDEX IF NOT EXISTS idx_execution_return_handoff_ref
  ON execution_return (originating_handoff_ref);

-- Index: delivery state queries
CREATE INDEX IF NOT EXISTS idx_execution_return_delivery_state
  ON execution_return (delivery_state);
