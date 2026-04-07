/**
 * index.ts — services/project-v
 *
 * Project V service exports.
 *
 * Phase 3 exports only the infrastructure layer needed by the MVP slice.
 * Application-layer and domain-layer exports are added in Phase 4.
 */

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
