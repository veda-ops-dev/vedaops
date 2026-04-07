/**
 * task-repository.ts
 *
 * Persistence helpers for the V Forge task entity.
 *
 * Authority: v-forge/v-forge-schema-authority.md — Task Entity Schema Contract.
 *            00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules).
 *
 * Rules:
 *   - All write functions accept a pg.PoolClient so callers can pair them with
 *     writeActivityRecord inside a single transaction.
 *   - Field names map directly to authority doc field names.
 *   - No fields are invented beyond what the authority doc defines.
 *   - originating_handoff_ref and execution_scope_id are thin references;
 *     no handoff content is stored here — only the identifiers.
 *
 * Phase scope:
 *   create and lifecycle-state-update paths only.
 *   Phase 4 flow logic calls these.
 */

import type pg from "pg";

/**
 * Input for creating a new task record.
 * Maps directly to v-forge-schema-authority.md task entity required fields.
 *
 * lifecycle_state starts as 'created'.
 * started_at / completed_at are null at creation.
 */
export interface CreateTaskInput {
  task_id:                  string;
  project_id:               string;
  /** Thin reference — the handoff_id only, not handoff content. */
  originating_handoff_ref:  string;
  /**
   * Carried unchanged from the originating confirmed handoff.
   * Assigned by Project V. Must not be modified by V Forge.
   */
  execution_scope_id:       string;
  task_objective:           string;
  created_at:               string;
  updated_at:               string;
}

/**
 * Inserts a new task record with lifecycle_state = 'created'.
 *
 * MUST be called inside a transaction alongside writeActivityRecord(task.create).
 */
export async function createTask(
  client: pg.PoolClient,
  input: CreateTaskInput
): Promise<void> {
  await client.query(
    `INSERT INTO task (
       task_id, project_id,
       originating_handoff_ref, execution_scope_id,
       task_objective,
       lifecycle_state,
       assigned_to,
       created_at, started_at, completed_at, updated_at,
       outcome_summary
     ) VALUES (
       $1, $2,
       $3, $4,
       $5,
       'created',
       NULL,
       $6, NULL, NULL, $7,
       NULL
     )`,
    [
      input.task_id,
      input.project_id,
      input.originating_handoff_ref,
      input.execution_scope_id,
      input.task_objective,
      input.created_at,
      input.updated_at,
    ]
  );
}

/**
 * Updates the lifecycle_state of a task record.
 *
 * MUST be called inside a transaction alongside the corresponding
 * writeActivityRecord call (task.assign, task.start, task.complete, etc.).
 */
export interface UpdateTaskLifecycleStateInput {
  task_id:          string;
  lifecycle_state:  string;
  assigned_to?:     string | null;
  started_at?:      string | null;
  completed_at?:    string | null;
  outcome_summary?: Record<string, unknown> | null;
  updated_at:       string;
}

export async function updateTaskLifecycleState(
  client: pg.PoolClient,
  input: UpdateTaskLifecycleStateInput
): Promise<void> {
  await client.query(
    `UPDATE task SET
       lifecycle_state = $1,
       assigned_to     = COALESCE($2, assigned_to),
       started_at      = COALESCE($3, started_at),
       completed_at    = COALESCE($4, completed_at),
       outcome_summary = COALESCE($5, outcome_summary),
       updated_at      = $6
     WHERE task_id = $7`,
    [
      input.lifecycle_state,
      input.assigned_to     ?? null,
      input.started_at      ?? null,
      input.completed_at    ?? null,
      input.outcome_summary !== undefined && input.outcome_summary !== null
        ? JSON.stringify(input.outcome_summary)
        : null,
      input.updated_at,
      input.task_id,
    ]
  );
}

/**
 * Reads a single task record by task_id.
 * Returns null if not found.
 */
export async function getTaskById(
  client: pg.PoolClient,
  taskId: string
): Promise<Record<string, unknown> | null> {
  const result = await client.query(
    "SELECT * FROM task WHERE task_id = $1 LIMIT 1",
    [taskId]
  );
  return result.rows[0] ?? null;
}
