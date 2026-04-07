/**
 * apply-handoff-confirmation.ts
 *
 * Project V application function: apply V Forge's handoff confirmation to
 * Project V's handoff record.
 *
 * Authority:
 *   interfaces/project-v-to-v-forge-handoff-interface.md:
 *     "Receipt confirmation — V Forge acknowledges that the package has arrived
 *      and is available for execution. This completes the transfer event."
 *   ecosystem/activity-trail-integration-map.md — Section 2:
 *     "Receipt confirmed" → action: handoff.confirmed, producing system: V Forge.
 *
 * SEAM POSTURE (OQ-008):
 *   This function is the PROJECT V side of the cross-system confirmation seam.
 *   It is NOT the primary producer of the handoff.confirmed activity record —
 *   V Forge produces that record in v_forge.activity_trail (confirm-handoff.ts).
 *
 *   This function only:
 *     (a) Updates handoff.delivery_state to 'confirmed' in project_v.handoff
 *     (b) Updates handoff.confirmed_at timestamp
 *
 *   There is no single atomic transaction spanning both databases.
 *   The two writes are explicit and separate. The seam is visible, not hidden.
 *
 *   Call V Forge's confirm-handoff first, then call this.
 *   If this call fails after V Forge's write succeeds, the discrepancy is
 *   detectable from the activity trail records and handoff delivery_state.
 *
 * Phase scope:
 *   Covers the Project V state-update side of Step 2 in the MVP spine.
 */

import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { updateHandoffDeliveryState } from "../infrastructure/handoff-repository.js";

export interface ApplyHandoffConfirmationInput {
  handoff_id: string;
  /** The timestamp at which V Forge confirmed receipt. ISO 8601, UTC. */
  confirmed_at: string;
}

/**
 * Updates the handoff delivery_state to 'confirmed' in the project_v database.
 *
 * This is the Project V state-update side of the confirmation seam.
 * V Forge's activity trail record is written separately (confirm-handoff.ts).
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function applyHandoffConfirmation(
  input: ApplyHandoffConfirmationInput
): Promise<void> {
  const pool = getPool("project_v");
  const now = nowUtcIso();

  await withTransaction(pool, async (client) => {
    await updateHandoffDeliveryState(client, {
      handoff_id: input.handoff_id,
      delivery_state: "confirmed",
      activation_approval_state: "approved",
      confirmed_at: input.confirmed_at,
      updated_at: now,
    });
  });
}
