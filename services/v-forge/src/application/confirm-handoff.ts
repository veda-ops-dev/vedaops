/**
 * confirm-handoff.ts
 *
 * V Forge application function: confirm receipt of a delivered handoff and
 * emit the handoff.confirmed activity trail record atomically within v_forge.
 *
 * Authority:
 *   interfaces/project-v-to-v-forge-handoff-interface.md:
 *     "Receipt confirmation — V Forge acknowledges that the package has arrived
 *      and is available for execution. This completes the transfer event."
 *   ecosystem/activity-trail-integration-map.md — Section 2:
 *     "Receipt confirmed" → action: handoff.confirmed, producing system: V Forge
 *     minimum additional fields: receipt_confirmed_at
 *   v-forge/v-forge-schema-authority.md — V Forge Cross-System Reference Posture:
 *     "V Forge holds originating_handoff_ref... thin references to the handoff_id
 *      assigned by Project V."
 *
 * SEAM POSTURE (OQ-008):
 *   This function is the V FORGE side of the confirmation seam.
 *   It writes atomically within v_forge only:
 *     - the handoff.confirmed activity trail record to v_forge.activity_trail
 *
 *   The Project V state update (handoff.delivery_state = 'confirmed') is a
 *   SEPARATE call — applyHandoffConfirmation() in services/project-v.
 *   There is no single atomic transaction across both databases.
 *   The seam is explicit, not hidden.
 *
 *   After this call returns:
 *   1. V Forge's activity trail records the confirmation.
 *   2. The caller must separately call Project V's applyHandoffConfirmation().
 *
 * Phase scope:
 *   Covers the V Forge side of Step 2 in the MVP spine.
 *   V Forge does not store a full copy of the handoff package.
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import type { ActivityRecord } from "@vedaops/activity-trail";

export interface ConfirmHandoffInput {
  /** Project V-assigned handoff_id. Thin reference — no handoff content stored. */
  handoff_id: string;
  project_id: string;
  /**
   * The execution_scope_id from the handoff package.
   * V Forge carries this unchanged on all subsequent task and activity trail records.
   * Assigned by Project V. Must not be modified.
   */
  execution_scope_id: string;
  actor_id: string;
  actor_system: "v_forge";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface ConfirmHandoffResult {
  /** The activity_id of the handoff.confirmed record written to v_forge. */
  activity_id: string;
  confirmed_at: string;
}

/**
 * Writes the handoff.confirmed activity trail record to v_forge atomically.
 *
 * This is the V Forge side of the confirmation seam.
 * After this returns, the caller must also call Project V's
 * applyHandoffConfirmation() to update the project_v.handoff record.
 * Those two calls are separate — no distributed transaction is faked.
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function confirmHandoff(
  input: ConfirmHandoffInput
): Promise<ConfirmHandoffResult> {
  const pool = getPool("v_forge");
  const activity_id = randomUUID();
  const confirmed_at = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: confirmed_at,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    // Integration map Section 2: "Receipt confirmed" → handoff.confirmed
    action: "handoff.confirmed",
    action_class: "state_change",
    entity_type: "handoff",
    entity_id: input.handoff_id,
    // handoff is owned by Project V
    target_system: "project_v",
    project_id: input.project_id,
    company_id: null,
    details: {
      // Integration map Section 2 minimum additional fields for receipt confirmed
      receipt_confirmed_at: confirmed_at,
      execution_scope_id: input.execution_scope_id,
    },
    result_summary: { confirmation: "handoff_receipt_confirmed" },
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    await writeActivityRecord(client, activityRecord);
  });

  return { activity_id, confirmed_at };
}
