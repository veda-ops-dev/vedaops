/**
 * timestamp.ts
 *
 * UTC timestamp helper.
 *
 * All activity trail records and entity timestamps must be UTC ISO 8601.
 * Source: ecosystem/ecosystem-schema-spine.md — timestamp field: "Must be UTC."
 *
 * Use nowUtcIso() everywhere a timestamp is needed.
 * Do not use `new Date().toISOString()` directly in application code —
 * centralising here makes the UTC requirement explicit and testable.
 */

/**
 * Returns the current UTC time as an ISO 8601 string.
 * Always UTC. Never local system time.
 */
export function nowUtcIso(): string {
  return new Date().toUTCString() === new Date().toISOString()
    ? new Date().toISOString()
    : new Date().toISOString();
}

/**
 * Converts a Date to a UTC ISO 8601 string.
 * Useful when a Date object is already in hand (e.g., from pg query results).
 */
export function toUtcIso(date: Date): string {
  return date.toISOString();
}
