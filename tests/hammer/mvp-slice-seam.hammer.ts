/**
 * mvp-slice-seam.hammer.ts
 *
 * Hammer gate: MVP slice — full end-to-end seam integration and atomicity probes.
 *
 * Gate: Phase 4 — Gate 2 (MVP Slice Ready), seam/integration concern.
 * Authority: 00b-authority-and-guardrails.md — Sections 5 and 9.
 *            04-mvp-handoff-task-execution-return.md — MVP Flow Requirements.
 *            hammer-gates.md — Gate 2 checks.
 *
 * Tests:
 *   SLICE INTEGRATION:
 *   1. Full happy-path spine: createHandoffMvp → activateHandoff →
 *      confirmHandoff (V Forge) → applyHandoffConfirmation (Project V) →
 *      createTaskMvp → emitExecutionReturn → receiveExecutionReturn
 *   2. Activity trail records are produced for all spine steps in the correct DB.
 *   3. All entity records can be read back with correct field values.
 *
 *   BOUNDARY ENFORCEMENT:
 *   4. Task with null originating_handoff_ref fails (DB NOT NULL).
 *   5. execution_return with null originating_handoff_ref fails (DB NOT NULL).
 *
 *   ATOMICITY PROBES:
 *   6. If the activity trail write fails within a transaction, the entity record
 *      write is rolled back (state is never orphaned without its trail record).
 *
 *   SEAM POSTURE (OQ-008):
 *   7. V Forge confirms handoff — v_forge.activity_trail is written.
 *   8. Project V applies the state update — project_v.handoff is updated.
 *   9. These are verified as two separate writes; neither assumes the other happened.
 *
 * Runs as a standalone script against the real project_v and v_forge databases.
 * Exit 0 on pass, non-zero on failure.
 *
 * Prerequisites:
 *   - .env.local must define POSTGRES_* variables.
 *   - Migrations must have run: pnpm run migrate
 */

import "dotenv/config";
import { randomUUID } from "node:crypto";
import {
  getPool,
  withTransaction,
  nowUtcIso,
  closeAllPools,
} from "@vedaops/shared-runtime";
import {
  createHandoffMvp,
  activateHandoff,
  applyHandoffConfirmation,
  receiveExecutionReturn,
  getHandoffById,
  updateHandoffDeliveryState,
} from "@vedaops/project-v";
import {
  confirmHandoff,
  createTaskMvp,
  emitExecutionReturn,
  getTaskById,
  getExecutionReturnById,
} from "@vedaops/v-forge";

let passed = 0;
let failed = 0;

function assert(description: string, condition: boolean, detail?: string): void {
  if (condition) {
    console.log(`  ✓ ${description}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${description}${detail ? ` — ${detail}` : ""}`);
    failed++;
  }
}

async function assertThrows(description: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
    console.error(`  ✗ FAIL: ${description} — expected throw but succeeded`);
    failed++;
  } catch {
    console.log(`  ✓ ${description}`);
    passed++;
  }
}

// ── Test helper ───────────────────────────────────────────────────────────────

async function countActivityRecords(
  db: "project_v" | "v_forge",
  entity_id: string,
  action: string
): Promise<number> {
  const pool = getPool(db);
  const client = await pool.connect();
  try {
    const result = await client.query(
      "SELECT COUNT(*) FROM activity_trail WHERE entity_id = $1 AND action = $2",
      [entity_id, action]
    );
    return parseInt(result.rows[0]?.count ?? "0", 10);
  } finally {
    client.release();
  }
}

// ── Full spine integration ────────────────────────────────────────────────────

async function testFullSpineHappyPath(): Promise<void> {
  console.log("\n── Full spine happy path ──");

  const project_id = randomUUID();
  const execution_scope_id = randomUUID();
  const source_ref = "test-planning-entity-hammer";
  const pvPool = getPool("project_v");

  // ── Step 1a: Project V creates handoff ────────────────────────────────────
  const { handoff_id } = await createHandoffMvp({
    project_id,
    source_planning_entity_ref: source_ref,
    execution_scope_id,
    approved_execution_scope: "Hammer test: deliver one content piece.",
    execution_constraints: null,
    expected_execution_outcome: "One content piece ready for review.",
    return_to_planning_triggers: "Any blocking condition.",
    actor_id: "test-system-process",
    actor_system: "project_v",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 1a: createHandoffMvp returns handoff_id", typeof handoff_id === "string" && handoff_id.length > 0);

  // Read back and verify
  const client1 = await pvPool.connect();
  let row1: Record<string, unknown> | null = null;
  try {
    row1 = await getHandoffById(client1, handoff_id);
  } finally {
    client1.release();
  }
  assert("Step 1a: handoff record exists in project_v", row1 !== null);
  assert(
    "Step 1a: handoff delivery_state is awaiting_approval",
    row1?.["delivery_state"] === "awaiting_approval"
  );

  const createTrail = await countActivityRecords("project_v", handoff_id, "handoff.create");
  assert("Step 1a: handoff.create activity record written to project_v", createTrail >= 1);

  // ── Step 1b: advance to 'approved' so activateHandoff can move to 'delivered'
  // In Phase 5 this comes from a real approval workflow. In Phase 4 MVP we
  // directly transition using the infrastructure repository.
  await withTransaction(pvPool, async (client) => {
    await updateHandoffDeliveryState(client, {
      handoff_id,
      delivery_state: "approved",
      activation_approval_state: "approved",
      activated_at: nowUtcIso(),
      updated_at: nowUtcIso(),
    });
  });

  // ── Step 1c: Project V activates / delivers handoff ───────────────────────
  const { activity_id: activateId } = await activateHandoff({
    handoff_id,
    project_id,
    execution_scope_id,
    source_planning_entity_ref: source_ref,
    actor_id: "test-system-process",
    actor_system: "project_v",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 1c: activateHandoff returns activity_id", typeof activateId === "string");

  const client2 = await pvPool.connect();
  let row2: Record<string, unknown> | null = null;
  try {
    row2 = await getHandoffById(client2, handoff_id);
  } finally {
    client2.release();
  }
  assert("Step 1c: handoff delivery_state is delivered", row2?.["delivery_state"] === "delivered");
  assert("Step 1c: delivered_at is set", row2?.["delivered_at"] !== null);

  // ── Step 2a: V Forge confirms handoff (V Forge side of seam) ─────────────
  const { confirmed_at } = await confirmHandoff({
    handoff_id,
    project_id,
    execution_scope_id,
    actor_id: "test-v-forge-process",
    actor_system: "v_forge",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 2a: confirmHandoff returns confirmed_at", typeof confirmed_at === "string");

  const vforgeConfirmTrail = await countActivityRecords("v_forge", handoff_id, "handoff.confirmed");
  assert("Step 2a: handoff.confirmed activity record written to v_forge", vforgeConfirmTrail >= 1);

  // Seam posture: project_v.handoff is still 'delivered' — V Forge has not updated it
  const client3 = await pvPool.connect();
  let row3: Record<string, unknown> | null = null;
  try {
    row3 = await getHandoffById(client3, handoff_id);
  } finally {
    client3.release();
  }
  assert(
    "Step 2a: project_v handoff still 'delivered' before Project V applies confirmation",
    row3?.["delivery_state"] === "delivered"
  );

  // ── Step 2b: Project V applies the confirmation (Project V side of seam) ──
  await applyHandoffConfirmation({ handoff_id, confirmed_at });

  const client4 = await pvPool.connect();
  let row4: Record<string, unknown> | null = null;
  try {
    row4 = await getHandoffById(client4, handoff_id);
  } finally {
    client4.release();
  }
  assert(
    "Step 2b: project_v handoff delivery_state is confirmed after applyHandoffConfirmation",
    row4?.["delivery_state"] === "confirmed"
  );
  assert("Step 2b: confirmed_at is set on handoff record", row4?.["confirmed_at"] !== null);

  // ── Step 3: V Forge creates task ──────────────────────────────────────────
  const { task_id } = await createTaskMvp({
    project_id,
    originating_handoff_ref: handoff_id,
    execution_scope_id,
    task_objective: "Write the content piece for hammer test scope.",
    actor_id: "test-v-forge-process",
    actor_system: "v_forge",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 3: createTaskMvp returns task_id", typeof task_id === "string");

  const vforgePool = getPool("v_forge");
  const client5 = await vforgePool.connect();
  let taskRow: Record<string, unknown> | null = null;
  try {
    taskRow = await getTaskById(client5, task_id);
  } finally {
    client5.release();
  }
  assert("Step 3: task record exists in v_forge", taskRow !== null);
  assert("Step 3: task lifecycle_state is created", taskRow?.["lifecycle_state"] === "created");
  assert(
    "Step 3: task originating_handoff_ref matches handoff_id",
    taskRow?.["originating_handoff_ref"] === handoff_id
  );
  assert(
    "Step 3: task execution_scope_id matches",
    taskRow?.["execution_scope_id"] === execution_scope_id
  );
  assert(
    "Step 3: task project_id matches",
    taskRow?.["project_id"] === project_id
  );

  const taskTrail = await countActivityRecords("v_forge", task_id, "task.create");
  assert("Step 3: task.create activity record written to v_forge", taskTrail >= 1);

  // ── Step 4: V Forge emits execution_return ────────────────────────────────
  const { execution_return_id } = await emitExecutionReturn({
    project_id,
    originating_handoff_ref: handoff_id,
    trigger_reason: "execution_incomplete",
    execution_posture_at_return: "paused",
    bounded_findings_summary: "Hammer: execution incomplete per test scope.",
    scope_completion_summary: "No scope completed in hammer test.",
    execution_constraints_or_blockers: "Hammer test constraint.",
    finding_basis_summary: "Observed in hammer test.",
    planning_concern_implicated: "Hammer test planning concern.",
    finding_provenance_refs: [],
    observation_timestamp: nowUtcIso(),
    actor_id: "test-v-forge-process",
    actor_system: "v_forge",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 4: emitExecutionReturn returns execution_return_id", typeof execution_return_id === "string");

  const client6 = await vforgePool.connect();
  let erRow: Record<string, unknown> | null = null;
  try {
    erRow = await getExecutionReturnById(client6, execution_return_id);
  } finally {
    client6.release();
  }
  assert("Step 4: execution_return record exists in v_forge", erRow !== null);
  assert(
    "Step 4: finding_boundary_marker is TRUE",
    erRow?.["finding_boundary_marker"] === true
  );
  assert(
    "Step 4: delivery_state is delivered",
    erRow?.["delivery_state"] === "delivered"
  );
  assert(
    "Step 4: originating_handoff_ref matches handoff_id",
    erRow?.["originating_handoff_ref"] === handoff_id
  );
  assert(
    "Step 4: project_id matches",
    erRow?.["project_id"] === project_id
  );

  const erTrail = await countActivityRecords("v_forge", execution_return_id, "execution.return");
  assert("Step 4: execution.return activity record written to v_forge", erTrail >= 1);

  // ── Step 5: Project V receives execution_return ───────────────────────────
  const { activity_id: receiptId } = await receiveExecutionReturn({
    execution_return_id,
    project_id,
    originating_handoff_ref: handoff_id,
    actor_id: "test-system-process",
    actor_system: "project_v",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  assert("Step 5: receiveExecutionReturn returns activity_id", typeof receiptId === "string");

  const pvReceiptTrail = await countActivityRecords(
    "project_v",
    execution_return_id,
    "execution.return.confirmed"
  );
  assert(
    "Step 5: execution.return.confirmed activity record written to project_v",
    pvReceiptTrail >= 1
  );

  console.log("  ── Full spine complete ──");
}

// ── Boundary enforcement ──────────────────────────────────────────────────────

async function testBoundaryEnforcement(): Promise<void> {
  console.log("\n── Boundary enforcement ──");

  // DB NOT NULL on originating_handoff_ref enforces V Forge cannot create a task
  // without tying it to a handoff scope
  await assertThrows("task insert with null originating_handoff_ref fails at DB", async () => {
    const pool = getPool("v_forge");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO task (
          task_id, project_id, originating_handoff_ref, execution_scope_id,
          task_objective, lifecycle_state, created_at, updated_at
        ) VALUES ($1, $2, NULL, $3, 'test', 'created', NOW(), NOW())`,
        [randomUUID(), randomUUID(), randomUUID()]
      );
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  await assertThrows("execution_return insert with null originating_handoff_ref fails at DB", async () => {
    const pool = getPool("v_forge");
    const now = nowUtcIso();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO execution_return (
          execution_return_id, project_id, originating_handoff_ref,
          trigger_reason, execution_posture_at_return,
          bounded_findings_summary, scope_completion_summary,
          execution_constraints_or_blockers, finding_basis_summary,
          planning_concern_implicated, finding_provenance_refs,
          finding_boundary_marker, observation_timestamp,
          delivery_state, package_version_posture, created_at, updated_at
        ) VALUES (
          $1, $2, NULL,
          'execution_blocked', 'halted',
          'test', 'test', 'test', 'test', 'test', '[]',
          TRUE, $3, 'pending', 'original', $3, $3
        )`,
        [randomUUID(), randomUUID(), now]
      );
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });
}

// ── Atomicity probes ──────────────────────────────────────────────────────────

async function testAtomicity(): Promise<void> {
  console.log("\n── Atomicity probes ──");

  // Probe: task insert succeeds but activity trail write fails (NOT NULL on entity_id).
  // The task must NOT persist — the transaction must roll back both writes.
  const task_id = randomUUID();
  const project_id = randomUUID();
  const now = nowUtcIso();
  const pool = getPool("v_forge");

  let threw = false;
  try {
    await withTransaction(pool, async (client) => {
      // Write task record
      await client.query(
        `INSERT INTO task (
          task_id, project_id, originating_handoff_ref, execution_scope_id,
          task_objective, lifecycle_state, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, 'rollback probe', 'created', $5, $5)`,
        [task_id, project_id, randomUUID(), randomUUID(), now]
      );
      // Write a deliberately broken activity record — entity_id is NOT NULL in the schema
      await client.query(
        `INSERT INTO activity_trail (
          activity_id, timestamp, ecosystem_session_id,
          actor_type, actor_id, actor_system,
          action, action_class,
          entity_type, entity_id, target_system,
          project_id, company_id,
          details, result_summary, token_cost, api_cost_cents
        ) VALUES (
          $1, $2, NULL, 'system', 'test', 'v_forge',
          'task.create', 'state_change',
          'task', NULL, 'v_forge',
          $3, NULL, NULL, NULL, NULL, NULL
        )`,
        [randomUUID(), now, project_id]
      );
    });
  } catch {
    threw = true;
  }

  assert("Atomicity: broken activity write throws", threw);

  // Verify task did NOT persist (rolled back with the failed activity write)
  const client = await pool.connect();
  let count = 0;
  try {
    const result = await client.query(
      "SELECT COUNT(*) FROM task WHERE task_id = $1",
      [task_id]
    );
    count = parseInt(result.rows[0]?.count ?? "1", 10);
  } finally {
    client.release();
  }
  assert(
    "Atomicity: task record rolled back when activity write fails",
    count === 0,
    count > 0 ? "task record persisted — atomicity failure" : undefined
  );
}

// ── Seam posture proof ────────────────────────────────────────────────────────

async function testSeamPosture(): Promise<void> {
  console.log("\n── Cross-system seam posture (OQ-008) ──");

  // Insert a raw delivered handoff to set up the seam test independently
  const project_id = randomUUID();
  const handoff_id = randomUUID();
  const execution_scope_id = randomUUID();
  const pvPool = getPool("project_v");
  const now = nowUtcIso();

  const setupClient = await pvPool.connect();
  try {
    await setupClient.query("BEGIN");
    await setupClient.query(
      `INSERT INTO handoff (
        handoff_id, project_id,
        source_planning_entity_ref, execution_scope_id,
        approved_execution_scope, readiness_basis_ref,
        governing_evidence_refs, expected_execution_outcome,
        return_to_planning_triggers, approval_record_ref,
        activation_approval_state, delivery_state,
        activated_at, delivered_at,
        package_version_posture, created_at, updated_at
      ) VALUES (
        $1, $2, 'seam-test-src', $3,
        'seam test scope', 'STUB-readiness-basis-ref-phase4-not-real',
        '[]', 'seam test outcome', 'any blocker',
        'STUB-approval-record-ref-phase4-not-real',
        'approved', 'delivered',
        $4, $4, 'original', $4, $4
      )`,
      [handoff_id, project_id, execution_scope_id, now]
    );
    await setupClient.query("COMMIT");
  } finally {
    setupClient.release();
  }

  // V Forge confirms — only v_forge.activity_trail is written
  const { confirmed_at } = await confirmHandoff({
    handoff_id,
    project_id,
    execution_scope_id,
    actor_id: "test-v-forge-process",
    actor_system: "v_forge",
    actor_type: "system",
    ecosystem_session_id: null,
  });

  const vforgeTrail = await countActivityRecords("v_forge", handoff_id, "handoff.confirmed");
  assert("Seam: handoff.confirmed written to v_forge.activity_trail", vforgeTrail >= 1);

  // project_v.handoff is still 'delivered' — the seam does not auto-update it
  const checkClient1 = await pvPool.connect();
  let deliveryStateBeforeUpdate: unknown;
  try {
    const result = await checkClient1.query(
      "SELECT delivery_state FROM handoff WHERE handoff_id = $1",
      [handoff_id]
    );
    deliveryStateBeforeUpdate = result.rows[0]?.["delivery_state"];
  } finally {
    checkClient1.release();
  }
  assert(
    "Seam: project_v handoff still 'delivered' before explicit Project V update (seam is explicit, not magic)",
    deliveryStateBeforeUpdate === "delivered"
  );

  // Project V applies its side of the seam
  await applyHandoffConfirmation({ handoff_id, confirmed_at });

  const checkClient2 = await pvPool.connect();
  let deliveryStateAfterUpdate: unknown;
  try {
    const result = await checkClient2.query(
      "SELECT delivery_state, confirmed_at FROM handoff WHERE handoff_id = $1",
      [handoff_id]
    );
    deliveryStateAfterUpdate = result.rows[0]?.["delivery_state"];
  } finally {
    checkClient2.release();
  }
  assert(
    "Seam: project_v handoff is 'confirmed' after applyHandoffConfirmation",
    deliveryStateAfterUpdate === "confirmed"
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log("\n── mvp-slice-seam.hammer.ts ──");

  try {
    await testFullSpineHappyPath();
    await testBoundaryEnforcement();
    await testAtomicity();
    await testSeamPosture();
  } finally {
    await closeAllPools();
  }

  console.log(`\n── Results: ${passed} passed, ${failed} failed ──\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Hammer script crashed:", err);
  process.exit(1);
});
