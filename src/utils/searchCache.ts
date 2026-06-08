interface CachedSearchResult {
  results: any[];
  total: number;
  timestamp: number;
  filters: string;
}

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 10; // Maximum number of cached queries

class SearchCache {
  private cache: Map<string, CachedSearchResult> = new Map();

  getCacheKey(filters: any, page: number): string {
    return JSON.stringify({ filters, page });
  }

  get(filters: any, page: number): CachedSearchResult | null {
    const key = this.getCacheKey(filters, page);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // Check if cache is expired
    if (Date.now() - cached.timestamp > CACHE_TTL) {
      this.cache.delete(key);
      return null;
    }

    return cached;
  }

  set(filters: any, page: number, results: any[], total: number): void {
    const key = this.getCacheKey(filters, page);
    
    // Limit cache size
    if (this.cache.size >= MAX_CACHE_SIZE) {
      // Remove oldest entry
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, {
      results,
      total,
      timestamp: Date.now(),
      filters: key,
    });
  }

  clear(): void {
    this.cache.clear();
  }

  has(filters: any, page: number): boolean {
    return this.get(filters, page) !== null;
  }
}

export const searchCache = new SearchCache();


