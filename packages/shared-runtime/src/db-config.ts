/**
 * db-config.ts
 *
 * Reads DB connection configuration from environment variables.
 *
 * Authority: .env.example defines the canonical env var names.
 * Rules:
 *   - Must not fall back to blank passwords or trust auth posture.
 *   - Must not hardcode credentials.
 *   - Three canonical DBs only: project_v, veda, v_forge.
 *
 * Source env vars (from .env.example):
 *   POSTGRES_HOST, POSTGRES_PORT, POSTGRES_USER, POSTGRES_PASSWORD
 *   POSTGRES_DB_PROJECT_V, POSTGRES_DB_VEDA, POSTGRES_DB_V_FORGE
 */

export interface DbConnectionConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

/**
 * The three canonical VedaOps system databases.
 * Source: dependency-matrix.md — Canonical local Postgres databases.
 */
export type CanonicalDb = "project_v" | "veda" | "v_forge";

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) {
    throw new Error(
      `Required environment variable '${name}' is missing or empty. ` +
      `Copy .env.example to .env.local and fill in real values.`
    );
  }
  return val;
}

/**
 * Returns the DB connection config for the given canonical database.
 * Throws if any required environment variable is missing.
 *
 * Call this at application startup — fail fast if config is incomplete.
 */
export function getDbConfig(db: CanonicalDb): DbConnectionConfig {
  const dbEnvVar: Record<CanonicalDb, string> = {
    project_v: "POSTGRES_DB_PROJECT_V",
    veda:      "POSTGRES_DB_VEDA",
    v_forge:   "POSTGRES_DB_V_FORGE",
  };

  return {
    host:     requireEnv("POSTGRES_HOST"),
    port:     parseInt(requireEnv("POSTGRES_PORT"), 10),
    user:     requireEnv("POSTGRES_USER"),
    password: requireEnv("POSTGRES_PASSWORD"),
    database: requireEnv(dbEnvVar[db]),
  };
}
