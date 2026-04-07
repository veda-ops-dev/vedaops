/**
 * mvp-stub-values.ts
 *
 * Centralized Phase 4 MVP stub constants for required handoff fields that
 * do not yet have real entities behind them.
 *
 * WHY THIS FILE EXISTS
 * The handoff entity (project-v-schema-authority.md) requires:
 *   - approval_record_ref   — references a real approval_record entity
 *   - readiness_basis_ref   — references a real readiness_evaluation entity
 *
 * Neither the approval_record nor the readiness_evaluation entity is implemented
 * in Phase 4. Both are Phase 5 concerns. The DB columns are TEXT NOT NULL
 * with no FK constraints, so a stub string satisfies the constraint.
 *
 * DECISIONS RECORDED
 *   OQ-006 (approval_record_ref stub) — open-questions-and-decisions.md
 *   OQ-007 (readiness_basis_ref stub) — open-questions-and-decisions.md
 *
 * RULES FOR THIS FILE
 *   - Values are obviously temporary — not plausible entity identifiers.
 *   - This file is local to services/project-v. V Forge never imports it.
 *   - This file is deleted and replaced with real entity creation in Phase 5.
 *   - Do not use these constants anywhere outside Project V handoff creation.
 *   - Do not silently promote these to canonical values.
 */

/**
 * Phase 4 MVP stub for handoff.approval_record_ref.
 *
 * Real value: a stable approval_record_id from an approval_record entity
 * created by the Project V approval workflow.
 *
 * Replace in Phase 5 when approval_record creation is implemented.
 *
 * Source: OQ-006 in dev-roadmap/open-questions-and-decisions.md
 */
export const MVP_STUB_APPROVAL_RECORD_REF =
  "STUB-approval-record-ref-phase4-not-real";

/**
 * Phase 4 MVP stub for handoff.readiness_basis_ref.
 *
 * Real value: a stable readiness_evaluation_id from a readiness_evaluation entity
 * created by the Project V readiness workflow.
 *
 * Replace in Phase 5 when readiness_evaluation creation is implemented.
 *
 * Source: OQ-007 in dev-roadmap/open-questions-and-decisions.md
 */
export const MVP_STUB_READINESS_BASIS_REF =
  "STUB-readiness-basis-ref-phase4-not-real";
