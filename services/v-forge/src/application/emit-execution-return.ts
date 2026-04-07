/**
 * emit-execution-return.ts
 *
 * V Forge application function: create an execution_return record and emit the
 * execution.return activity trail record atomically.
 *
 * Authority:
 *   v-forge/v-forge-schema-authority.md — Execution Return Entity Schema Contract
 *   interfaces/v-forge-to-project-v-return-to-planning-interface.md:
 *     "V Forge initiates every return-to-planning delivery on this interface."
 *   ecosystem/activity-trail-integration-map.md — Section 3:
 *     "Return delivery initiated" → action: execution.return, producing system: V Forge
 *     minimum additional fields: originating_handoff_ref, trigger_reason,
 *       execution_posture (execution_posture_at_return)
 *   04-mvp-handoff-task-execution-return.md — Step 4
 *   00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules)
 *
 * finding_boundary_marker:
 *   Always TRUE. Enforced at three layers:
 *   (1) authority doc requirement
 *   (2) createExecutionReturn always passes TRUE to the DB
 *   (3) DB CHECK constraint
 *
 * Atomicity:
 *   execution_return insert, delivery_state update to 'delivered', and
 *   the execution.return activity trail record are all within one transaction
 *   in the v_forge database.
 *
 * Phase scope:
 *   Covers Step 4 of the MVP spine.
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { createExecutionReturn, updateExecutionReturnDeliveryState } from "../infrastructure/execution-return-repository.js";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import type { ActivityRecord } from "@vedaops/activity-trail";
import type { CreateExecutionReturnInput } from "../infrastructure/execution-return-repository.js";

export interface EmitExecutionReturnInput {
  project_id: string;
  /** Thin reference to the Project V handoff_id that authorized this execution scope. */
  originating_handoff_ref: string;
  trigger_reason: CreateExecutionReturnInput["trigger_reason"];
  execution_posture_at_return: CreateExecutionReturnInput["execution_posture_at_return"];
  bounded_findings_summary: string;
  scope_completion_summary: string;
  execution_constraints_or_blockers: string;
  finding_basis_summary: string;
  planning_concern_implicated: string;
  /**
   * Thin VEDA evidence refs if applicable. May be empty array.
   * Each entry must carry: entity_type, entity_id, source_system, evidence_id,
   * gathered_at, freshness_status, trust_classification.
   */
  finding_provenance_refs: unknown[];
  /** When the triggering condition was observed. ISO 8601, UTC. */
  observation_timestamp: string;
  actor_id: string;
  actor_system: "v_forge";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface EmitExecutionReturnResult {
  execution_return_id: string;
  activity_id: string;
  delivered_at: string;
}

/**
 * Creates an execution_return record (delivery_state = 'delivered') and emits
 * an execution.return activity trail record atomically within the v_forge database.
 *
 * finding_boundary_marker is always TRUE — enforced by the repository and DB.
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function emitExecutionReturn(
  input: EmitExecutionReturnInput
): Promise<EmitExecutionReturnResult> {
  const pool = getPool("v_forge");
  const execution_return_id = randomUUID();
  const activity_id = randomUUID();
  const now = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: now,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    // Integration map Section 3: "Return delivery initiated" → execution.return
    action: "execution.return",
    action_class: "cross_system_access",
    entity_type: "execution_return",
    entity_id: execution_return_id,
    // execution_return is owned by V Forge
    target_system: "v_forge",
    project_id: input.project_id,
    company_id: null,
    details: {
      // Integration map Section 3 minimum additional fields
      originating_handoff_ref: input.originating_handoff_ref,
      trigger_reason: input.trigger_reason,
      execution_posture: input.execution_posture_at_return,
    },
    result_summary: { delivery_state: "delivered" },
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    // 1. Insert the execution_return record (delivery_state starts as 'pending')
    await createExecutionReturn(client, {
      execution_return_id,
      project_id: input.project_id,
      originating_handoff_ref: input.originating_handoff_ref,
      trigger_reason: input.trigger_reason,
      execution_posture_at_return: input.execution_posture_at_return,
      bounded_findings_summary: input.bounded_findings_summary,
      scope_completion_summary: input.scope_completion_summary,
      execution_constraints_or_blockers: input.execution_constraints_or_blockers,
      finding_basis_summary: input.finding_basis_summary,
      planning_concern_implicated: input.planning_concern_implicated,
      finding_provenance_refs: input.finding_provenance_refs,
      observation_timestamp: input.observation_timestamp,
      package_version_posture: "original",
      prior_execution_return_ref: null,
      created_at: now,
      updated_at: now,
    });

    // 2. Advance delivery_state to 'delivered' within the same transaction
    await updateExecutionReturnDeliveryState(client, {
      execution_return_id,
      delivery_state: "delivered",
      delivered_at: now,
      confirmed_at: null,
      updated_at: now,
    });

    // 3. Write the execution.return activity trail record — atomic with state writes
    await writeActivityRecord(client, activityRecord);
  });

  return { execution_return_id, activity_id, delivered_at: now };
}
