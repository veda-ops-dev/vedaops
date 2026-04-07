/**
 * create-task.ts
 *
 * V Forge application function: create a task record and emit the task.create
 * activity trail record atomically.
 *
 * Authority:
 *   v-forge/v-forge-schema-authority.md — Task Entity Schema Contract
 *   ecosystem/activity-trail-integration-map.md — (state_change actions)
 *   04-mvp-handoff-task-execution-return.md — Step 3
 *   00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules)
 *
 * Ownership:
 *   V Forge owns the task entity. It does not store handoff content — only the
 *   handoff_id as a thin reference (originating_handoff_ref).
 *   execution_scope_id is carried unchanged from the confirmed handoff.
 *   Both are required to tie the task to its governing approved scope.
 *
 * Atomicity:
 *   Task insert and task.create activity trail record are written atomically
 *   within the v_forge database.
 *
 * Phase scope:
 *   Covers Step 3 of the MVP spine.
 */

import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso } from "@vedaops/shared-runtime";
import { createTask } from "../infrastructure/task-repository.js";
import { writeActivityRecord } from "../infrastructure/write-activity-record.js";
import type { ActivityRecord } from "@vedaops/activity-trail";

export interface CreateTaskInput {
  project_id: string;
  /**
   * Thin reference to the Project V handoff_id of the confirmed handoff.
   * V Forge does not store handoff content — only the identifier.
   */
  originating_handoff_ref: string;
  /**
   * The execution_scope_id from the originating confirmed handoff.
   * Assigned by Project V. V Forge carries it unchanged.
   */
  execution_scope_id: string;
  /** Bounded description of what this task is intended to accomplish. */
  task_objective: string;
  actor_id: string;
  actor_system: "v_forge";
  actor_type: "agent" | "operator" | "system";
  ecosystem_session_id: string | null;
}

export interface CreateTaskResult {
  task_id: string;
  activity_id: string;
}

/**
 * Creates a task record (lifecycle_state = 'created') and emits a task.create
 * activity trail record atomically within the v_forge database.
 *
 * @throws if the DB write fails (transaction is rolled back)
 */
export async function createTaskMvp(
  input: CreateTaskInput
): Promise<CreateTaskResult> {
  const pool = getPool("v_forge");
  const task_id = randomUUID();
  const activity_id = randomUUID();
  const now = nowUtcIso();

  const activityRecord: ActivityRecord = {
    activity_id,
    timestamp: now,
    ecosystem_session_id: input.ecosystem_session_id,
    actor_type: input.actor_type,
    actor_id: input.actor_id,
    actor_system: input.actor_system,
    action: "task.create",
    action_class: "state_change",
    entity_type: "task",
    entity_id: task_id,
    target_system: "v_forge",
    project_id: input.project_id,
    company_id: null,
    details: {
      originating_handoff_ref: input.originating_handoff_ref,
      execution_scope_id: input.execution_scope_id,
      initial_lifecycle_state: "created",
    },
    result_summary: null,
    token_cost: null,
    api_cost_cents: null,
  };

  await withTransaction(pool, async (client) => {
    await createTask(client, {
      task_id,
      project_id: input.project_id,
      originating_handoff_ref: input.originating_handoff_ref,
      execution_scope_id: input.execution_scope_id,
      task_objective: input.task_objective,
      created_at: now,
      updated_at: now,
    });

    await writeActivityRecord(client, activityRecord);
  });

  return { task_id, activity_id };
}
