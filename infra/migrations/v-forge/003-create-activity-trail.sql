-- migrations/v-forge/003-create-activity-trail.sql
--
-- Creates the activity_trail table in the v_forge database.
--
-- Each system DB has its own activity_trail table.
-- V Forge writes its own activity records here.
--
-- Authority: ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract.
--            ecosystem/activity-trail-model.md — Required Fields section.
--
-- The schema and all constraints are structurally identical to
-- project-v/002-create-activity-trail.sql. See that file for full field-level
-- comments and constraint rationale. Comments are abbreviated here.
--
-- Append-only intent:
--   Activity trail records are intended to be append-only and immutable once written.
--   Source: ecosystem-schema-spine.md — "Records are immutable once written."
--   However: immutability is enforced by write posture and application discipline
--   (write-activity-record.ts is insert-only; no update path exists in the repository).
--   This migration does NOT add trigger-based enforcement of immutability.
--   If trigger-based enforcement becomes necessary it should be added in a later
--   hardening pass with explicit justification.
--
-- Retention rules (operational intent — not enforced by this schema):
--   state_change class: indefinite (no deletion)
--   approval class: indefinite (no deletion)
--   cross_system_access class: 90 days detailed, then compaction allowed
--   budget class: 12 months
--   lifecycle class: 30 days detailed, then compaction allowed
-- Source: ecosystem-schema-spine.md — Retention and Compaction Constraints.

CREATE TABLE IF NOT EXISTS activity_trail (
  activity_id              TEXT        NOT NULL,
  timestamp                TIMESTAMPTZ NOT NULL,
  ecosystem_session_id     TEXT        NULL,
  actor_type               TEXT        NOT NULL,
  actor_id                 TEXT        NOT NULL,
  actor_system             TEXT        NOT NULL,
  action                   TEXT        NOT NULL,
  action_class             TEXT        NOT NULL,
  entity_type              TEXT        NOT NULL,
  entity_id                TEXT        NOT NULL,
  target_system            TEXT        NOT NULL,
  project_id               TEXT        NULL,
  company_id               TEXT        NULL,
  details                  JSONB       NULL,
  result_summary           JSONB       NULL,
  token_cost               NUMERIC     NULL,
  api_cost_cents           INTEGER     NULL,

  CONSTRAINT activity_trail_pkey PRIMARY KEY (activity_id),

  CONSTRAINT activity_trail_activity_id_nonempty CHECK (activity_id <> ''),
  CONSTRAINT activity_trail_actor_id_nonempty    CHECK (actor_id    <> ''),
  CONSTRAINT activity_trail_entity_id_nonempty   CHECK (entity_id   <> ''),

  -- Enum: actor_type. Source: ecosystem-schema-spine.md — actor_type enumeration.
  CONSTRAINT activity_trail_actor_type_check CHECK (
    actor_type IN ('agent', 'operator', 'system')
  ),

  -- Enum: actor_system. Source: ecosystem-schema-spine.md — actor_system enumeration.
  CONSTRAINT activity_trail_actor_system_check CHECK (
    actor_system IN ('project_v', 'veda', 'v_forge', 'ecosystem', 'extension')
  ),

  -- Enum: action_class. Source: ecosystem-schema-spine.md — action_class enumeration.
  CONSTRAINT activity_trail_action_class_check CHECK (
    action_class IN ('state_change', 'cross_system_access', 'approval', 'budget', 'lifecycle')
  ),

  -- Enum: target_system. Source: ecosystem-schema-spine.md — target_system field.
  CONSTRAINT activity_trail_target_system_check CHECK (
    target_system IN ('project_v', 'veda', 'v_forge')
  ),

  -- Reserved field must remain null.
  -- Source: ecosystem-schema-spine.md — company_id: "Must not be populated with application data."
  CONSTRAINT activity_trail_company_id_null CHECK (company_id IS NULL),

  -- action_class must be consistent with action.
  --
  -- Source: ecosystem-schema-spine.md — Schema contract constraint 1.
  -- See project-v/002-create-activity-trail.sql for full rationale and authority mapping.
  --
  -- Enforcement posture: prefix-based family grouping only. Full vocabulary
  -- enumeration is not checked here — that is the application layer's responsibility.
  CONSTRAINT activity_trail_action_class_consistent CHECK (
    CASE
      WHEN action LIKE 'approval.%'
        THEN action_class = 'approval'
      WHEN action LIKE 'budget.%'
        THEN action_class = 'budget'
      WHEN action LIKE 'agent.%' OR action LIKE 'system.%'
        THEN action_class = 'lifecycle'
      WHEN action LIKE 'signal.delivery%'
        OR action LIKE 'signal.query%'
        OR action = 'evidence.query'
        OR action = 'evidence.request'
        OR action = 'execution.query'
        OR action LIKE 'execution.return%'
        THEN action_class = 'cross_system_access'
      WHEN action LIKE 'project.%'
        OR action LIKE 'task.%'
        OR action LIKE 'handoff.%'
        OR action LIKE 'content.%'
        OR action LIKE 'evidence.%'
        OR action LIKE 'intake.%'
        OR action LIKE 'observation.%'
        OR action LIKE 'observatory.%'
        OR action LIKE 'execution.clarification%'
        OR action LIKE 'execution.scope_update%'
        THEN action_class = 'state_change'
      ELSE TRUE
    END
  ),

  -- target_system must be consistent with entity_type's owning system.
  --
  -- Source: ecosystem-schema-spine.md — Schema contract constraint 2.
  -- See project-v/002-create-activity-trail.sql for full rationale and ownership mapping.
  CONSTRAINT activity_trail_target_system_consistent CHECK (
    CASE
      WHEN entity_type IN (
        'project', 'handoff', 'launch_authorization', 'scope_update',
        'execution_clarification', 'evidence_request', 'intake_outcome',
        'observation_record'
      )
        THEN target_system = 'project_v'
      WHEN entity_type IN (
        'evidence', 'signal_package', 'observatory_scope_change'
      )
        THEN target_system = 'veda'
      WHEN entity_type IN (
        'task', 'execution_return', 'evidence_query'
      )
        THEN target_system = 'v_forge'
      WHEN entity_type = 'agent'
        THEN TRUE
      ELSE TRUE
    END
  )
);

CREATE INDEX IF NOT EXISTS idx_activity_trail_project_id
  ON activity_trail (project_id)
  WHERE project_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_activity_trail_actor
  ON activity_trail (actor_system, actor_type, actor_id);

CREATE INDEX IF NOT EXISTS idx_activity_trail_entity
  ON activity_trail (entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_activity_trail_timestamp
  ON activity_trail (timestamp);

CREATE INDEX IF NOT EXISTS idx_activity_trail_action_class
  ON activity_trail (action_class);
