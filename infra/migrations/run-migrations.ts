/**
 * run-migrations.ts
 *
 * Minimal migration runner for VedaOps canonical databases.
 *
 * Decision recorded in open-questions-and-decisions.md (OQ-003):
 *   Plain SQL files + this Node.js/pg runner rather than a migration framework.
 *   This keeps the dependency footprint minimal and the migrations readable.
 *   Can be upgraded to a proper tool in Phase 10 if needed.
 *
 * Usage:
 *   npx tsx infra/migrations/run-migrations.ts project-v
 *   npx tsx infra/migrations/run-migrations.ts v-forge
 *   npx tsx infra/migrations/run-migrations.ts all
 *
 * Rules:
 *   - Migrations run in filename order (lexicographic / numeric prefix).
 *   - A migration_log table is created in each DB to track applied migrations.
 *   - Applied migrations are not re-run.
 *   - Each migration file runs in its own transaction.
 *   - If a migration fails, it rolls back and the runner exits with a non-zero code.
 *   - Do not hand-edit migration files after they have been applied.
 *
 * Environment:
 *   Requires the same env vars as db-config.ts:
 *   POSTGRES_HOST, POSTGRES_PORT, POSTGRES_USER, POSTGRES_PASSWORD,
 *   POSTGRES_DB_PROJECT_V, POSTGRES_DB_V_FORGE
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;

// ── Config ───────────────────────────────────────────────────────────────────

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type DbTarget = "project-v" | "v-forge";
const ALL_TARGETS: DbTarget[] = ["project-v", "v-forge"];

const DB_ENV_VAR: Record<DbTarget, string> = {
  "project-v": "POSTGRES_DB_PROJECT_V",
  "v-forge":   "POSTGRES_DB_V_FORGE",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function requireEnv(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

function getPoolForTarget(target: DbTarget): pg.Pool {
  return new Pool({
    host:     requireEnv("POSTGRES_HOST"),
    port:     parseInt(requireEnv("POSTGRES_PORT"), 10),
    user:     requireEnv("POSTGRES_USER"),
    password: requireEnv("POSTGRES_PASSWORD"),
    database: requireEnv(DB_ENV_VAR[target]),
  });
}

async function ensureMigrationLog(client: pg.PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migration_log (
      filename   TEXT        NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT migration_log_pkey PRIMARY KEY (filename)
    )
  `);
}

async function getAppliedMigrations(client: pg.PoolClient): Promise<Set<string>> {
  const result = await client.query<{ filename: string }>(
    "SELECT filename FROM migration_log ORDER BY applied_at"
  );
  return new Set(result.rows.map((r) => r.filename));
}

async function runMigrationsForTarget(target: DbTarget): Promise<void> {
  const migrationsDir = path.join(__dirname, target);

  if (!fs.existsSync(migrationsDir)) {
    console.log(`[${target}] No migrations directory found at ${migrationsDir}. Skipping.`);
    return;
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort(); // numeric prefix ensures correct order

  if (files.length === 0) {
    console.log(`[${target}] No SQL migration files found. Skipping.`);
    return;
  }

  const pool = getPoolForTarget(target);
  const setupClient = await pool.connect();

  try {
    await ensureMigrationLog(setupClient);
    const applied = await getAppliedMigrations(setupClient);
    setupClient.release();

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`[${target}] Already applied: ${file}`);
        continue;
      }

      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, "utf8");

      const migClient = await pool.connect();
      try {
        await migClient.query("BEGIN");
        await migClient.query(sql);
        await migClient.query(
          "INSERT INTO migration_log (filename) VALUES ($1)",
          [file]
        );
        await migClient.query("COMMIT");
        console.log(`[${target}] Applied: ${file}`);
      } catch (err) {
        await migClient.query("ROLLBACK");
        console.error(`[${target}] FAILED: ${file}`);
        console.error(err);
        throw err;
      } finally {
        migClient.release();
      }
    }
  } finally {
    await pool.end();
  }
}

// ── Entry point ───────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const arg = process.argv[2];

  if (!arg) {
    console.error("Usage: run-migrations.ts <project-v | v-forge | all>");
    process.exit(1);
  }

  const targets: DbTarget[] =
    arg === "all" ? ALL_TARGETS : [arg as DbTarget];

  for (const target of targets) {
    if (!ALL_TARGETS.includes(target)) {
      console.error(`Unknown target: '${target}'. Must be one of: ${ALL_TARGETS.join(", ")}, all`);
      process.exit(1);
    }
    console.log(`\n── Running migrations for: ${target} ──`);
    await runMigrationsForTarget(target);
  }

  console.log("\nMigrations complete.");
}

main().catch((err) => {
  console.error("Migration runner failed:", err);
  process.exit(1);
});
