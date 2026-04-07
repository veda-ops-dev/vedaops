/**
 * validate-activity-record.hammer.ts
 *
 * Hammer gate: shared foundation — activity trail record validation.
 *
 * Gate: Phase 3 — Shared Foundation Ready.
 * Authority: 00b-authority-and-guardrails.md — Section 9 (Hammer Gate Discipline).
 *            ecosystem/ecosystem-schema-spine.md — Schema contract constraints.
 *
 * Tests:
 *   - Valid records pass validation.
 *   - Records with missing required fields fail.
 *   - Records with invalid enum values fail.
 *   - Records with mismatched target_system / entity_type fail.
 *   - Records with mismatched action_class / action fail.
 *   - Records with company_id populated fail.
 *   - Records with base fields duplicated in details fail.
 *
 * This file has no external test runner dependency yet.
 * It runs as a standalone script and exits 0 on pass, non-zero on failure.
 * A proper test runner is wired in Phase 4 / Phase 10.
 */

import { validateActivityRecord } from "@vedaops/activity-trail";
import { buildActivityRecord } from "@vedaops/test-support";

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

function assertInvalid(description: string, record: ReturnType<typeof buildActivityRecord>): void {
  const result = validateActivityRecord(record);
  assert(description, !result.valid);
  if (result.valid) {
    console.error(`    Expected invalid but got valid. Errors would be: (none)`);
  }
}

function assertValid(description: string, record: ReturnType<typeof buildActivityRecord>): void {
  const result = validateActivityRecord(record);
  assert(description, result.valid);
  if (!result.valid) {
    console.error(`    Validation errors: ${result.errors.join("; ")}`);
  }
}

// ── Valid base record ────────────────────────────────────────────────────────
console.log("\n── Valid records ──");

assertValid(
  "base handoff.create record is valid",
  buildActivityRecord()
);

assertValid(
  "task.create record is valid",
  buildActivityRecord({
    action: "task.create",
    action_class: "state_change",
    entity_type: "task",
    target_system: "v_forge",
    actor_system: "v_forge",
  })
);

assertValid(
  "execution.return record is valid",
  buildActivityRecord({
    action: "execution.return",
    action_class: "cross_system_access",
    entity_type: "execution_return",
    target_system: "v_forge",
    actor_system: "v_forge",
  })
);

assertValid(
  "system actor with null ecosystem_session_id is valid",
  buildActivityRecord({ ecosystem_session_id: null })
);

// ── Missing required fields ──────────────────────────────────────────────────
console.log("\n── Missing required fields ──");

assertInvalid(
  "empty activity_id is invalid",
  buildActivityRecord({ activity_id: "" })
);

assertInvalid(
  "empty actor_id is invalid",
  buildActivityRecord({ actor_id: "" })
);

assertInvalid(
  "empty timestamp is invalid",
  buildActivityRecord({ timestamp: "" })
);

assertInvalid(
  "empty entity_id is invalid",
  buildActivityRecord({ entity_id: "" })
);

// ── Invalid enum values ──────────────────────────────────────────────────────
console.log("\n── Invalid enum values ──");

assertInvalid(
  "actor_type 'external' is invalid (not in canonical set)",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildActivityRecord({ actor_type: "external" as any })
);

assertInvalid(
  "actor_system 'unknown' is invalid",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildActivityRecord({ actor_system: "unknown" as any })
);

assertInvalid(
  "action_class 'log' is invalid (not in canonical set)",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildActivityRecord({ action_class: "log" as any })
);

assertInvalid(
  "target_system 'shared' is invalid",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildActivityRecord({ target_system: "shared" as any })
);

// ── target_system / entity_type mismatch ────────────────────────────────────
console.log("\n── target_system / entity_type mismatch ──");

assertInvalid(
  "entity_type:handoff with target_system:veda is invalid",
  buildActivityRecord({
    entity_type: "handoff",
    target_system: "veda",
  })
);

assertInvalid(
  "entity_type:task with target_system:project_v is invalid",
  buildActivityRecord({
    action: "task.create",
    action_class: "state_change",
    entity_type: "task",
    target_system: "project_v",
    actor_system: "v_forge",
  })
);

assertInvalid(
  "entity_type:execution_return with target_system:project_v is invalid",
  buildActivityRecord({
    action: "execution.return",
    action_class: "cross_system_access",
    entity_type: "execution_return",
    target_system: "project_v",
    actor_system: "v_forge",
  })
);

// ── action_class / action mismatch ───────────────────────────────────────────
console.log("\n── action_class / action mismatch ──");

assertInvalid(
  "handoff.create with action_class:approval is invalid",
  buildActivityRecord({ action_class: "approval" })
);

assertInvalid(
  "approval.request with action_class:state_change is invalid",
  buildActivityRecord({
    action: "approval.request",
    action_class: "state_change",
    entity_type: "handoff",
    target_system: "project_v",
  })
);

// ── company_id constraint ────────────────────────────────────────────────────
console.log("\n── company_id constraint ──");

assertInvalid(
  "company_id populated with any value is invalid",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  buildActivityRecord({ company_id: "tenant-123" as any })
);

// ── details must not duplicate base fields ───────────────────────────────────
console.log("\n── details must not duplicate base fields ──");

assertInvalid(
  "details containing actor_id is invalid",
  buildActivityRecord({ details: { actor_id: "someone" } })
);

assertInvalid(
  "details containing action is invalid",
  buildActivityRecord({ details: { action: "handoff.create" } })
);

// ── Summary ──────────────────────────────────────────────────────────────────
console.log(`\n── Results: ${passed} passed, ${failed} failed ──\n`);

if (failed > 0) {
  process.exit(1);
}
