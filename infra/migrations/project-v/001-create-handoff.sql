-- migrations/project-v/001-create-handoff.sql
--
-- Creates the handoff table in the project_v database.
--
-- Authority: project-v/project-v-schema-authority.md — Handoff Entity Schema Contract.
--
-- Field mapping:
--   Every column maps directly to a field in the authority doc schema table.
--   No columns are added beyond what the authority doc defines.
--   Nullable/not-null posture follows the Required/Nullable columns in the doc.
--
-- Delivery states (delivery_state column):
--   awaiting_approval, approved, delivered, confirmed, failed, voided, recalled
--   Source: project-v-schema-authority.md — Handoff delivery states.
--
-- Activation approval states (activation_approval_state column):
--   pending, approved, rejected, expired, revoked, superseded, escalated
--   Source: project-v-schema-authority.md — Approval states (via approval_record entity).
--   This column is a denormalized cached copy of the referenced approval_record.approval_state.
--   The approval_record entity is authoritative; this field is a read-optimized copy.

CREATE TABLE IF NOT EXISTS handoff (
  -- Identity
  handoff_id               TEXT        NOT NULL,
  project_id               TEXT        NOT NULL,

  -- Planning traceability
  -- Thin text reference to the Project V planning entity that justified this handoff.
  source_planning_entity_ref TEXT      NOT NULL,

  -- Execution scope
  -- Assigned by Project V at handoff preparation time. Stable for full execution lifecycle.
  -- V Forge must use this value unchanged on all task records and activity trail records.
  execution_scope_id       TEXT        NOT NULL,

  -- Scope definition
  approved_execution_scope TEXT        NOT NULL,
  execution_constraints    JSONB       NULL,        -- structured key-value pairs or null

  -- Readiness traceability
  -- Reference to the readiness_evaluation entity that justified this handoff.
  readiness_basis_ref      TEXT        NOT NULL,

  -- Evidence references (thin cross-system refs with provenance)
  -- Array of JSONB thin refs. May be empty array [].
  governing_evidence_refs  JSONB       NOT NULL DEFAULT '[]',

  -- Planning-side expectation
  expected_execution_outcome TEXT      NOT NULL,

  -- Return-to-planning trigger conditions
  return_to_planning_triggers TEXT     NOT NULL,

  -- Approval linkage
  -- References approval_record_id of the activation approval.
  approval_record_ref      TEXT        NOT NULL,

  -- Denormalized cached approval state for efficient workflow-state reads.
  -- Must be kept in sync with the referenced approval_record.approval_state.
  -- approval_record is authoritative; this is a read-optimized copy.
  -- Allowed values mirror the approval_record lifecycle states from the authority doc.
  activation_approval_state TEXT       NOT NULL,

  -- Delivery lifecycle
  delivery_state           TEXT        NOT NULL,

  -- Timestamps (all UTC)
  -- activated_at: null while in awaiting_approval state; must be set once approval is granted.
  activated_at             TIMESTAMPTZ NULL,
  -- delivered_at: null until Project V initiates push delivery.
  delivered_at             TIMESTAMPTZ NULL,
  -- confirmed_at: null until V Forge confirms receipt.
  confirmed_at             TIMESTAMPTZ NULL,

  -- Revision tracking
  -- 'original' or 'revision'
  package_version_posture  TEXT        NOT NULL DEFAULT 'original',
  -- Required when package_version_posture = 'revision'. Null for originals.
  prior_handoff_ref        TEXT        NULL,

  -- Recall tracking
  recall_ref               TEXT        NULL,       -- null if not recalled

  -- Record timestamps
  created_at               TIMESTAMPTZ NOT NULL,
  updated_at               TIMESTAMPTZ NOT NULL,

  -- ── Constraints ───────────────────────────────────────────────────────────

  CONSTRAINT handoff_pkey PRIMARY KEY (handoff_id),

  -- delivery_state must be one of the documented values.
  -- Source: project-v-schema-authority.md — Handoff delivery states.
  CONSTRAINT handoff_delivery_state_check CHECK (
    delivery_state IN (
      'awaiting_approval', 'approved', 'delivered',
      'confirmed', 'failed', 'voided', 'recalled'
    )
  ),

  -- activation_approval_state must be one of the approval_record lifecycle state values.
  -- Source: project-v-schema-authority.md — Approval states.
  CONSTRAINT handoff_activation_approval_state_check CHECK (
    activation_approval_state IN (
      'pending', 'approved', 'rejected', 'expired',
      'revoked', 'superseded', 'escalated'
    )
  ),

  -- Approval/delivery integrity rule.
  --
  -- Execution-transfer delivery states (delivered, confirmed, recalled) require
  -- activation approval to be in the 'approved' state.
  --
  -- Authority basis:
  --   project-v-schema-authority.md — Handoff Entity Schema Contract:
  --     activated_at is null while in 'awaiting_approval' state (implying activation
  --     must precede delivery advancement).
  --   project-v-schema-authority.md — activation_approval_state field note:
  --     "Project V must not update one without updating the other."
  --     The denormalized field must always reflect the real approval state.
  --   The handoff workflow establishes that delivery cannot be initiated until
  --   activation approval is granted (delivery_state moves from 'approved' to
  --   'delivered' only after activation_approval_state = 'approved').
  --
  -- The states 'failed' and 'voided' are excluded from this check because:
  --   - 'failed': delivery was attempted (so approval was granted) but timed out;
  --     or a package was voided before delivery ever began (from 'approved' state).
  --     Both are valid. Constraining these would be over-specification.
  --   - 'voided': a package can be voided at any pre-confirmation point, including
  --     before or after approval. Constraining this state is over-specification.
  --   - 'awaiting_approval' and 'approved': pre-delivery states that do not require
  --     activation_approval_state = 'approved' yet (awaiting_approval has 'pending',
  --     'approved' delivery state follows approval grant).
  --
  -- Minimum strong rule: once delivery has materially transferred (delivered,
  -- confirmed, recalled), the approval must be on record as 'approved'.
  CONSTRAINT handoff_delivery_requires_approval CHECK (
    delivery_state NOT IN ('delivered', 'confirmed', 'recalled')
    OR activation_approval_state = 'approved'
  ),

  -- activated_at must be set for all post-approval delivery states.
  --
  -- Authority basis: project-v-schema-authority.md — activated_at field:
  --   "Null while in awaiting_approval state." By negation: once the handoff
  --   has moved past awaiting_approval (i.e., activation approval was granted),
  --   activated_at must be present.
  --
  -- Applied to states that are only reachable after approval is granted:
  -- approved, delivered, confirmed, recalled.
  -- (failed and voided can also be reached after activation, so they are included.)
  CONSTRAINT handoff_activated_at_required_post_approval CHECK (
    delivery_state IN ('awaiting_approval')
    OR activated_at IS NOT NULL
  ),

  -- delivered_at must be set once delivery has been initiated.
  --
  -- Authority basis: project-v-schema-authority.md — delivered_at field:
  --   "Null until delivery begins." By negation: for states that can only be
  --   reached after delivery has begun (delivered, confirmed, failed), it must be set.
  --
  -- 'recalled' is excluded: a recall can only be issued after confirmation
  --   (delivery has begun), but the recall itself doesn't guarantee delivered_at
  --   was the trigger, and the authority doc does not explicitly constrain this.
  --   Keeping this narrow avoids over-specification.
  CONSTRAINT handoff_delivered_at_required_post_delivery CHECK (
    delivery_state NOT IN ('delivered', 'confirmed', 'failed')
    OR delivered_at IS NOT NULL
  ),

  -- confirmed_at must be set once V Forge has confirmed receipt.
  --
  -- Authority basis: project-v-schema-authority.md — confirmed_at field:
  --   "Null until confirmation is received."
  CONSTRAINT handoff_confirmed_at_required_post_confirmation CHECK (
    delivery_state <> 'confirmed'
    OR confirmed_at IS NOT NULL
  ),

  -- package_version_posture must be a documented value.
  CONSTRAINT handoff_version_posture_check CHECK (
    package_version_posture IN ('original', 'revision')
  ),

  -- A revision package must reference its prior package.
  -- Source: project-v-schema-authority.md — prior_handoff_ref field.
  CONSTRAINT handoff_revision_requires_prior CHECK (
    package_version_posture = 'original' OR prior_handoff_ref IS NOT NULL
  )
);

-- Index: project-scoped handoff lookups
CREATE INDEX IF NOT EXISTS idx_handoff_project_id
  ON handoff (project_id);

-- Index: delivery state queries (e.g. all confirmed handoffs)
CREATE INDEX IF NOT EXISTS idx_handoff_delivery_state
  ON handoff (delivery_state);

-- Index: execution scope lookups (V Forge and activity trail need this)
CREATE INDEX IF NOT EXISTS idx_handoff_execution_scope_id
  ON handoff (execution_scope_id);
