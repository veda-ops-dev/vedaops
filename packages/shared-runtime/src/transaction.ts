/**
 * transaction.ts
 *
 * Transaction helper for atomic multi-write operations.
 *
 * Authority: 00b-authority-and-guardrails.md — Section 5 (Transaction and Atomicity Rules).
 *
 * Rules that this helper enforces:
 *   - Multi-write mutations must execute atomically (5.1).
 *   - State change and activity/event logging must be atomic (5.2):
 *     it must be impossible for state to change without its required activity record,
 *     or for a record to exist without the corresponding state transition.
 *   - Rollback behavior must be testable (5.3).
 *
 * Usage:
 *   await withTransaction(pool, async (client) => {
 *     await client.query("UPDATE handoff SET ...");
 *     await client.query("INSERT INTO activity_trail ...");
 *   });
 *
 * If the callback throws, the transaction is rolled back.
 * If the callback succeeds, the transaction is committed.
 * The client is always released back to the pool.
 */

import pg from "pg";

/**
 * Executes `fn` inside a BEGIN/COMMIT transaction on a client from `pool`.
 * Rolls back and re-throws if `fn` throws.
 * Releases the client in all cases.
 */
export async function withTransaction<T>(
  pool: pg.Pool,
  fn: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
