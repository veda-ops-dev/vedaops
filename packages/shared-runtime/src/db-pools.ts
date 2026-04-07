/**
 * db-pools.ts
 *
 * Creates and caches pg.Pool instances for the three canonical VedaOps databases.
 *
 * Rules:
 *   - One pool per system DB.
 *   - Pools are lazy-initialised on first call to getPool().
 *   - Do not create pools for any DB other than the three canonical ones.
 *   - Services import the pool for their own system DB only.
 *     (project-v uses getPool("project_v"), v-forge uses getPool("v_forge"), etc.)
 *
 * SQLite is not here. SQLite is for desktop/local app concerns only.
 */

import pg from "pg";
import { getDbConfig } from "./db-config.js";
import type { CanonicalDb } from "./db-config.js";

const { Pool } = pg;

const pools = new Map<CanonicalDb, pg.Pool>();

/**
 * Returns the pg.Pool for the given canonical database.
 * Creates the pool on first call; returns the cached pool on subsequent calls.
 *
 * @param db - one of the three canonical VedaOps databases
 */
export function getPool(db: CanonicalDb): pg.Pool {
  const existing = pools.get(db);
  if (existing) return existing;

  const config = getDbConfig(db);
  const pool = new Pool(config);
  pools.set(db, pool);
  return pool;
}

/**
 * Ends all open pools gracefully.
 * Call this during application shutdown.
 */
export async function closeAllPools(): Promise<void> {
  const closers = Array.from(pools.values()).map((p) => p.end());
  await Promise.all(closers);
  pools.clear();
}
