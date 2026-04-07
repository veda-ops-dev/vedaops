/**
 * task-contract.hammer.ts
 *
 * Hammer gate: MVP slice — task contract validity and DB constraints.
 *
 * Gate: Phase 4 — Gate 2 (MVP Slice Ready), task concern.
 * Authority: 00b-authority-and-guardrails.md — Section 9 (Hammer Gate Discipline).
 *            v-forge/v-forge-schema-authority.md — Task Entity Schema Contract.
 *            infra/migrations/v-forge/001-create-task.sql — DB constraints.
 *
 * Tests:
 *   - Valid task creation succeeds.
 *   - Invalid lifecycle_state value is rejected by DB constraint.
 *   - Missing required fields fail.
 *   - Duplicate task_id (PK) fails.
 *   - Task must have originating_handoff_ref (non-null enforcement).
 *   - Task must have execution_scope_id (non-null enforcement).
 *   - lifecycle_state transitions: assigned, in_progress, completed, failed, cancelled.
 *
 * Runs as a standalone script against the real v_forge database.
 * Exit 0 on pass, non-zero on failure.
 */

import "dotenv/config";
import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso, closeAllPools } from "@vedaops/shared-runtime";
import { createTask, updateTaskLifecycleState } from "@vedaops/v-forge";

let passed = 0;
let failed = 0;

function assert(description: string, condition: boolean): void {
  if (condition) {
    console.log(`  ✓ ${description}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${description}`);
    failed++;
  }
}

async function assertDbRejects(description: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.error(`  ✗ FAIL: ${description} — expected DB rejection but query succeeded`);
    failed++;
  } catch {
    console.log(`  ✓ ${description}`);
    passed++;
  }
}

async function assertDbAccepts(description: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.log(`  ✓ ${description}`);
    passed++;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  ✗ FAIL: ${description} — unexpected DB error: ${msg}`);
    failed++;
  }
}

function validTaskBase() {
  const now = nowUtcIso();
  return {
    task_id: randomUUID(),
    project_id: randomUUID(),
    originating_handoff_ref: randomUUID(),
    execution_scope_id: randomUUID(),
    task_objective: "Test task objective for hammer.",
    created_at: now,
    updated_at: now,
  };
}

async function directInsertTask(
  client: import("pg").PoolClient,
  fields: Record<string, unknown>
): Promise<void> {
  await client.query(
    `INSERT INTO task (
       task_id, project_id,
       originating_handoff_ref, execution_scope_id,
       task_objective, lifecycle_state,
       assigned_to, created_at, started_at, completed_at, updated_at,
       outcome_summary
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
     )`,
    [
      fields.task_id,
      fields.project_id,
      fields.originating_handoff_ref,
      fields.execution_scope_id,
      fields.task_objective,
      fields.lifecycle_state ?? "created",
      fields.assigned_to ?? null,
      fields.created_at,
      fields.started_at ?? null,
      fields.completed_at ?? null,
      fields.updated_at,
      fields.outcome_summary ?? null,
    ]
  );
}

async function main(): Promise<void> {
  const pool = getPool("v_forge");

  console.log("\n── task-contract.hammer.ts ──");

  // ── Valid task creation ───────────────────────────────────────────────────
  console.log("\n── Valid task creation ──");

  await assertDbAccepts("valid task with lifecycle_state=created succeeds", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, { ...base, lifecycle_state: "created" });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  // ── Lifecycle state constraint ────────────────────────────────────────────
  console.log("\n── lifecycle_state constraint ──");

  await assertDbRejects("invalid lifecycle_state value is rejected", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, { ...base, lifecycle_state: "not_a_real_state" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  const validStates = ["created", "assigned", "in_progress", "completed", "failed", "cancelled"];
  for (const state of validStates) {
    await assertDbAccepts(`lifecycle_state=${state} is accepted`, async () => {
      const base = validTaskBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsertTask(client, { ...base, lifecycle_state: state });
        await client.query("COMMIT");
      } finally {
        client.release();
      }
    });
  }

  // ── Required non-null fields ──────────────────────────────────────────────
  console.log("\n── required field enforcement ──");

  await assertDbRejects("null originating_handoff_ref is rejected", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, { ...base, originating_handoff_ref: null });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  await assertDbRejects("null execution_scope_id is rejected", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, { ...base, execution_scope_id: null });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  await assertDbRejects("null task_objective is rejected", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, { ...base, task_objective: null });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── PK uniqueness ─────────────────────────────────────────────────────────
  console.log("\n── primary key uniqueness ──");

  await assertDbRejects("duplicate task_id (PK violation) is rejected", async () => {
    const base = validTaskBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsertTask(client, base);
      await directInsertTask(client, base);
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── Lifecycle state update ────────────────────────────────────────────────
  console.log("\n── lifecycle state update ──");

  await assertDbAccepts("updateTaskLifecycleState to assigned succeeds", async () => {
    const base = validTaskBase();
    const pool2 = getPool("v_forge");
    await withTransaction(pool2, async (client) => {
      await createTask(client, base);
    });
    await withTransaction(pool2, async (client) => {
      await updateTaskLifecycleState(client, {
        task_id: base.task_id,
        lifecycle_state: "assigned",
        assigned_to: "test-agent-id",
        updated_at: nowUtcIso(),
      });
    });
    // Verify the state was updated
    const client = await pool2.connect();
    try {
      const result = await client.query(
        "SELECT lifecycle_state, assigned_to FROM task WHERE task_id = $1",
        [base.task_id]
      );
      assert(
        "lifecycle_state is now assigned",
        result.rows[0]?.lifecycle_state === "assigned"
      );
      assert(
        "assigned_to is set",
        result.rows[0]?.assigned_to === "test-agent-id"
      );
    } finally {
      client.release();
    }
  });

  // ── Cleanup ───────────────────────────────────────────────────────────────
  await closeAllPools();

  console.log(`\n── Results: ${passed} passed, ${failed} failed ──\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Hammer script crashed:", err);
  process.exit(1);
});
