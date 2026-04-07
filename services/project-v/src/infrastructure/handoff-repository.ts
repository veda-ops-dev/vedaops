/**
 * handoff-repository.ts
 *
 * Persistence helpers for the Project V handoff entity.
 *
 * Authority: project-v/project-v-schema-authority.md — Handoff Entity Schema Contract.
 *            00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules).
 *
 * Rules:
 *   - All write functions accept a pg.PoolClient so callers can pair them with
 *     writeActivityRecord inside a single transaction.
 *   - No write function creates its own transaction — that responsibility belongs
 *     to the caller (Phase 4 flow logic using withTransaction).
 *   - Field names map directly to authority doc field names.
 *   - No fields are invented beyond what the authority doc defines.
 *   - Nullable fields in the authority doc are typed `| null` here.
 *
 * Phase scope:
 *   Only the create and delivery-state-update paths are implemented here.
 *   Phase 4 flow logic will call these. Deeper query/recall/revision paths
 *   are deferred until implementation pressure requires them.
 */

import type pg from "pg";

/**
 * Input for creating a new handoff record.
 * Field names and nullability match project-v-schema-authority.md exactly.
 *
 * Fields omitted here are set by the DB or derived:
 *   - created_at / updated_at: provided by caller (nowUtcIso())
 *   - delivery_state: starts as 'awaiting_approval'
 *   - activated_at / delivered_at / confirmed_at: null at creation
 *   - package_version_posture: 'original' unless caller specifies
 */
export interface CreateHandoffInput {
  handoff_id:                   string;
  project_id:                   string;
  source_planning_entity_ref:   string;
  execution_scope_id:           string;
  approved_execution_scope:     string;
  execution_constraints:        Record<string, unknown> | null;
  readiness_basis_ref:          string;
  governing_evidence_refs:      unknown[];
  expected_execution_outcome:   string;
  return_to_planning_triggers:  string;
  approval_record_ref:          string;
  activation_approval_state:    string;
  package_version_posture:      "original" | "revision";
  prior_handoff_ref:            string | null;
  created_at:                   string;
  updated_at:                   string;
}

/**
 * Inserts a new handoff record with delivery_state = 'awaiting_approval'.
 *
 * MUST be called inside a transaction alongside writeActivityRecord(handoff.create).
 */
export async function createHandoff(
  client: pg.PoolClient,
  input: CreateHandoffInput
): Promise<void> {
  await client.query(
    `INSERT INTO handoff (
       handoff_id, project_id,
       source_planning_entity_ref, execution_scope_id,
       approved_execution_scope, execution_constraints,
       readiness_basis_ref, governing_evidence_refs,
       expected_execution_outcome, return_to_planning_triggers,
       approval_record_ref, activation_approval_state,
       delivery_state,
       activated_at, delivered_at, confirmed_at,
       package_version_posture, prior_handoff_ref,
       recall_ref,
       created_at, updated_at
     ) VALUES (
       $1,  $2,
       $3,  $4,
       $5,  $6,
       $7,  $8,
       $9,  $10,
       $11, $12,
       'awaiting_approval',
       NULL, NULL, NULL,
       $13, $14,
       NULL,
       $15, $16
     )`,
    [
      input.handoff_id,
      input.project_id,
      input.source_planning_entity_ref,
      input.execution_scope_id,
      input.approved_execution_scope,
      input.execution_constraints !== null
        ? JSON.stringify(input.execution_constraints)
        : null,
      input.readiness_basis_ref,
      JSON.stringify(input.governing_evidence_refs),
      input.expected_execution_outcome,
      input.return_to_planning_triggers,
      input.approval_record_ref,
      input.activation_approval_state,
      input.package_version_posture,
      input.prior_handoff_ref,
      input.created_at,
      input.updated_at,
    ]
  );
}

/**
 * Updates the delivery_state (and related timestamp fields) of a handoff record.
 *
 * MUST be called inside a transaction alongside the corresponding
 * writeActivityRecord call.
 *
 * Only updates the columns relevant to the transition:
 *   - delivery_state
 *   - activation_approval_state (kept in sync when approval state changes)
 *   - activated_at / delivered_at / confirmed_at (set when transitioning to those states)
 *   - updated_at
 */
export interface UpdateHandoffDeliveryStateInput {
  handoff_id:               string;
  delivery_state:           string;
  activation_approval_state?: string;
  activated_at?:            string | null;
  delivered_at?:            string | null;
  confirmed_at?:            string | null;
  updated_at:               string;
}

export async function updateHandoffDeliveryState(
  client: pg.PoolClient,
  input: UpdateHandoffDeliveryStateInput
): Promise<void> {
  await client.query(
    `UPDATE handoff SET
       delivery_state           = $1,
       activation_approval_state = COALESCE($2, activation_approval_state),
       activated_at             = COALESCE($3, activated_at),
       delivered_at             = COALESCE($4, delivered_at),
       confirmed_at             = COALESCE($5, confirmed_at),
       updated_at               = $6
     WHERE handoff_id = $7`,
    [
      input.delivery_state,
      input.activation_approval_state ?? null,
      input.activated_at              ?? null,
      input.delivered_at              ?? null,
      input.confirmed_at              ?? null,
      input.updated_at,
      input.handoff_id,
    ]
  );
}

/**
 * Reads a single handoff record by handoff_id.
 * Returns null if not found.
 *
 * Read-only — does not require a transaction.
 */
export async function getHandoffById(
  client: pg.PoolClient,
  handoffId: string
): Promise<Record<string, unknown> | null> {
  const result = await client.query(
    "SELECT * FROM handoff WHERE handoff_id = $1 LIMIT 1",
    [handoffId]
  );
  return result.rows[0] ?? null;
}
