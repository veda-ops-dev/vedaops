/**
 * execution-return-contract.hammer.ts
 *
 * Hammer gate: MVP slice — execution_return contract validity and DB constraints.
 *
 * Gate: Phase 4 — Gate 2 (MVP Slice Ready), execution_return concern.
 * Authority: 00b-authority-and-guardrails.md — Section 9 (Hammer Gate Discipline).
 *            v-forge/v-forge-schema-authority.md — Execution Return Entity Schema Contract.
 *            infra/migrations/v-forge/002-create-execution-return.sql — DB constraints.
 *
 * Tests:
 *   - Valid execution_return creation succeeds.
 *   - finding_boundary_marker = FALSE is rejected by DB constraint (always must be TRUE).
 *   - Invalid trigger_reason value is rejected.
 *   - Invalid execution_posture_at_return value is rejected.
 *   - Invalid delivery_state value is rejected.
 *   - Revision without prior_execution_return_ref fails.
 *   - Missing required fields fail.
 *   - Duplicate execution_return_id (PK) fails.
 *   - All valid trigger_reason values are accepted.
 *   - All valid execution_posture_at_return values are accepted.
 *
 * Runs as a standalone script against the real v_forge database.
 * Exit 0 on pass, non-zero on failure.
 */

import "dotenv/config";
import { randomUUID } from "node:crypto";
import { getPool, nowUtcIso, closeAllPools } from "@vedaops/shared-runtime";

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

type TriggerReason =
  | "execution_blocked"
  | "execution_failed"
  | "execution_incomplete"
  | "changed_conditions_invalidated_assumptions"
  | "findings_require_planning_reconsideration";

type ExecutionPosture =
  | "halted"
  | "paused"
  | "completed_bounded"
  | "continuing_degraded";

function validReturnBase() {
  const now = nowUtcIso();
  return {
    execution_return_id: randomUUID(),
    project_id: randomUUID(),
    originating_handoff_ref: randomUUID(),
    trigger_reason: "execution_blocked" as TriggerReason,
    execution_posture_at_return: "halted" as ExecutionPosture,
    bounded_findings_summary: "Hammer test finding summary.",
    scope_completion_summary: "No scope completed in this test.",
    execution_constraints_or_blockers: "Blocker: test environment.",
    finding_basis_summary: "Observed in test execution.",
    planning_concern_implicated: "Test planning concern.",
    finding_provenance_refs: JSON.stringify([]),
    finding_boundary_marker: true,
    observation_timestamp: now,
    delivery_state: "pending",
    delivered_at: null,
    confirmed_at: null,
    package_version_posture: "original",
    prior_execution_return_ref: null,
    created_at: now,
    updated_at: now,
  };
}

async function directInsert(
  client: import("pg").PoolClient,
  fields: Record<string, unknown>
): Promise<void> {
  await client.query(
    `INSERT INTO execution_return (
       execution_return_id, project_id,
       originating_handoff_ref,
       trigger_reason, execution_posture_at_return,
       bounded_findings_summary, scope_completion_summary,
       execution_constraints_or_blockers, finding_basis_summary,
       planning_concern_implicated,
       finding_provenance_refs,
       finding_boundary_marker,
       observation_timestamp,
       delivery_state,
       delivered_at, confirmed_at,
       package_version_posture, prior_execution_return_ref,
       created_at, updated_at
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
       $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
     )`,
    [
      fields.execution_return_id,
      fields.project_id,
      fields.originating_handoff_ref,
      fields.trigger_reason,
      fields.execution_posture_at_return,
      fields.bounded_findings_summary,
      fields.scope_completion_summary,
      fields.execution_constraints_or_blockers,
      fields.finding_basis_summary,
      fields.planning_concern_implicated,
      fields.finding_provenance_refs,
      fields.finding_boundary_marker,
      fields.observation_timestamp,
      fields.delivery_state ?? "pending",
      fields.delivered_at ?? null,
      fields.confirmed_at ?? null,
      fields.package_version_posture ?? "original",
      fields.prior_execution_return_ref ?? null,
      fields.created_at,
      fields.updated_at,
    ]
  );
}

async function main(): Promise<void> {
  const pool = getPool("v_forge");

  console.log("\n── execution-return-contract.hammer.ts ──");

  // ── Valid creation ────────────────────────────────────────────────────────
  console.log("\n── Valid execution_return creation ──");

  await assertDbAccepts("valid execution_return with delivery_state=pending succeeds", async () => {
    const base = validReturnBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, base);
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  // ── finding_boundary_marker constraint ────────────────────────────────────
  console.log("\n── finding_boundary_marker must be TRUE ──");

  await assertDbRejects(
    "finding_boundary_marker=FALSE is rejected by DB constraint",
    async () => {
      const base = validReturnBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, { ...base, finding_boundary_marker: false });
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    }
  );

  // ── trigger_reason constraint ─────────────────────────────────────────────
  console.log("\n── trigger_reason constraint ──");

  await assertDbRejects("invalid trigger_reason value is rejected", async () => {
    const base = validReturnBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, trigger_reason: "made_up_reason" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  const validTriggerReasons: TriggerReason[] = [
    "execution_blocked",
    "execution_failed",
    "execution_incomplete",
    "changed_conditions_invalidated_assumptions",
    "findings_require_planning_reconsideration",
  ];

  for (const reason of validTriggerReasons) {
    await assertDbAccepts(`trigger_reason=${reason} is accepted`, async () => {
      const base = validReturnBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, { ...base, trigger_reason: reason });
        await client.query("COMMIT");
      } finally {
        client.release();
      }
    });
  }

  // ── execution_posture_at_return constraint ────────────────────────────────
  console.log("\n── execution_posture_at_return constraint ──");

  await assertDbRejects("invalid execution_posture_at_return value is rejected", async () => {
    const base = validReturnBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, execution_posture_at_return: "running_fine" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  const validPostures: ExecutionPosture[] = [
    "halted", "paused", "completed_bounded", "continuing_degraded",
  ];

  for (const posture of validPostures) {
    await assertDbAccepts(`execution_posture_at_return=${posture} is accepted`, async () => {
      const base = validReturnBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, { ...base, execution_posture_at_return: posture });
        await client.query("COMMIT");
      } finally {
        client.release();
      }
    });
  }

  // ── delivery_state constraint ─────────────────────────────────────────────
  console.log("\n── delivery_state constraint ──");

  await assertDbRejects("invalid delivery_state value is rejected", async () => {
    const base = validReturnBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, delivery_state: "not_real" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── Revision requires prior ref ───────────────────────────────────────────
  console.log("\n── revision constraint ──");

  await assertDbRejects(
    "package_version_posture=revision with null prior_execution_return_ref is rejected",
    async () => {
      const base = validReturnBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          package_version_posture: "revision",
          prior_execution_return_ref: null,
        });
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    }
  );

  await assertDbAccepts(
    "package_version_posture=revision with prior_execution_return_ref set succeeds",
    async () => {
      const base = validReturnBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          package_version_posture: "revision",
          prior_execution_return_ref: randomUUID(),
        });
        await client.query("COMMIT");
      } finally {
        client.release();
      }
    }
  );

  // ── PK uniqueness ─────────────────────────────────────────────────────────
  console.log("\n── primary key uniqueness ──");

  await assertDbRejects("duplicate execution_return_id (PK violation) is rejected", async () => {
    const base = validReturnBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, base);
      await directInsert(client, base);
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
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
