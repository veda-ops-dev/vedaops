/**
 * index.ts — services/project-v
 *
 * Project V service exports.
 *
 * Infrastructure layer (Phase 3):
 *   writeActivityRecord, createHandoff, updateHandoffDeliveryState, getHandoffById
 *
 * Application layer (Phase 4):
 *   createHandoffMvp, activateHandoff, applyHandoffConfirmation,
 *   receiveExecutionReturn
 *
 * mvp-stub-values.ts is NOT exported from index.ts.
 * It is local to Project V application code only.
 * V Forge must not import it.
 */

// ── Infrastructure layer ──────────────────────────────────────────────────────

export { writeActivityRecord } from "./infrastructure/write-activity-record.js";
export {
  createHandoff,
  updateHandoffDeliveryState,
  getHandoffById,
} from "./infrastructure/handoff-repository.js";
export type {
  CreateHandoffInput,
  UpdateHandoffDeliveryStateInput,
} from "./infrastructure/handoff-repository.js";

// ── Application layer (Phase 4) ───────────────────────────────────────────────

export {
  createHandoffMvp,
} from "./application/create-handoff.js";
export type {
  CreateHandoffInput as CreateHandoffMvpInput,
  CreateHandoffResult,
} from "./application/create-handoff.js";

export {
  activateHandoff,
} from "./application/activate-handoff.js";
export type {
  ActivateHandoffInput,
  ActivateHandoffResult,
} from "./application/activate-handoff.js";

export {
  applyHandoffConfirmation,
} from "./application/apply-handoff-confirmation.js";
export type {
  ApplyHandoffConfirmationInput,
} from "./application/apply-handoff-confirmation.js";

export {
  receiveExecutionReturn,
} from "./application/receive-execution-return.js";
export type {
  ReceiveExecutionReturnInput,
  ReceiveExecutionReturnResult,
} from "./application/receive-execution-return.js";
