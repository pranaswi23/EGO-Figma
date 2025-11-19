/**
 * Inventory Cache Service
 * Provides browser-based caching for inventory data to improve performance
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheMetrics {
  hits: number;
  misses: number;
  sets: number;
}

const CACHE_PREFIX = 'epic_inventory_cache_';
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds
const METRICS_KEY = 'epic_cache_metrics';

class InventoryCache {
  private metrics: CacheMetrics = {
    hits: 0,
    misses: 0,
    sets: 0
  };

  constructor() {
    this.loadMetrics();
  }

  /**
   * Generate cache key from filter parameters
   */
  private generateKey(params: {
    region?: string;
    marketplaces?: string[];
    sellerAccount?: string;
    brandView?: string;
  }): string {
    const parts = [
      params.region || 'all',
      params.marketplaces?.sort().join(',') || 'all',
      params.sellerAccount || 'all',
      params.brandView || 'all'
    ];
    return `${CACHE_PREFIX}${parts.join('_')}`;
  }

  /**
   * Get data from cache
   */
  get<T>(params: {
    region?: string;
    marketplaces?: string[];
    sellerAccount?: string;
    brandView?: string;
  }): T | null {
    try {
      const key = this.generateKey(params);
      const cached = localStorage.getItem(key);
      
      if (!cached) {
        this.metrics.misses++;
        this.saveMetrics();
        return null;
      }

      const entry: CacheEntry<T> = JSON.parse(cached);
      
      // Check if expired
      if (Date.now() > entry.expiresAt) {
        localStorage.removeItem(key);
        this.metrics.misses++;
        this.saveMetrics();
        return null;
      }

      this.metrics.hits++;
      this.saveMetrics();
      console.log(`✅ Cache HIT for key: ${key.substring(CACHE_PREFIX.length)}`);
      return entry.data;
    } catch (error) {
      console.error('Cache read error:', error);
      return null;
    }
  }

  /**
   * Set data in cache
   */
  set<T>(
    params: {
      region?: string;
      marketplaces?: string[];
      sellerAccount?: string;
      brandView?: string;
    },
    data: T,
    ttl: number = DEFAULT_TTL
  ): void {
    try {
      const key = this.generateKey(params);
      const entry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + ttl
      };

      localStorage.setItem(key, JSON.stringify(entry));
      this.metrics.sets++;
      this.saveMetrics();
      console.log(`💾 Cache SET for key: ${key.substring(CACHE_PREFIX.length)}`);
    } catch (error) {
      console.error('Cache write error:', error);
      // If quota exceeded, clear old entries
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        this.clearOldEntries();
        // Try again
        try {
          const key = this.generateKey(params);
          const entry: CacheEntry<T> = {
            data,
            timestamp: Date.now(),
            expiresAt: Date.now() + ttl
          };
          localStorage.setItem(key, JSON.stringify(entry));
        } catch (retryError) {
          console.error('Cache write failed after cleanup:', retryError);
        }
      }
    }
  }

  /**
   * Invalidate specific cache entry
   */
  invalidate(params: {
    region?: string;
    marketplaces?: string[];
    sellerAccount?: string;
    brandView?: string;
  }): void {
    const key = this.generateKey(params);
    localStorage.removeItem(key);
    console.log(`🗑️ Cache invalidated for key: ${key.substring(CACHE_PREFIX.length)}`);
  }

  /**
   * Clear all inventory cache entries
   */
  clearAll(): void {
    const keys = Object.keys(localStorage);
    let cleared = 0;
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key);
        cleared++;
      }
    });

    console.log(`🧹 Cleared ${cleared} cache entries`);
  }

  /**
   * Clear expired entries
   */
  clearExpired(): void {
    const keys = Object.keys(localStorage);
    const now = Date.now();
    let cleared = 0;

    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const entry: CacheEntry<any> = JSON.parse(cached);
            if (now > entry.expiresAt) {
              localStorage.removeItem(key);
              cleared++;
            }
          }
        } catch (error) {
          // Invalid entry, remove it
          localStorage.removeItem(key);
          cleared++;
        }
      }
    });

    if (cleared > 0) {
      console.log(`🧹 Cleared ${cleared} expired cache entries`);
    }
  }

  /**
   * Clear old entries when quota exceeded (keep only 5 newest)
   */
  private clearOldEntries(): void {
    const keys = Object.keys(localStorage);
    const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));
    
    // Parse entries with timestamps
    const entries = cacheKeys
      .map(key => {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const entry: CacheEntry<any> = JSON.parse(cached);
            return { key, timestamp: entry.timestamp };
          }
        } catch (error) {
          return null;
        }
        return null;
      })
      .filter(Boolean) as { key: string; timestamp: number }[];

    // Sort by timestamp (oldest first)
    entries.sort((a, b) => a.timestamp - b.timestamp);

    // Remove all but the 5 newest
    const toRemove = entries.slice(0, Math.max(0, entries.length - 5));
    toRemove.forEach(entry => {
      localStorage.removeItem(entry.key);
    });

    console.log(`🧹 Removed ${toRemove.length} old cache entries due to quota`);
  }

  /**
   * Get cache statistics
   */
  getMetrics(): CacheMetrics {
    return { ...this.metrics };
  }

  /**
   * Get cache hit rate
   */
  getHitRate(): number {
    const total = this.metrics.hits + this.metrics.misses;
    if (total === 0) return 0;
    return (this.metrics.hits / total) * 100;
  }

  /**
   * Reset metrics
   */
  resetMetrics(): void {
    this.metrics = { hits: 0, misses: 0, sets: 0 };
    this.saveMetrics();
  }

  /**
   * Save metrics to localStorage
   */
  private saveMetrics(): void {
    try {
      localStorage.setItem(METRICS_KEY, JSON.stringify(this.metrics));
    } catch (error) {
      // Ignore errors when saving metrics
    }
  }

  /**
   * Load metrics from localStorage
   */
  private loadMetrics(): void {
    try {
      const saved = localStorage.getItem(METRICS_KEY);
      if (saved) {
        this.metrics = JSON.parse(saved);
      }
    } catch (error) {
      // Use default metrics if loading fails
      this.metrics = { hits: 0, misses: 0, sets: 0 };
    }
  }
}

// Export singleton instance
export const inventoryCache = new InventoryCache();

// Clean up expired entries on load
inventoryCache.clearExpired();
