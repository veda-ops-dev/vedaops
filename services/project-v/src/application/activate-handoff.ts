/**
 * activate-handoff.ts
 *
 * Project V application function: advance a handoff from 'approved' to 'delivered'
 * and emit the delivery-initiated activity trail record atomically.
 *
 * Authority:
 *   project-v/project-v-schema-authority.md — Handoff delivery states
 *   interfaces/project-v-to-v-forge-handoff-interface.md — Access Model:
 *     "Activation approval, push delivery, and receipt confirmation are three
 *      distinct required phases."
 *   ecosystem/activity-trail-integration-map.md — Section 2:
 *     "Handoff delivery initiated" → action: handoff.create, producing system: Project V
 *   00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules)
 *
 * Note on action type:
 *   Integration map Section 2 maps "Handoff delivery initiated" to action type
 *   `handoff.create`. Delivery initiation is the event that makes the handoff live.
 *
 * Atomicity:
 *   The delivery_state update and the activity trail record are written in a
 *   single transaction within the project_v database.
 *
 * Phase scope:
 *   Covers the "Project V initiates push delivery" phase of Step 1 in the
 *   MVP spine. After this call, V Forge can confirm receipt.
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { updateHandoffDeliveryState } from "../infrastructure/handoff-repository.js";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import type { ActivityRecord } from "@vedaops/activity-trail";

export interface ActivateHandoffInput {
  handoff_id: string;
  project_id: string;
  execution_scope_id: string;
  source_planning_entity_ref: string;
  actor_id: string;
  actor_system: "project_v";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface ActivateHandoffResult {
  handoff_id: string;
  activity_id: string;
  delivered_at: string;
}

/**
 * Transitions handoff delivery_state from 'approved' to 'delivered' and
 * writes a handoff.create (delivery-initiated) activity trail record atomically.
 *
 * Precondition: handoff must be in 'approved' delivery_state with activated_at set.
 * The DB constraints enforce the activated_at requirement.
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function activateHandoff(
  input: ActivateHandoffInput
): Promise<ActivateHandoffResult> {
  const pool = getPool("project_v");
  const activity_id = randomUUID();
  const now = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: now,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    // Integration map Section 2: "Handoff delivery initiated" → handoff.create
    action: "handoff.create",
    action_class: "state_change",
    entity_type: "handoff",
    entity_id: input.handoff_id,
    target_system: "project_v",
    project_id: input.project_id,
    company_id: null,
    details: {
      // Integration map Section 2 minimum additional fields
      source_planning_entity_ref: input.source_planning_entity_ref,
      execution_scope_id: input.execution_scope_id,
      package_version_posture: "original",
    },
    result_summary: { delivery_state: "delivered" },
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    await updateHandoffDeliveryState(client, {
      handoff_id: input.handoff_id,
      delivery_state: "delivered",
      activation_approval_state: "approved",
      activated_at: now,
      delivered_at: now,
      confirmed_at: null,
      updated_at: now,
    });

    await writeActivityRecord(client, activityRecord);
  });

  return { handoff_id: input.handoff_id, activity_id, delivered_at: now };
}
