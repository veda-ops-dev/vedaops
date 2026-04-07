/**
 * cross-system-refs.ts
 *
 * Thin cross-system reference types.
 *
 * Authority: ecosystem/ecosystem-schema-spine.md — Cross-System Identity and Reference Pattern.
 *            ecosystem/ecosystem-schema-spine.md — Provenance requirement section.
 *
 * A cross-system reference is a thin pointer: entity_type + entity_id + provenance.
 * It must NEVER be a copy of the owning system's canonical record content.
 *
 * The minimum provenance fields required:
 *   - source_system
 *   - entity_type
 *   - entity_id (as assigned by the owning system)
 *   - retrieved_at or delivered_at
 *
 * Additional provenance fields (freshness_classification, trust_classification)
 * are required where the relevant interface doc defines them.
 * See the per-interface authority docs for those requirements.
 */

import type { EntityType } from "./entity-types.js";
import type { TargetSystem } from "./actor-types.js";

/**
 * Base thin cross-system reference with minimum provenance.
 * Use this as the base for all cross-system reference fields.
 *
 * Source: ecosystem/ecosystem-schema-spine.md — Thin references only section.
 */
export interface ThinRef {
  entity_type: EntityType;
  entity_id: string;
  source_system: TargetSystem;
  /**
   * Timestamp at which the reference data was received by the referencing system.
   * ISO 8601, UTC.
   * Use delivered_at for pushed data; use retrieved_at for pulled/queried data.
   */
  delivered_at?: string;
  retrieved_at?: string;
}

/**
 * Thin reference to a Project V handoff record.
 * Used in V Forge task and execution_return entities.
 * Source: v-forge/v-forge-schema-authority.md — V Forge references to Project V handoff records.
 */
export interface HandoffRef extends ThinRef {
  entity_type: "handoff";
  source_system: "project_v";
  /** Timestamp at which V Forge confirmed receipt of this handoff. ISO 8601, UTC. */
  confirmed_at: string;
}

/**
 * Thin reference to a VEDA signal package.
 * Source: v-forge/v-forge-schema-authority.md — V Forge references to VEDA signal packages.
 */
export interface SignalPackageRef extends ThinRef {
  entity_type: "signal_package";
  source_system: "veda";
  delivery_trigger_type: "startup" | "proactive" | "request_response";
  /** Timestamp at which V Forge confirmed receipt. ISO 8601, UTC. */
  confirmed_at: string;
}

/**
 * Thin reference to a VEDA evidence record.
 * Used in execution_return finding_provenance_refs.
 * Source: v-forge/v-forge-schema-authority.md — V Forge references to VEDA evidence records.
 */
export interface EvidenceRef extends ThinRef {
  entity_type: "evidence";
  source_system: "veda";
  /** VEDA-assigned evidence identifier. */
  evidence_id: string;
  gathered_at: string;
  freshness_status: string;
  trust_classification: string;
}
