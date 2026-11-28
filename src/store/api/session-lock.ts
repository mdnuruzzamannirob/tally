/** Serialize operations that read or replace the shared HttpOnly cookie. */
let pending: Promise<unknown> = Promise.resolve();

export async function withSessionLock<T>(operation: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return await navigator.locks.request("tally-auth-cookie", operation);
  }
  // Older browsers retain same-tab coordination. Cross-tab guarantees require
  // Web Locks (HTTPS, or localhost); no credentials are stored in web storage.
  const result = pending.then(operation, operation);
  pending = result.catch(() => undefined);
  return result;
}
