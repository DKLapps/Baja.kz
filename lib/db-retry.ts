/**
 * Retries a database read when the connection, not the query, failed.
 *
 * Production runs serverless functions against the Supabase pooler (Supavisor). A function
 * instance can be paused in the middle of opening a connection; when it resumes, Supavisor has
 * already dropped the half-finished login and answers `(EAUTHTIMEOUT) timeout while waiting for
 * message`. Opening a fresh connection right away then works, so a read gets a few more tries.
 * Only reads go through this: a retried write could be applied twice.
 */

const TRANSIENT_DB_ERROR =
  /EAUTHTIMEOUT|ECHECKOUTTIMEOUT|EMAXCLIENTSREACHED|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|Connection terminated|timeout exceeded when trying to connect|Can't reach database server|Server has closed the connection/i;

/** True when `err` (or any error in its `cause` chain) is a dropped or failed connection. */
export function isTransientDbError(err: unknown): boolean {
  let current: unknown = err;
  for (let depth = 0; current && depth < 5; depth++) {
    if (typeof current === "object") {
      const { message, code, cause } = current as { message?: unknown; code?: unknown; cause?: unknown };
      if (typeof message === "string" && TRANSIENT_DB_ERROR.test(message)) return true;
      if (typeof code === "string" && TRANSIENT_DB_ERROR.test(code)) return true;
      current = cause;
    } else {
      return typeof current === "string" && TRANSIENT_DB_ERROR.test(current);
    }
  }
  return false;
}

/** Runs a read, retrying it up to `attempts` times in all on connection errors. */
export async function withDbRetry<T>(
  read: () => Promise<T>,
  { attempts = 3, delayMs = 250 }: { attempts?: number; delayMs?: number } = {}
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await read();
    } catch (err) {
      if (attempt >= attempts || !isTransientDbError(err)) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}
