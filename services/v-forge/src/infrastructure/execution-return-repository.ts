/**
 * execution-return-repository.ts
 *
 * Persistence helpers for the V Forge execution_return entity.
 *
 * Authority: v-forge/v-forge-schema-authority.md — Execution Return Entity Schema Contract.
 *            00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules).
 *
 * Rules:
 *   - All write functions accept a pg.PoolClient for transactional pairing.
 *   - finding_boundary_marker is always set to TRUE — this is a contract-explicit
 *     requirement from the authority doc; it cannot be false.
 *   - originating_handoff_ref is a thin reference (handoff_id only, no content).
 *   - trigger_reason and execution_posture_at_return must be one of the
 *     documented value sets (enforced by DB constraint; validated here too).
 *
 * Phase scope:
 *   create and delivery-state-update paths only.
 */

import type pg from "pg";

/**
 * Input for creating a new execution_return record.
 * Maps directly to v-forge-schema-authority.md execution_return required fields.
 *
 * delivery_state starts as 'pending'.
 * delivered_at / confirmed_at are null at creation.
 * finding_boundary_marker is always TRUE (not exposed as input — enforced here).
 */
export interface CreateExecutionReturnInput {
  execution_return_id:              string;
  project_id:                       string;
  /** Thin reference — the handoff_id only. */
  originating_handoff_ref:          string;
  trigger_reason:
    | "execution_blocked"
    | "execution_failed"
    | "execution_incomplete"
    | "changed_conditions_invalidated_assumptions"
    | "findings_require_planning_reconsideration";
  execution_posture_at_return:
    | "halted"
    | "paused"
    | "completed_bounded"
    | "continuing_degraded";
  bounded_findings_summary:         string;
  scope_completion_summary:         string;
  execution_constraints_or_blockers: string;
  finding_basis_summary:            string;
  planning_concern_implicated:      string;
  /** Array of thin VEDA evidence refs. May be empty. */
  finding_provenance_refs:          unknown[];
  observation_timestamp:            string;
  package_version_posture:          "original" | "revision";
  prior_execution_return_ref:       string | null;
  created_at:                       string;
  updated_at:                       string;
}

/**
 * Inserts a new execution_return record with delivery_state = 'pending'.
 *
 * MUST be called inside a transaction alongside writeActivityRecord(execution.return).
 */
export async function createExecutionReturn(
  client: pg.PoolClient,
  input: CreateExecutionReturnInput
): Promise<void> {
  await client.query(
    `INSERT INTO execution_return (
       execution_return_id, project_id,
       originating_handoff_ref,
       trigger_reason, execution_posture_at_return,
       bounded_findings_summary, scope_completion_summary,
       execution_constraints_or_blockers, finding_basis_summary,
       planning_concern_implicated,
       finding_provenance_refs,
       finding_boundary_marker,
       observation_timestamp,
       delivery_state,
       delivered_at, confirmed_at,
       package_version_posture, prior_execution_return_ref,
       created_at, updated_at
     ) VALUES (
       $1,  $2,
       $3,
       $4,  $5,
       $6,  $7,
       $8,  $9,
       $10,
       $11,
       TRUE,
       $12,
       'pending',
       NULL, NULL,
       $13, $14,
       $15, $16
     )`,
    [
      input.execution_return_id,
      input.project_id,
      input.originating_handoff_ref,
      input.trigger_reason,
      input.execution_posture_at_return,
      input.bounded_findings_summary,
      input.scope_completion_summary,
      input.execution_constraints_or_blockers,
      input.finding_basis_summary,
      input.planning_concern_implicated,
      JSON.stringify(input.finding_provenance_refs),
      input.observation_timestamp,
      input.package_version_posture,
      input.prior_execution_return_ref,
      input.created_at,
      input.updated_at,
    ]
  );
}

/**
 * Updates the delivery_state of an execution_return record.
 *
 * MUST be called inside a transaction alongside the corresponding
 * writeActivityRecord call.
 */
export interface UpdateExecutionReturnDeliveryStateInput {
  execution_return_id:  string;
  delivery_state:       string;
  delivered_at?:        string | null;
  confirmed_at?:        string | null;
  updated_at:           string;
}

export async function updateExecutionReturnDeliveryState(
  client: pg.PoolClient,
  input: UpdateExecutionReturnDeliveryStateInput
): Promise<void> {
  await client.query(
    `UPDATE execution_return SET
       delivery_state = $1,
       delivered_at   = COALESCE($2, delivered_at),
       confirmed_at   = COALESCE($3, confirmed_at),
       updated_at     = $4
     WHERE execution_return_id = $5`,
    [
      input.delivery_state,
      input.delivered_at  ?? null,
      input.confirmed_at  ?? null,
      input.updated_at,
      input.execution_return_id,
    ]
  );
}

/**
 * Reads a single execution_return record by execution_return_id.
 * Returns null if not found.
 */
export async function getExecutionReturnById(
  client: pg.PoolClient,
  executionReturnId: string
): Promise<Record<string, unknown> | null> {
  const result = await client.query(
    "SELECT * FROM execution_return WHERE execution_return_id = $1 LIMIT 1",
    [executionReturnId]
  );
  return result.rows[0] ?? null;
}
