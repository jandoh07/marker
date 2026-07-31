const cache = new Map<string, string>();

export const CacheService = {
  async get(key: string): Promise<string | null> {
    return cache.get(key) || null;
  },

  async set(key: string, value: string): Promise<void> {
    cache.set(key, value);
  },

  async has(key: string): Promise<boolean> {
    return cache.has(key);
  },

  async delete(key: string): Promise<void> {
    cache.delete(key);
  },
};
