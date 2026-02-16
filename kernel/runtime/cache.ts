interface CacheEntry<T> {
  data: T;
  key: string;
  createdAt: number;
  accessedAt: number;
}

export class SemanticCache<T> {
  private cache = new Map<string, CacheEntry<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 1000, ttlMinutes = 30) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  fingerprint(input: Record<string, unknown>): string {
    const normalized: Record<string, unknown> = {};
    const keys = Object.keys(input).sort();
    for (const key of keys) {
      const val = input[key];
      if (val === null || val === undefined) continue;
      if (typeof val === "string") {
        normalized[key] = val.toLowerCase().trim();
      } else if (typeof val === "number") {
        // Bucket numbers for fuzzy matching
        normalized[key] = Math.round(val / 10) * 10;
      } else if (Array.isArray(val)) {
        normalized[key] = [...val].sort();
      } else {
        normalized[key] = val;
      }
    }
    return JSON.stringify(normalized);
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    // Check TTL
    if (Date.now() - entry.createdAt > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }

    entry.accessedAt = Date.now();
    return entry.data;
  }

  set(key: string, data: T): void {
    // LRU eviction
    if (this.cache.size >= this.maxEntries) {
      let oldestKey = "";
      let oldestTime = Infinity;
      for (const [k, v] of this.cache) {
        if (v.accessedAt < oldestTime) {
          oldestTime = v.accessedAt;
          oldestKey = k;
        }
      }
      if (oldestKey) this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      data,
      key,
      createdAt: Date.now(),
      accessedAt: Date.now(),
    });
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}
