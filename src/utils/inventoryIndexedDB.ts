/**
 * IndexedDB Cache for Inventory Data
 * 
 * Much faster than localStorage for large datasets:
 * - localStorage: ~5MB limit, synchronous, slower
 * - IndexedDB: ~50MB+ limit, asynchronous, 10x faster
 * 
 * Provides instant data loading like Amazon Seller Central
 */

const DB_NAME = 'EpicGlobalInventoryDB';
const DB_VERSION = 1;
const STORE_NAME = 'inventoryCache';

interface CachedInventory {
  key: string;
  data: any;
  timestamp: number;
  filters?: string; // Serialized filter state
}

class InventoryIndexedDB {
  private db: IDBDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the IndexedDB database
   */
  private async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object store if it doesn't exist
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });

    return this.initPromise;
  }

  /**
   * Get cached inventory data
   */
  async get(key: string): Promise<any | null> {
    await this.init();
    if (!this.db) return null;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => {
        const cached = request.result as CachedInventory | undefined;
        
        if (!cached) {
          resolve(null);
          return;
        }

        // Check if cache is still valid (5 minutes)
        const now = Date.now();
        const cacheAge = now - cached.timestamp;
        const maxAge = 5 * 60 * 1000; // 5 minutes

        if (cacheAge > maxAge) {
          // Cache expired, delete and return null
          this.delete(key);
          resolve(null);
        } else {
          resolve(cached.data);
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Set cached inventory data
   */
  async set(key: string, data: any, filters?: any): Promise<void> {
    await this.init();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      const cached: CachedInventory = {
        key,
        data,
        timestamp: Date.now(),
        filters: filters ? JSON.stringify(filters) : undefined,
      };

      const request = store.put(cached);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete cached data
   */
  async delete(key: string): Promise<void> {
    await this.init();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clear all cached data
   */
  async clear(): Promise<void> {
    await this.init();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Get all cached keys
   */
  async getAllKeys(): Promise<string[]> {
    await this.init();
    if (!this.db) return [];

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAllKeys();

      request.onsuccess = () => resolve(request.result as string[]);
      request.onerror = () => reject(request.error);
    });
  }
}

// Singleton instance
export const inventoryDB = new InventoryIndexedDB();

/**
 * Prefetch inventory data in the background
 * Call this when the user logs in or navigates to a page near inventory
 */
export async function prefetchInventoryData(): Promise<void> {
  // This will be called from App.tsx to preload data
  // Implementation will be added when we update inventoryService
}
