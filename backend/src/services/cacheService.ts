interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export class TtlCache {
  private readonly store = new Map<string, CacheEntry<unknown>>();

  constructor(private readonly defaultTtlSeconds: number) {}

  async getOrFetch<T>(key: string, fetchFn: () => Promise<T>, ttlSeconds = this.defaultTtlSeconds): Promise<T> {
    const existing = this.store.get(key);
    if (existing && existing.expiresAt > Date.now()) {
      return existing.data as T;
    }

    const data = await fetchFn();
    this.store.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
    return data;
  }

  invalidate(key: string): void {
    this.store.delete(key);
  }

  invalidateAll(): void {
    this.store.clear();
  }
}
