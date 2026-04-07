/**
 * receive-execution-return.ts
 *
 * Project V application function: confirm receipt of a V Forge execution_return
 * package and emit the execution.return.confirmed activity trail record atomically.
 *
 * Authority:
 *   interfaces/v-forge-to-project-v-return-to-planning-interface.md:
 *     "Receipt confirmation — Project V acknowledges that the package has arrived
 *      and is available for planning review."
 *     "Receipt confirmation does not mean planning has reviewed the findings."
 *   ecosystem/activity-trail-integration-map.md — Section 3:
 *     "Receipt confirmed" → action: execution.return.confirmed, producing system: Project V
 *     minimum additional fields: originating_handoff_ref
 *   04-mvp-handoff-task-execution-return.md — Step 5
 *   00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules)
 *
 * What receipt means here:
 *   Project V records that it received the bounded findings package.
 *   Planning reconsideration does NOT happen automatically.
 *   Receipt is not authorization for planning mutation.
 *   The review and replanning workflow is deferred to later phases.
 *
 * Atomicity:
 *   The activity trail write is the primary record of receipt.
 *   Written atomically within project_v's transaction boundary.
 *
 * Phase scope:
 *   Covers Step 5 of the MVP spine.
 *   Full replanning workflow deferred.
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import type { ActivityRecord } from "@vedaops/activity-trail";

export interface ReceiveExecutionReturnInput {
  /** V Forge-assigned execution_return_id. */
  execution_return_id: string;
  project_id: string;
  /** The originating handoff_id this return is tied to. */
  originating_handoff_ref: string;
  actor_id: string;
  actor_system: "project_v";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface ReceiveExecutionReturnResult {
  activity_id: string;
  confirmed_at: string;
}

/**
 * Confirms receipt of an execution_return package and writes the
 * execution.return.confirmed activity trail record atomically within
 * the project_v database.
 *
 * Planning reconsideration does not happen here — this is receipt only.
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function receiveExecutionReturn(
  input: ReceiveExecutionReturnInput
): Promise<ReceiveExecutionReturnResult> {
  const pool = getPool("project_v");
  const activity_id = randomUUID();
  const confirmed_at = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: confirmed_at,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    // Integration map Section 3: "Receipt confirmed" → execution.return.confirmed
    action: "execution.return.confirmed",
    action_class: "cross_system_access",
    entity_type: "execution_return",
    entity_id: input.execution_return_id,
    // execution_return is owned by V Forge
    target_system: "v_forge",
    project_id: input.project_id,
    company_id: null,
    details: {
      // Integration map Section 3 minimum additional fields for receipt confirmed
      originating_handoff_ref: input.originating_handoff_ref,
    },
    result_summary: { receipt: "confirmed" },
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    await writeActivityRecord(client, activityRecord);
  });

  return { activity_id, confirmed_at };
}
