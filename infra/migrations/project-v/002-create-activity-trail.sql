-- migrations/project-v/002-create-activity-trail.sql
--
-- Creates the activity_trail table in the project_v database.
--
-- Authority: ecosystem/ecosystem-schema-spine.md — Activity Trail Record Schema Contract.
--            ecosystem/activity-trail-model.md — Required Fields section.
--
-- This table stores the activity trail records that Project V produces.
-- It is NOT the only activity trail table — each system DB has its own.
-- (v_forge has its own activity_trail table in the v_forge DB.)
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
  -- ── Identity fields ──────────────────────────────────────────────────────
  -- Globally unique. Non-reusable. Must be unique across all records.
  activity_id              TEXT        NOT NULL,

  -- ISO 8601, UTC. Must not be local system time.
  timestamp                TIMESTAMPTZ NOT NULL,

  -- Session/execution context. Null for system-initiated events.
  ecosystem_session_id     TEXT        NULL,

  -- ── Actor fields ─────────────────────────────────────────────────────────
  -- One of: agent, operator, system
  actor_type               TEXT        NOT NULL,

  -- Stable identifier per actor_id value-class contract.
  -- Source: governance/actor-identity-schema-spec.md
  actor_id                 TEXT        NOT NULL,

  -- One of: project_v, veda, v_forge, ecosystem, extension
  actor_system             TEXT        NOT NULL,

  -- ── Action fields ─────────────────────────────────────────────────────────
  -- Dot-namespaced canonical action type.
  -- Source: ecosystem-schema-spine.md — Action Vocabulary (Canonical Enumeration).
  action                   TEXT        NOT NULL,

  -- One of: state_change, cross_system_access, approval, budget, lifecycle
  action_class             TEXT        NOT NULL,

  -- ── Target fields ─────────────────────────────────────────────────────────
  -- Canonical entity_type enumeration value.
  -- Source: ecosystem-schema-spine.md — entity_type (Canonical Enumeration).
  entity_type              TEXT        NOT NULL,

  -- Owning system's identifier for the affected entity.
  entity_id                TEXT        NOT NULL,

  -- One of: project_v, veda, v_forge
  target_system            TEXT        NOT NULL,

  -- ── Scope fields ──────────────────────────────────────────────────────────
  -- Null only for ecosystem-level actions with no project scope.
  project_id               TEXT        NULL,

  -- Reserved. Must be null in all current deployments.
  company_id               TEXT        NULL,

  -- ── Detail fields ─────────────────────────────────────────────────────────
  -- Action-type-specific metadata. Must not contain secrets or credentials.
  details                  JSONB       NULL,

  -- Brief structured outcome summary.
  result_summary           JSONB       NULL,

  -- ── Cost fields ───────────────────────────────────────────────────────────
  -- Null for non-LLM actions.
  token_cost               NUMERIC     NULL,

  -- Null for non-API-cost actions.
  api_cost_cents           INTEGER     NULL,

  -- ── Constraints ───────────────────────────────────────────────────────────

  CONSTRAINT activity_trail_pkey PRIMARY KEY (activity_id),

  -- Non-empty identity fields.
  CONSTRAINT activity_trail_activity_id_nonempty CHECK (activity_id <> ''),
  CONSTRAINT activity_trail_actor_id_nonempty    CHECK (actor_id    <> ''),
  CONSTRAINT activity_trail_entity_id_nonempty   CHECK (entity_id   <> ''),

  -- Enum: actor_type
  -- Source: ecosystem-schema-spine.md — actor_type enumeration.
  CONSTRAINT activity_trail_actor_type_check CHECK (
    actor_type IN ('agent', 'operator', 'system')
  ),

  -- Enum: actor_system
  -- Source: ecosystem-schema-spine.md — actor_system enumeration.
  CONSTRAINT activity_trail_actor_system_check CHECK (
    actor_system IN ('project_v', 'veda', 'v_forge', 'ecosystem', 'extension')
  ),

  -- Enum: action_class
  -- Source: ecosystem-schema-spine.md — action_class enumeration.
  CONSTRAINT activity_trail_action_class_check CHECK (
    action_class IN ('state_change', 'cross_system_access', 'approval', 'budget', 'lifecycle')
  ),

  -- Enum: target_system
  -- Source: ecosystem-schema-spine.md — target_system field definition.
  CONSTRAINT activity_trail_target_system_check CHECK (
    target_system IN ('project_v', 'veda', 'v_forge')
  ),

  -- Reserved field must remain null.
  -- Source: ecosystem-schema-spine.md — company_id field: "Must not be populated with application data."
  CONSTRAINT activity_trail_company_id_null CHECK (company_id IS NULL),

  -- action_class must be consistent with action.
  --
  -- Source: ecosystem-schema-spine.md — Schema contract constraint 1:
  --   "The assigned action_class must match the action family the action value
  --    belongs to. Mismatches are malformed records."
  --
  -- Implementation notes:
  --   - Groups are derived from the canonical action vocabulary families.
  --   - We use LIKE prefix matching on the dot-namespaced action value.
  --   - The full canonical vocabulary is NOT enumerated here (that would be
  --     unmaintainable SQL). We enforce the action_class family grouping only.
  --     Unknown action values are allowed to pass this constraint — they are
  --     rejected by app-layer validation (CANONICAL_ACTION_TYPES check).
  --   - Each WHEN branch: if action belongs to this family, action_class must
  --     be the correct value. If action does not match any branch, no constraint
  --     is applied (the ELSE TRUE ensures unknown prefixes pass through).
  --
  -- Authority mapping:
  --   approval.*                          → approval
  --   budget.*                            → budget
  --   agent.*  / system.*                 → lifecycle
  --   signal.delivery* / signal.query     → cross_system_access
  --   evidence.query / evidence.request   → cross_system_access
  --   execution.query / execution.return* → cross_system_access
  --   All other canonical families        → state_change
  --     (project.* / task.* / handoff.* / content.* / evidence.create/update/expire /
  --      intake.* / observation.* / observatory.scope_change.* /
  --      execution.clarification* / execution.scope_update*)
  CONSTRAINT activity_trail_action_class_consistent CHECK (
    CASE
      -- approval family
      WHEN action LIKE 'approval.%'
        THEN action_class = 'approval'
      -- budget family
      WHEN action LIKE 'budget.%'
        THEN action_class = 'budget'
      -- lifecycle families: agent and system
      WHEN action LIKE 'agent.%' OR action LIKE 'system.%'
        THEN action_class = 'lifecycle'
      -- cross_system_access families
      WHEN action LIKE 'signal.delivery%'
        OR action LIKE 'signal.query%'
        OR action = 'evidence.query'
        OR action = 'evidence.request'
        OR action = 'execution.query'
        OR action LIKE 'execution.return%'
        THEN action_class = 'cross_system_access'
      -- state_change families (all remaining canonical action prefixes)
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
      -- Unknown action prefix: no constraint applied.
      -- App-layer vocabulary check (CANONICAL_ACTION_TYPES) handles rejection.
      ELSE TRUE
    END
  ),

  -- target_system must be consistent with entity_type's owning system.
  --
  -- Source: ecosystem-schema-spine.md — Schema contract constraint 2:
  --   "The target_system value must match the owning system of the entity_type
  --    as defined in the entity type table. Mismatches are malformed records."
  -- Source: ecosystem-schema-spine.md — entity_type (Canonical Enumeration) table.
  --
  -- Ownership mapping (all 15 canonical entity types):
  --   project_v owns:  project, handoff, launch_authorization, scope_update,
  --                    execution_clarification, evidence_request, intake_outcome,
  --                    observation_record
  --   veda owns:       evidence, signal_package, observatory_scope_change
  --   v_forge owns:    task, execution_return, evidence_query
  --   ecosystem owns:  agent
  --
  -- Note on 'agent': ecosystem-schema-spine.md lists owning system as 'ecosystem',
  --   but 'ecosystem' is not a valid target_system value (target_system is constrained
  --   to project_v | veda | v_forge). Agent lifecycle events are produced by whichever
  --   system owns the agent instance. No target_system constraint is applied for 'agent'.
  --
  -- Note on 'observation_record': the schema spine notes "Project V / V Forge" with
  --   "owned by Project V for continuity purposes". Project V is the authoritative owner.
  --
  -- Unknown entity_type values are not constrained here (app-layer handles them).
  CONSTRAINT activity_trail_target_system_consistent CHECK (
    CASE
      -- Project V-owned entity types
      WHEN entity_type IN (
        'project', 'handoff', 'launch_authorization', 'scope_update',
        'execution_clarification', 'evidence_request', 'intake_outcome',
        'observation_record'
      )
        THEN target_system = 'project_v'
      -- VEDA-owned entity types
      WHEN entity_type IN (
        'evidence', 'signal_package', 'observatory_scope_change'
      )
        THEN target_system = 'veda'
      -- V Forge-owned entity types
      WHEN entity_type IN (
        'task', 'execution_return', 'evidence_query'
      )
        THEN target_system = 'v_forge'
      -- 'agent' is ecosystem-owned: no target_system constraint applied.
      WHEN entity_type = 'agent'
        THEN TRUE
      -- Unknown entity_type: no constraint applied.
      ELSE TRUE
    END
  )
);

-- Index: project-scoped activity queries (most common operational query)
CREATE INDEX IF NOT EXISTS idx_activity_trail_project_id
  ON activity_trail (project_id)
  WHERE project_id IS NOT NULL;

-- Index: actor-filtered queries (required by governance replay)
-- Source: ecosystem/activity-trail-model.md — filtered queries by actor.
CREATE INDEX IF NOT EXISTS idx_activity_trail_actor
  ON activity_trail (actor_system, actor_type, actor_id);

-- Index: entity-targeted queries
CREATE INDEX IF NOT EXISTS idx_activity_trail_entity
  ON activity_trail (entity_type, entity_id);

-- Index: time-range queries (required by governance replay)
CREATE INDEX IF NOT EXISTS idx_activity_trail_timestamp
  ON activity_trail (timestamp);

-- Index: action class queries (retention management, governance audit)
CREATE INDEX IF NOT EXISTS idx_activity_trail_action_class
  ON activity_trail (action_class);
