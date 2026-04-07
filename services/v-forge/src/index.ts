/**
 * index.ts — services/v-forge
 *
 * V Forge service exports.
 *
 * Phase 3 exports only the infrastructure layer needed by the MVP slice.
 * Application-layer and domain-layer exports are added in Phase 4.
 */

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
