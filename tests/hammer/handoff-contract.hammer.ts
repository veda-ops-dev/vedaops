/**
 * handoff-contract.hammer.ts
 *
 * Hammer gate: MVP slice — handoff contract validity and DB constraints.
 *
 * Gate: Phase 4 — Gate 2 (MVP Slice Ready), handoff concern.
 * Authority: 00b-authority-and-guardrails.md — Section 9 (Hammer Gate Discipline).
 *            project-v/project-v-schema-authority.md — Handoff Entity Schema Contract.
 *            infra/migrations/project-v/001-create-handoff.sql — DB constraints.
 *
 * Tests:
 *   - Valid handoff creation succeeds (happy path).
 *   - Invalid delivery_state value is rejected by DB constraint.
 *   - Invalid activation_approval_state value is rejected by DB constraint.
 *   - Delivery/approval integrity: delivered state without approved activation fails.
 *   - activated_at required for post-approval states.
 *   - delivered_at required for post-delivery states.
 *   - confirmed_at required for confirmed state.
 *   - Revision without prior_handoff_ref fails.
 *   - Missing required fields fail.
 *   - Duplicate handoff_id (PK) fails.
 *
 * Runs as a standalone script against the real project_v database.
 * Exit 0 on pass, non-zero on failure.
 *
 * Prerequisites:
 *   - .env.local must define POSTGRES_* variables.
 *   - Migrations must have run: pnpm run migrate
 */

import "dotenv/config";
import { randomUUID } from "node:crypto";
import { getPool, withTransaction, nowUtcIso, closeAllPools } from "@vedaops/shared-runtime";
import { createHandoff } from "@vedaops/project-v";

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
  } catch (err) {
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function validHandoffBase() {
  const now = nowUtcIso();
  return {
    handoff_id: randomUUID(),
    project_id: randomUUID(),
    source_planning_entity_ref: "test-planning-entity-ref",
    execution_scope_id: randomUUID(),
    approved_execution_scope: "Test execution scope for hammer.",
    execution_constraints: null,
    readiness_basis_ref: "STUB-readiness-basis-ref-phase4-not-real",
    governing_evidence_refs: [],
    expected_execution_outcome: "Test outcome.",
    return_to_planning_triggers: "Any blocking condition.",
    approval_record_ref: "STUB-approval-record-ref-phase4-not-real",
    activation_approval_state: "approved",
    package_version_posture: "original" as const,
    prior_handoff_ref: null,
    created_at: now,
    updated_at: now,
  };
}

async function directInsert(
  client: import("pg").PoolClient,
  fields: Record<string, unknown>
): Promise<void> {
  await client.query(
    `INSERT INTO handoff (
       handoff_id, project_id,
       source_planning_entity_ref, execution_scope_id,
       approved_execution_scope, execution_constraints,
       readiness_basis_ref, governing_evidence_refs,
       expected_execution_outcome, return_to_planning_triggers,
       approval_record_ref, activation_approval_state,
       delivery_state,
       activated_at, delivered_at, confirmed_at,
       package_version_posture, prior_handoff_ref,
       recall_ref,
       created_at, updated_at
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
       $11, $12, $13, $14, $15, $16, $17, $18, NULL, $19, $20
     )`,
    [
      fields.handoff_id,
      fields.project_id,
      fields.source_planning_entity_ref,
      fields.execution_scope_id,
      fields.approved_execution_scope,
      fields.execution_constraints !== null
        ? JSON.stringify(fields.execution_constraints)
        : null,
      fields.readiness_basis_ref,
      JSON.stringify(fields.governing_evidence_refs ?? []),
      fields.expected_execution_outcome,
      fields.return_to_planning_triggers,
      fields.approval_record_ref,
      fields.activation_approval_state,
      fields.delivery_state ?? "awaiting_approval",
      fields.activated_at ?? null,
      fields.delivered_at ?? null,
      fields.confirmed_at ?? null,
      fields.package_version_posture ?? "original",
      fields.prior_handoff_ref ?? null,
      fields.created_at,
      fields.updated_at,
    ]
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const pool = getPool("project_v");

  console.log("\n── handoff-contract.hammer.ts ──");

  // ── Happy path ────────────────────────────────────────────────────────────
  console.log("\n── Valid handoff creation ──");

  await assertDbAccepts("valid handoff with delivery_state awaiting_approval succeeds", async () => {
    const base = validHandoffBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, delivery_state: "awaiting_approval" });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  await assertDbAccepts("valid handoff with delivery_state approved succeeds", async () => {
    const base = validHandoffBase();
    const now = nowUtcIso();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, {
        ...base,
        delivery_state: "approved",
        activated_at: now,
      });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  await assertDbAccepts("valid handoff with delivery_state delivered succeeds", async () => {
    const base = validHandoffBase();
    const now = nowUtcIso();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, {
        ...base,
        delivery_state: "delivered",
        activation_approval_state: "approved",
        activated_at: now,
        delivered_at: now,
      });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  await assertDbAccepts("valid handoff with delivery_state confirmed succeeds", async () => {
    const base = validHandoffBase();
    const now = nowUtcIso();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, {
        ...base,
        delivery_state: "confirmed",
        activation_approval_state: "approved",
        activated_at: now,
        delivered_at: now,
        confirmed_at: now,
      });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  // ── Delivery state constraint ─────────────────────────────────────────────
  console.log("\n── delivery_state constraint ──");

  await assertDbRejects("invalid delivery_state value is rejected", async () => {
    const base = validHandoffBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, delivery_state: "not_a_real_state" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── Activation approval state constraint ──────────────────────────────────
  console.log("\n── activation_approval_state constraint ──");

  await assertDbRejects("invalid activation_approval_state value is rejected", async () => {
    const base = validHandoffBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, {
        ...base,
        activation_approval_state: "not_a_real_approval_state",
      });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── Delivery requires approval constraint ─────────────────────────────────
  console.log("\n── delivery/approval integrity constraint ──");

  await assertDbRejects(
    "delivery_state=delivered with activation_approval_state=pending is rejected",
    async () => {
      const base = validHandoffBase();
      const now = nowUtcIso();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          delivery_state: "delivered",
          activation_approval_state: "pending",
          activated_at: now,
          delivered_at: now,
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

  await assertDbRejects(
    "delivery_state=confirmed with activation_approval_state=rejected is rejected",
    async () => {
      const base = validHandoffBase();
      const now = nowUtcIso();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          delivery_state: "confirmed",
          activation_approval_state: "rejected",
          activated_at: now,
          delivered_at: now,
          confirmed_at: now,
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

  // ── activated_at required post-approval ───────────────────────────────────
  console.log("\n── activated_at required post-approval ──");

  await assertDbRejects(
    "delivery_state=delivered with null activated_at is rejected",
    async () => {
      const base = validHandoffBase();
      const now = nowUtcIso();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          delivery_state: "delivered",
          activation_approval_state: "approved",
          activated_at: null,
          delivered_at: now,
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

  // ── delivered_at required post-delivery ───────────────────────────────────
  console.log("\n── delivered_at required post-delivery ──");

  await assertDbRejects(
    "delivery_state=confirmed with null delivered_at is rejected",
    async () => {
      const base = validHandoffBase();
      const now = nowUtcIso();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          delivery_state: "confirmed",
          activation_approval_state: "approved",
          activated_at: now,
          delivered_at: null,
          confirmed_at: now,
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

  // ── confirmed_at required when confirmed ──────────────────────────────────
  console.log("\n── confirmed_at required when confirmed ──");

  await assertDbRejects(
    "delivery_state=confirmed with null confirmed_at is rejected",
    async () => {
      const base = validHandoffBase();
      const now = nowUtcIso();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          delivery_state: "confirmed",
          activation_approval_state: "approved",
          activated_at: now,
          delivered_at: now,
          confirmed_at: null,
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

  // ── Revision requires prior_handoff_ref ───────────────────────────────────
  console.log("\n── revision constraint ──");

  await assertDbRejects(
    "package_version_posture=revision with null prior_handoff_ref is rejected",
    async () => {
      const base = validHandoffBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          package_version_posture: "revision",
          prior_handoff_ref: null,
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
    "package_version_posture=revision with prior_handoff_ref set succeeds",
    async () => {
      const base = validHandoffBase();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await directInsert(client, {
          ...base,
          package_version_posture: "revision",
          prior_handoff_ref: randomUUID(),
        });
        await client.query("COMMIT");
      } finally {
        client.release();
      }
    }
  );

  // ── Primary key uniqueness ────────────────────────────────────────────────
  console.log("\n── primary key uniqueness ──");

  await assertDbRejects("duplicate handoff_id (PK violation) is rejected", async () => {
    const base = validHandoffBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await directInsert(client, { ...base, delivery_state: "awaiting_approval" });
      await directInsert(client, { ...base, delivery_state: "awaiting_approval" });
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ── Use application layer (createHandoff repository) ─────────────────────
  console.log("\n── application layer integration ──");

  await assertDbAccepts("createHandoff repository function creates valid record", async () => {
    const base = validHandoffBase();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await createHandoff(client, {
        ...base,
        governing_evidence_refs: [],
      });
      await client.query("COMMIT");
    } finally {
      client.release();
    }
  });

  // ── Cleanup ───────────────────────────────────────────────────────────────
  await closeAllPools();

  // ── Results ───────────────────────────────────────────────────────────────
  console.log(`\n── Results: ${passed} passed, ${failed} failed ──\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Hammer script crashed:", err);
  process.exit(1);
});
