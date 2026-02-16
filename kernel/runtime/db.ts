// Database abstraction layer
// Currently using in-memory data from seed files.
// When bun:sqlite is needed (e.g., standalone bun server), this can be swapped.

let initialized = false;

export function getDb(): unknown {
  if (!initialized) {
    initialized = true;
  }
  return null;
}

export function queryAll<T>(_sql: string, _params?: unknown[]): T[] {
  return [];
}

export function queryOne<T>(_sql: string, _params?: unknown[]): T | null {
  return null;
}

export function execute(_sql: string, _params?: unknown[]): void {
  // no-op for now — using in-memory data
}

export function executeRaw(_sql: string): void {
  // no-op for now — using in-memory data
}
