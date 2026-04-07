/**
 * create-handoff.ts
 *
 * Project V application function: create a handoff record and emit the
 * handoff.create activity trail record atomically.
 *
 * Authority:
 *   project-v/project-v-schema-authority.md — Handoff Entity Schema Contract
 *   interfaces/project-v-to-v-forge-handoff-interface.md — Handoff Package Semantics
 *   ecosystem/activity-trail-integration-map.md — Section 2 (handoff.create)
 *   00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules)
 *
 * Atomicity rule (00b §5.2):
 *   The handoff record insert and the activity trail record insert must succeed
 *   or fail together. withTransaction() enforces this.
 *
 * MVP stub posture:
 *   approval_record_ref and readiness_basis_ref use stub values from
 *   mvp-stub-values.ts (OQ-006, OQ-007). The handoff is created with
 *   activation_approval_state = 'approved' for Phase 4 MVP purposes so the
 *   spine can advance without implementing the full approval workflow.
 *   In Phase 5 this changes: the handoff starts with 'pending' and only
 *   advances after a real approval_record decision is received.
 *
 * Phase scope:
 *   Covers Step 1 of the MVP spine (handoff creation only, not delivery).
 *   Delivery is a separate step: activateHandoff().
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { createHandoff } from "../infrastructure/handoff-repository.js";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import {
  MVP_STUB_APPROVAL_RECORD_REF,
  MVP_STUB_READINESS_BASIS_REF,
} from "./mvp-stub-values.js";
import type { ActivityRecord } from "@vedaops/activity-trail";

/**
 * Input for creating a handoff via the MVP application layer.
 */
export interface CreateHandoffInput {
  /** Stable identifier for the project this handoff is for. */
  project_id: string;
  /**
   * Reference to the Project V planning entity (initiative, objective, etc.)
   * whose readiness determination justified this handoff.
   */
  source_planning_entity_ref: string;
  /**
   * Stable identifier for the bounded execution scope being transferred.
   * Assigned by Project V. V Forge carries this unchanged on all task records
   * and activity trail records.
   */
  execution_scope_id: string;
  /** Bounded description of what work is being handed off. */
  approved_execution_scope: string;
  /** Any execution constraints. Null if none. */
  execution_constraints: Record<string, unknown> | null;
  /** Planning-side expectation of what execution should produce. */
  expected_execution_outcome: string;
  /** What kinds of findings should cause V Forge to return-to-planning. */
  return_to_planning_triggers: string;
  actor_id: string;
  actor_system: "project_v";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface CreateHandoffResult {
  handoff_id: string;
  execution_scope_id: string;
  activity_id: string;
}

/**
 * Creates a handoff record and emits a handoff.create activity trail record
 * atomically within the project_v database.
 *
 * MVP stub posture (Phase 4 only — see OQ-006, OQ-007):
 *   - approval_record_ref = MVP_STUB_APPROVAL_RECORD_REF
 *   - readiness_basis_ref = MVP_STUB_READINESS_BASIS_REF
 *   - activation_approval_state = 'approved' (stub: bypasses real approval workflow)
 *   - delivery_state = 'awaiting_approval' (correct initial state)
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function createHandoffMvp(
  input: CreateHandoffInput
): Promise<CreateHandoffResult> {
  const pool = getPool("project_v");
  const handoff_id = randomUUID();
  const activity_id = randomUUID();
  const now = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: now,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    action: "handoff.create",
    action_class: "state_change",
    entity_type: "handoff",
    entity_id: handoff_id,
    target_system: "project_v",
    project_id: input.project_id,
    company_id: null,
    details: {
      // Integration map Section 2 minimum additional fields for handoff.create
      source_planning_entity_ref: input.source_planning_entity_ref,
      execution_scope_id: input.execution_scope_id,
      package_version_posture: "original",
      // Stub posture disclosure for audit purposes (OQ-006, OQ-007)
      mvp_stub_posture: "approval_record_ref and readiness_basis_ref are Phase 4 stubs",
    },
    result_summary: null,
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    await createHandoff(client, {
      handoff_id,
      project_id: input.project_id,
      source_planning_entity_ref: input.source_planning_entity_ref,
      execution_scope_id: input.execution_scope_id,
      approved_execution_scope: input.approved_execution_scope,
      execution_constraints: input.execution_constraints,
      // MVP stubs (OQ-006, OQ-007) — see mvp-stub-values.ts
      readiness_basis_ref: MVP_STUB_READINESS_BASIS_REF,
      governing_evidence_refs: [],
      expected_execution_outcome: input.expected_execution_outcome,
      return_to_planning_triggers: input.return_to_planning_triggers,
      approval_record_ref: MVP_STUB_APPROVAL_RECORD_REF,
      // MVP stub: 'approved' so the spine can advance without a real approval workflow.
      // Phase 5 changes this to 'pending'.
      activation_approval_state: "approved",
      package_version_posture: "original",
      prior_handoff_ref: null,
      created_at: now,
      updated_at: now,
    });

    await writeActivityRecord(client, activityRecord);
  });

  return { handoff_id, execution_scope_id: input.execution_scope_id, activity_id };
}
