/**
 * index.ts — services/v-forge
 *
 * V Forge service exports.
 *
 * Infrastructure layer (Phase 3):
 *   writeActivityRecord, createTask, updateTaskLifecycleState, getTaskById,
 *   createExecutionReturn, updateExecutionReturnDeliveryState, getExecutionReturnById
 *
 * Application layer (Phase 4):
 *   confirmHandoff, createTaskMvp, emitExecutionReturn
 */

// ── Infrastructure layer ──────────────────────────────────────────────────────

export { writeActivityRecord } from "./infrastructure/write-activity-record.js";
export {
  createTask,
  updateTaskLifecycleState,
  getTaskById,
} from "./infrastructure/task-repository.js";
export type {
  CreateTaskInput,
  UpdateTaskLifecycleStateInput,
} from "./infrastructure/task-repository.js";
export {
  createExecutionReturn,
  updateExecutionReturnDeliveryState,
  getExecutionReturnById,
} from "./infrastructure/execution-return-repository.js";
export type {
  CreateExecutionReturnInput,
  UpdateExecutionReturnDeliveryStateInput,
} from "./infrastructure/execution-return-repository.js";

// ── Application layer (Phase 4) ───────────────────────────────────────────────

export {
  confirmHandoff,
} from "./application/confirm-handoff.js";
export type {
  ConfirmHandoffInput,
  ConfirmHandoffResult,
} from "./application/confirm-handoff.js";

export {
  createTaskMvp,
} from "./application/create-task.js";
export type {
  CreateTaskInput as CreateTaskMvpInput,
  CreateTaskResult,
} from "./application/create-task.js";

export {
  emitExecutionReturn,
} from "./application/emit-execution-return.js";
export type {
  EmitExecutionReturnInput,
  EmitExecutionReturnResult,
} from "./application/emit-execution-return.js";
