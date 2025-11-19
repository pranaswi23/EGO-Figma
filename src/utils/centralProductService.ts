/**
 * CENTRAL PRODUCT REPOSITORY SERVICE
 * 
 * This is the SINGLE SOURCE OF TRUTH for all product data in Epic Global.
 * 
 * Architecture:
 * ┌─────────────────────────────────────────────────┐
 * │   Backend KV Store (organization_*_product_*)   │ ← Master Database
 * └─────────────────────────────────────────────────┘
 *                      ↕
 * ┌─────────────────────────────────────────────────┐
 * │   Central Product Service (THIS FILE)           │ ← Single API
 * │   - Manages all CRUD operations                 │
 * │   - IndexedDB cache for speed                   │
 * │   - Event broadcasting for real-time sync       │
 * └─────────────────────────────────────────────────┘
 *          ↕               ↕               ↕
 *   ┌──────────┐   ┌──────────────┐   ┌─────────────┐
 *   │ Product  │   │  Inventory   │   │ Onboarding  │
 *   │  Editor  │   │  Management  │   │   System    │
 *   └──────────┘   └──────────────┘   └─────────────┘
 * 
 * USAGE:
 * 
 * 1. Get all products:
 *    const products = await centralProductService.getAllProducts();
 * 
 * 2. Get single product:
 *    const product = await centralProductService.getProduct(sku);
 * 
 * 3. Update product (updates everywhere automatically):
 *    await centralProductService.updateProduct(sku, { price: 29.99 });
 * 
 * 4. Listen for changes:
 *    centralProductService.subscribe((products) => {
 *      console.log('Products updated!', products);
 *    });
 */

import { projectId, publicAnonKey } from './supabase/info';
import { inventoryDB } from './inventoryIndexedDB';
import { getOrganizationId } from './organizationConfig';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;

// ============================================================================
// TYPES - Single Product Interface Used Everywhere
// ============================================================================

export interface CentralProduct {
  // Core identification
  id?: string;
  sku: string;
  title: string;
  brand: string;
  brandId?: string;
  brandName?: string; // Alias for brand
  
  // Product info
  description?: string;
  bulletPoints?: string[];
  manufacturer?: string;
  manufacturerPartNumber?: string;
  mfrSku?: string;
  modelNumber?: string;
  condition?: 'New' | 'Used' | 'Refurbished';
  
  // Pricing (THE CENTRAL SOURCE OF TRUTH)
  price: number;
  cogs?: number; // Cost of goods sold
  costOfGoodsSold?: number; // Alias for cogs
  msrp?: number;
  listPrice?: number;
  salePrice?: number;
  minAdvertisedPrice?: number;
  
  // Inventory
  totalInventory?: number;
  quantity?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  inventoryByWarehouse?: any[];
  caseQuantity?: number; // Units per case from vendor
  
  // Physical attributes
  weight?: number | string; // Can be "1.5 lbs" or 1.5
  weightUnit?: string; // lbs, kg, oz, etc.
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    unit?: string;
  };
  dimensionsFormatted?: string; // "10x8x5 inches"
  color?: string;
  size?: string;
  material?: string;
  
  // Categories & Classification
  category?: string;
  subcategory?: string;
  productType?: string;
  department?: string;
  
  // Media
  images?: string[];
  image?: string; // Primary image
  mainImage?: string; // Alias for primary image
  
  // Identifiers
  upc?: string;
  ean?: string;
  isbn?: string;
  asin?: string;
  fnSku?: string; // Fulfillment Network SKU (Amazon FBA)
  marketplaceIds?: Record<string, string>; // { Amazon: "ASIN123", Walmart: "WMT456", etc. }
  
  // Marketplace data
  marketplaceListings?: any[];
  marketplaces?: string[]; // ['Amazon', 'Walmart', 'eBay']
  regions?: string[]; // ['US', 'Canada', 'UK']
  
  // Supplier & Procurement
  supplier?: string; // Primary supplier/vendor name
  supplierId?: string;
  supplierSku?: string;
  leadTime?: number; // Lead time in days
  leadTimeDays?: number; // Alias
  minOrderQty?: number; // Minimum order quantity
  moq?: number; // Alias for minOrderQty
  
  // Status & Lifecycle
  status?: string; // General status
  productStatus?: 'live' | 'draft' | 'pending' | 'under_review' | 'approved' | 'rejected' | 'changes_requested';
  stagingStatus?: string;
  isActive?: boolean;
  isLive?: boolean;
  isDraft?: boolean;
  
  // Import & Source Tracking
  importSource?: 'amazon' | 'walmart' | 'ebay' | 'manual' | 'csv' | 'api';
  isImported?: boolean;
  source?: string;
  originalSource?: string;
  
  // Sales & Performance
  sales?: number;
  salesVelocity?: number;
  performance?: 'good' | 'poor' | 'average';
  rank?: number;
  bestSellerRank?: number;
  
  // Fees & Costs
  shippingCost?: number;
  marketplaceFees?: Record<string, number>; // { Amazon: 2.50, Walmart: 1.75 }
  fulfillmentFees?: Record<string, number>;
  grossMargin?: number; // Percentage
  netProfit?: number;
  profitMargin?: number;
  
  // SKU Hierarchy & Relationships
  hasHierarchy?: boolean;
  isGlobalParent?: boolean;
  regionalChildren?: any[];
  variations?: any[]; // FBA/FBM variations
  parentSku?: string;
  childSkus?: string[];
  bundleComponents?: Array<{ sku: string; quantity: number }>;
  
  // Compliance & Certifications
  hazmat?: boolean;
  requiresApproval?: boolean;
  certifications?: string[];
  complianceNotes?: string;
  
  // Custom Fields
  customFields?: Record<string, any>;
  tags?: string[];
  notes?: string;
  internalNotes?: string;
  
  // Metadata
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  lastUpdated?: string; // Alias for updatedAt
  createdBy?: string;
  updatedBy?: string;
  
  // Additional fields for flexibility
  [key: string]: any;
}

// ============================================================================
// EVENT SYSTEM - Real-time Updates Across Components
// ============================================================================

type ProductChangeListener = (products: CentralProduct[]) => void;

class ProductEventBus {
  private listeners: ProductChangeListener[] = [];
  
  subscribe(listener: ProductChangeListener): () => void {
    this.listeners.push(listener);
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
  
  notify(products: CentralProduct[]): void {
    this.listeners.forEach(listener => {
      try {
        listener(products);
      } catch (error) {
        console.error('Error in product change listener:', error);
      }
    });
  }
}

const eventBus = new ProductEventBus();

// ============================================================================
// CACHE LAYER - IndexedDB for Lightning-Fast Access
// ============================================================================

const CACHE_KEY = 'centralProducts';
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

async function getCachedProducts(): Promise<CentralProduct[] | null> {
  try {
    const cached = await inventoryDB.get(CACHE_KEY);
    if (!cached) return null;
    
    // ✅ inventoryDB.get() returns the data directly (not a wrapper object)
    // ✅ Timestamp expiration is handled internally by inventoryDB
    // ✅ If we got data, it's valid (inventoryDB returns null if expired)
    
    // Validate that we got an array
    if (!Array.isArray(cached)) {
      console.warn('📦 [Central Products] Cache data is not an array, clearing...');
      await inventoryDB.delete(CACHE_KEY);
      return null;
    }
    
    console.log(`📦 [Central Products] Cache hit (${cached.length} products)`);
    return cached;
  } catch (error) {
    console.error('Cache read error:', error);
    return null;
  }
}

async function setCachedProducts(products: CentralProduct[]): Promise<void> {
  try {
    // ✅ Safety check: Only cache if it's a valid array
    if (!Array.isArray(products)) {
      console.warn('📦 [Central Products] Cannot cache: products is not an array');
      return;
    }
    
    await inventoryDB.set(CACHE_KEY, products);
    console.log(`📦 [Central Products] Cached ${products.length} products`);
  } catch (error) {
    console.error('Cache write error:', error);
  }
}

async function invalidateCache(): Promise<void> {
  try {
    await inventoryDB.delete(CACHE_KEY);
    console.log('📦 [Central Products] Cache invalidated');
  } catch (error) {
    console.error('Cache invalidation error:', error);
  }
}

// ============================================================================
// API LAYER - Backend Communication
// ============================================================================

async function fetchProductsFromBackend(limit: number = 100): Promise<CentralProduct[]> {
  console.log(`🌐 [Central Products] Fetching from backend (limit: ${limit})...`);
  
  // First, try to get quick count
  let totalCount = 0;
  try {
    const quickResponse = await fetch(`${API_BASE}/products?quick=true`, {
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json'
      }
    });
    if (quickResponse.ok) {
      const quickData = await quickResponse.json();
      totalCount = quickData.totalCount || 0;
      console.log(`📊 [Central Products] Total products available: ${totalCount}`);
    }
  } catch (err) {
    console.warn('⚠️ Quick count failed, will fetch all');
  }
  
  // If there are many products, use pagination
  if (totalCount > 500) {
    console.log(`⚠️ Large dataset detected (${totalCount} products), using pagination...`);
    const allProducts: CentralProduct[] = [];
    let page = 0;
    const pageLimit = 100;
    
    while (true) {
      const response = await fetch(`${API_BASE}/products?page=${page}&limit=${pageLimit}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) break;
      
      const data = await response.json();
      if (!data.success || !data.products || data.products.length === 0) break;
      
      allProducts.push(...data.products);
      console.log(`📦 Loaded page ${page + 1}: ${data.products.length} products (total: ${allProducts.length})`);
      
      if (!data.hasMore) break;
      page++;
      
      // Safety limit to prevent infinite loops
      if (page > 100) {
        console.warn('⚠️ Reached page limit, stopping pagination');
        break;
      }
    }
    
    console.log(`✅ [Central Products] Fetched ${allProducts.length} products via pagination`);
    return allProducts;
  }
  
  // For smaller datasets, fetch all at once
  const url = `${API_BASE}/products?limit=${limit}`;
  console.log(`🌐 [Central Products] Fetching from: ${url}`);
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'Content-Type': 'application/json'
    }
  });
  
  console.log('📡 Fetch response status:', response.status, response.statusText);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ Fetch error response:', errorText);
    throw new Error(`Failed to fetch products: ${response.statusText}`);
  }
  
  const data = await response.json();
  console.log('📦 Fetch response data:', { 
    success: data.success, 
    totalCount: data.totalCount,
    productCount: data.products?.length || 0,
    page: data.page,
    limit: data.limit 
  });
  console.log('📦 Full response:', JSON.stringify(data, null, 2));
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch products');
  }
  
  // ✅ Safety check: Ensure products is an array
  const products = Array.isArray(data.products) ? data.products : [];
  
  if (products.length > 0) {
    console.log(`✅ [Central Products] Fetched ${products.length} products from backend`);
    console.log('   Sample SKUs:', products.slice(0, 3).map(p => p.sku).join(', '));
  } else {
    console.warn('⚠️ [Central Products] Backend returned 0 products!');
    console.log('   This might mean:');
    console.log('   1. No products have been created yet');
    console.log('   2. Products were created but not saved to backend');
    console.log('   3. Backend KV store was cleared');
    console.log('   4. Organization ID mismatch');
  }
  
  return products;
}

async function updateProductInBackend(sku: string, updates: Partial<CentralProduct>): Promise<CentralProduct> {
  console.log(`🌐 [Central Products] Updating ${sku} in backend...`, updates);
  
  const response = await fetch(`${API_BASE}/products/${encodeURIComponent(sku)}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  if (!response.ok) {
    // Provide more specific error message for 404
    if (response.status === 404) {
      throw new Error(`Product not found: ${sku}`);
    }
    throw new Error(`Failed to update product (${response.status}): ${response.statusText}`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to update product');
  }
  
  console.log(`✅ [Central Products] Updated ${sku} in backend`);
  return data.product;
}

async function createProductInBackend(product: CentralProduct): Promise<CentralProduct> {
  console.log('🌐 [Central Products] Creating product in backend...');
  console.log('   SKU:', product.sku);
  console.log('   Title:', product.title);
  console.log('   Brand:', product.brand || product.brandName);
  console.log('   Price:', product.price, '(type:', typeof product.price, ')');
  console.log('   Quantity:', product.quantity);
  console.log('   Organization:', product.organizationId);
  console.log('   Full product object:', JSON.stringify(product, null, 2));
  
  const response = await fetch(`${API_BASE}/products`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(product)
  });
  
  console.log('📡 Backend response status:', response.status, response.statusText);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('❌ Backend error response:', errorText);
    console.error('❌ Failed product data:', JSON.stringify(product, null, 2));
    throw new Error(`Failed to create product: ${errorText}`);
  }
  
  const data = await response.json();
  console.log('📦 Backend response data:', data);
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to create product');
  }
  
  console.log(`✅ [Central Products] Successfully created in backend: ${data.product.sku}`);
  console.log('   Key should be: organization_' + (product.organizationId || getOrganizationId()) + '_product_' + data.product.sku);
  return data.product;
}

async function deleteProductInBackend(sku: string): Promise<void> {
  console.log(`🌐 [Central Products] Deleting ${sku} from backend...`);
  
  const response = await fetch(`${API_BASE}/products/${sku}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Failed to delete product: ${response.statusText}`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete product');
  }
  
  console.log(`✅ [Central Products] Deleted ${sku} from backend`);
}

// ============================================================================
// CENTRAL PRODUCT SERVICE - Public API
// ============================================================================

class CentralProductService {
  private products: CentralProduct[] = [];
  private initialized = false;
  
  /**
   * Initialize and load products (call this once on app startup)
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      console.log(`✅ [Central Products] Already initialized with ${this.products.length} products`);
      return;
    }
    
    console.log('🚀 [Central Products] Initializing...');
    
    try {
      // Try cache first for instant loading
      const cached = await getCachedProducts();
      if (cached && cached.length > 0) {
        console.log(`📦 [Central Products] Loaded ${cached.length} products from cache`);
        this.products = cached;
        this.initialized = true;
        eventBus.notify(this.products);
        
        // Refresh in background to get latest
        console.log('🔄 [Central Products] Starting background refresh...');
        this.refreshInBackground();
        return;
      }
      
      console.log('💾 [Central Products] No cache found, fetching from backend...');
      // No cache, fetch from backend
      await this.refresh();
      
    } catch (error) {
      console.error('❌ [Central Products] Initialization error:', error);
      throw error;
    }
  }
  
  /**
   * Force refresh from backend (ignores cache)
   */
  async refresh(): Promise<void> {
    console.log('🔄 [Central Products] Refreshing from backend...');
    
    try {
      const products = await fetchProductsFromBackend();
      
      // Safety check: Don't replace existing products with empty array
      if (products.length === 0 && this.products.length > 0) {
        console.warn('⚠️ [Central Products] Backend returned 0 products but cache has', this.products.length, 'products. Keeping cache.');
        return;
      }
      
      // Safety check: Warn if backend has significantly fewer products (possible data loss)
      if (this.products.length > 0 && products.length < this.products.length * 0.5) {
        console.warn(`⚠️ [Central Products] Backend has ${products.length} products but cache has ${this.products.length}. This might indicate data loss. Keeping cache.`);
        return;
      }
      
      this.products = products;
      this.initialized = true;
      
      // Update cache
      await setCachedProducts(products);
      
      // Notify all subscribers
      eventBus.notify(this.products);
      
      console.log(`✅ [Central Products] Refreshed ${products.length} products`);
    } catch (error) {
      console.error('❌ [Central Products] Refresh error:', error);
      // Don't throw - keep existing products on error
      console.log(`🔄 [Central Products] Keeping ${this.products.length} cached products due to refresh error`);
    }
  }
  
  /**
   * Refresh in background without blocking
   */
  private async refreshInBackground(): Promise<void> {
    try {
      await this.refresh();
    } catch (error) {
      console.error('Background refresh failed (keeping cache):', error);
    }
  }
  
  /**
   * Get all products from cache (instant)
   */
  getAllProducts(): CentralProduct[] {
    return [...this.products];
  }
  
  /**
   * Get single product by SKU (from cache)
   */
  getProduct(sku: string): CentralProduct | undefined {
    return this.products.find(p => p.sku === sku);
  }
  
  /**
   * Get single product by SKU (from backend if not in cache)
   * Use this when you need to be sure the product exists
   */
  async getProductWithFetch(sku: string): Promise<CentralProduct | null> {
    // Try cache first
    const cached = this.getProduct(sku);
    if (cached) {
      return cached;
    }
    
    // Not in cache, try fetching from backend
    console.log(`🌐 [Central Products] Product ${sku} not in cache, fetching from backend...`);
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(sku)}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        // Only log warning for non-404 errors (actual issues vs missing products)
        if (response.status !== 404) {
          console.warn(`⚠️ [Central Products] Error fetching product ${sku}: ${response.status}`);
        }
        // Silently return null for 404s - product just doesn't exist
        return null;
      }
      
      const data = await response.json();
      
      if (data.success && data.product) {
        // Add to local cache
        const existingIndex = this.products.findIndex(p => p.sku === sku);
        if (existingIndex >= 0) {
          this.products[existingIndex] = data.product;
        } else {
          this.products.push(data.product);
        }
        
        // Update cache
        await setCachedProducts(this.products);
        
        // Notify subscribers
        eventBus.notify(this.products);
        
        console.log(`✅ [Central Products] Fetched ${sku} from backend and added to cache`);
        return data.product;
      }
      
      return null;
    } catch (error) {
      console.error(`❌ [Central Products] Error fetching product ${sku}:`, error);
      return null;
    }
  }
  
  /**
   * Get products by brand
   */
  getProductsByBrand(brandId: string): CentralProduct[] {
    return this.products.filter(p => p.brandId === brandId || p.brand === brandId);
  }
  
  /**
   * Update product (updates backend + cache + notifies all components)
   */
  async updateProduct(sku: string, updates: Partial<CentralProduct>): Promise<CentralProduct> {
    console.log(`💾 [Central Products] Updating ${sku}...`, updates);
    
    try {
      // First check if product exists in backend
      const existingProduct = await this.getProductWithFetch(sku);
      
      if (!existingProduct) {
        // Remove from local cache if it exists there (cleanup stale data)
        const index = this.products.findIndex(p => p.sku === sku);
        if (index !== -1) {
          console.log(`🗑️ [Central Products] Removing stale product ${sku} from cache`);
          this.products.splice(index, 1);
          await setCachedProducts(this.products);
          eventBus.notify(this.products);
        }
        
        throw new Error(`Product ${sku} not found in backend. It may have been deleted.`);
      }
      
      // Update in backend
      const updatedProduct = await updateProductInBackend(sku, updates);
      
      // Update local cache
      const index = this.products.findIndex(p => p.sku === sku);
      if (index !== -1) {
        this.products[index] = updatedProduct;
      } else {
        this.products.push(updatedProduct);
      }
      
      // Update IndexedDB cache
      await setCachedProducts(this.products);
      
      // Notify all subscribers (Product Editor, Inventory, Onboarding all update instantly)
      eventBus.notify(this.products);
      
      console.log(`✅ [Central Products] Updated ${sku} everywhere`);
      return updatedProduct;
      
    } catch (error) {
      console.error(`❌ [Central Products] Update error for ${sku}:`, error);
      throw error;
    }
  }
  
  /**
   * Create new product
   */
  async createProduct(product: CentralProduct): Promise<CentralProduct> {
    console.log('💾 [Central Products] Creating product...', product);
    
    try {
      // Create in backend
      const newProduct = await createProductInBackend(product);
      
      // Add to local cache
      this.products.push(newProduct);
      
      // Update IndexedDB cache
      await setCachedProducts(this.products);
      
      // Notify all subscribers
      eventBus.notify(this.products);
      
      console.log(`✅ [Central Products] Created ${newProduct.sku} everywhere`);
      return newProduct;
      
    } catch (error) {
      console.error('❌ [Central Products] Create error:', error);
      throw error;
    }
  }
  
  /**
   * Delete product
   */
  async deleteProduct(sku: string): Promise<void> {
    console.log(`🗑️ [Central Products] Deleting ${sku}...`);
    
    try {
      // Delete from backend
      await deleteProductInBackend(sku);
      
      // Remove from local cache
      this.products = this.products.filter(p => p.sku !== sku);
      
      // Update IndexedDB cache
      await setCachedProducts(this.products);
      
      // Notify all subscribers
      eventBus.notify(this.products);
      
      console.log(`✅ [Central Products] Deleted ${sku} everywhere`);
      
    } catch (error) {
      console.error(`❌ [Central Products] Delete error for ${sku}:`, error);
      throw error;
    }
  }
  
  /**
   * Subscribe to product changes
   * Returns unsubscribe function
   */
  subscribe(listener: ProductChangeListener): () => void {
    return eventBus.subscribe(listener);
  }
  
  /**
   * Invalidate cache and force reload
   */
  async invalidateAndReload(): Promise<void> {
    await invalidateCache();
    await this.refresh();
  }
  
  /**
   * Clean up stale products (products in cache but not in backend)
   * This fixes cache/backend sync issues
   */
  async cleanupStaleCache(): Promise<{ cleaned: number; errors: number }> {
    console.log('🧹 [Central Products] Cleaning up stale cache entries...');
    
    const results = { cleaned: 0, errors: 0 };
    const staleSkus: string[] = [];
    
    try {
      // Check each cached product against backend
      for (const product of this.products) {
        try {
          const verified = await this.getProductWithFetch(product.sku);
          if (!verified) {
            // Product not in backend - mark as stale
            staleSkus.push(product.sku);
            console.log(`🗑️ Found stale product: ${product.sku}`);
          }
        } catch (error) {
          console.warn(`⚠️ Error verifying ${product.sku}:`, error);
          results.errors++;
        }
      }
      
      // Remove stale products from cache
      if (staleSkus.length > 0) {
        this.products = this.products.filter(p => !staleSkus.includes(p.sku));
        await setCachedProducts(this.products);
        eventBus.notify(this.products);
        results.cleaned = staleSkus.length;
        console.log(`✅ Cleaned ${staleSkus.length} stale products from cache`);
      } else {
        console.log('✅ No stale products found - cache is clean');
      }
      
    } catch (error) {
      console.error('❌ Error during cache cleanup:', error);
      results.errors++;
    }
    
    return results;
  }
  
  /**
   * Clear all products from memory and cache
   * DANGER: This removes all products from the local cache
   */
  async clearAll(): Promise<void> {
    console.log('🗑️ [Central Products] Clearing all products from cache...');
    
    try {
      // Clear in-memory products
      this.products = [];
      
      // Clear IndexedDB cache
      await invalidateCache();
      
      // Notify all subscribers
      eventBus.notify(this.products);
      
      console.log('✅ [Central Products] All products cleared from cache');
      
    } catch (error) {
      console.error('❌ [Central Products] Clear all error:', error);
      throw error;
    }
  }
  
  /**
   * Validate cache against backend and remove stale products
   * Use this if you suspect cache is out of sync
   */
  async validateCache(): Promise<void> {
    console.log('🔍 [Central Products] Validating cache against backend...');
    
    try {
      // Get fresh data from backend
      const backendProducts = await fetchProductsFromBackend();
      const backendSkus = new Set(backendProducts.map(p => p.sku));
      
      // Find products in cache that no longer exist in backend
      const staleProducts = this.products.filter(p => !backendSkus.has(p.sku));
      
      if (staleProducts.length > 0) {
        console.warn(`⚠️ [Central Products] Found ${staleProducts.length} stale products in cache:`, 
          staleProducts.map(p => p.sku));
        
        // Remove stale products
        this.products = backendProducts;
        await setCachedProducts(this.products);
        eventBus.notify(this.products);
        
        console.log(`✅ [Central Products] Cache validated and cleaned`);
      } else {
        console.log(`✅ [Central Products] Cache is valid (${this.products.length} products)`);
      }
    } catch (error) {
      console.error('❌ [Central Products] Cache validation failed:', error);
    }
  }
}

// ============================================================================
// SINGLETON EXPORT
// ============================================================================

export const centralProductService = new CentralProductService();

// ============================================================================
// CONVENIENCE EXPORTS FOR BACKWARDS COMPATIBILITY
// ============================================================================

/**
 * Get all products (async, loads from cache or backend)
 */
export async function getAllProducts(): Promise<CentralProduct[]> {
  await centralProductService.initialize();
  return centralProductService.getAllProducts();
}

/**
 * Get single product by SKU
 */
export async function getProduct(sku: string): Promise<CentralProduct | undefined> {
  await centralProductService.initialize();
  return centralProductService.getProduct(sku);
}

/**
 * Update product (updates everywhere automatically)
 */
export async function updateProduct(sku: string, updates: Partial<CentralProduct>): Promise<CentralProduct> {
  await centralProductService.initialize();
  return centralProductService.updateProduct(sku, updates);
}

/**
 * Create new product
 */
export async function createProduct(product: CentralProduct): Promise<CentralProduct> {
  await centralProductService.initialize();
  return centralProductService.createProduct(product);
}

/**
 * Find existing product by identifiers (UPC, ASIN, EAN, MFSKU)
 * Returns the existing product if found, undefined otherwise
 */
export async function findExistingProduct(product: Partial<CentralProduct>): Promise<CentralProduct | undefined> {
  await centralProductService.initialize();
  const allProducts = await centralProductService.getAllProducts();
  
  // Helper function to verify product exists in backend
  const verifyInBackend = async (candidateProduct: CentralProduct): Promise<CentralProduct | undefined> => {
    try {
      const verified = await centralProductService.getProductWithFetch(candidateProduct.sku);
      if (verified) {
        return verified;
      } else {
        // Product in cache but not in backend - it was deleted
        console.log(`⚠️ Product ${candidateProduct.sku} found in cache but not in backend (stale cache)`);
        return undefined;
      }
    } catch (error) {
      console.warn(`⚠️ Error verifying product ${candidateProduct.sku}:`, error);
      return undefined;
    }
  };
  
  // Check by UPC (most reliable)
  if (product.upc) {
    const byUpc = allProducts.find(p => p.upc && p.upc === product.upc);
    if (byUpc) {
      console.log('🔍 Found existing product by UPC:', byUpc.sku);
      const verified = await verifyInBackend(byUpc);
      if (verified) return verified;
    }
  }
  
  // Check by ASIN (for Amazon products)
  if (product.asin) {
    const byAsin = allProducts.find(p => p.asin && p.asin === product.asin);
    if (byAsin) {
      console.log('🔍 Found existing product by ASIN:', byAsin.sku);
      const verified = await verifyInBackend(byAsin);
      if (verified) return verified;
    }
  }
  
  // Check by EAN
  if (product.ean) {
    const byEan = allProducts.find(p => p.ean && p.ean === product.ean);
    if (byEan) {
      console.log('🔍 Found existing product by EAN:', byEan.sku);
      const verified = await verifyInBackend(byEan);
      if (verified) return verified;
    }
  }
  
  // Check by MFSKU (manufacturer SKU) + brand
  if (product.mfrSku && product.brand) {
    const byMfrSku = allProducts.find(p => 
      p.mfrSku && p.mfrSku === product.mfrSku && 
      p.brand === product.brand
    );
    if (byMfrSku) {
      console.log('🔍 Found existing product by MFSKU + Brand:', byMfrSku.sku);
      const verified = await verifyInBackend(byMfrSku);
      if (verified) return verified;
    }
  }
  
  // Check by exact title + brand (case insensitive)
  if (product.title && product.brand) {
    const titleNormalized = product.title.toLowerCase().trim();
    const byTitle = allProducts.find(p => 
      p.title && p.title.toLowerCase().trim() === titleNormalized &&
      p.brand === product.brand
    );
    if (byTitle) {
      console.log('🔍 Found existing product by Title + Brand:', byTitle.sku);
      const verified = await verifyInBackend(byTitle);
      if (verified) return verified;
    }
  }
  
  return undefined;
}

/**
 * Create new product OR update existing one if duplicate found
 * This prevents creating duplicate drafts when importing products
 * 
 * @param product - Product to create or update
 * @param options - Configuration options
 * @returns Created or updated product
 */
export async function createOrUpdateProduct(
  product: CentralProduct,
  options: {
    updateIfExists?: boolean; // Default: true
    mergeStrategy?: 'prefer_new' | 'prefer_existing' | 'fill_missing'; // Default: 'fill_missing'
    forceCreate?: boolean; // Skip duplicate check and force create (default: false)
  } = {}
): Promise<{ 
  product: CentralProduct; 
  wasUpdated: boolean; 
  existingProduct?: CentralProduct;
}> {
  const {
    updateIfExists = true,
    mergeStrategy = 'fill_missing',
    forceCreate = false
  } = options;
  
  await centralProductService.initialize();
  
  // Skip duplicate check if forceCreate is true
  if (forceCreate) {
    const newProduct = await centralProductService.createProduct(product);
    return { product: newProduct, wasUpdated: false };
  }
  
  // Check for existing product
  const existingProduct = await findExistingProduct(product);
  
  if (!existingProduct) {
    // No duplicate found, create new product
    console.log('✨ No existing product found, creating new product');
    const newProduct = await centralProductService.createProduct(product);
    return { product: newProduct, wasUpdated: false };
  }
  
  console.log(`🔄 Found existing product: ${existingProduct.sku}`);
  console.log(`   Existing status: ${existingProduct.productStatus || 'unknown'}`);
  console.log(`   New data status: ${product.productStatus || 'unknown'}`);
  
  if (!updateIfExists) {
    console.log('⚠️ Duplicate found but updateIfExists=false, returning existing product');
    return { product: existingProduct, wasUpdated: false, existingProduct };
  }
  
  // Merge the data based on strategy
  let mergedData: Partial<CentralProduct> = {};
  
  if (mergeStrategy === 'prefer_new') {
    // Prefer all new data
    mergedData = { ...product };
  } else if (mergeStrategy === 'prefer_existing') {
    // Only update missing fields
    mergedData = { ...product };
    Object.keys(existingProduct).forEach(key => {
      const k = key as keyof CentralProduct;
      if (existingProduct[k] !== undefined && existingProduct[k] !== null && existingProduct[k] !== '') {
        (mergedData as any)[k] = existingProduct[k];
      }
    });
  } else {
    // 'fill_missing' - Fill in missing fields from new data
    mergedData = { ...existingProduct };
    
    // Fields to potentially update from new data
    const fieldsToCheck: (keyof CentralProduct)[] = [
      'title', 'description', 'mfrSku', 'upc', 'ean', 'asin', 'fnSku',
      'price', 'cogs', 'msrp', 'listPrice', 'salePrice',
      'category', 'subcategory', 'weight', 'dimensions',
      'images', 'mainImage', 'supplier', 'leadTime', 'minOrderQty',
      'variations' // ✅ Include variations in the merge check
    ];
    
    fieldsToCheck.forEach(field => {
      const existingValue = existingProduct[field];
      const newValue = product[field];
      
      // If existing doesn't have value but new does, use new value
      if ((existingValue === undefined || existingValue === null || existingValue === '' || 
          (Array.isArray(existingValue) && existingValue.length === 0)) &&
          newValue !== undefined && newValue !== null && newValue !== '') {
        (mergedData as any)[field] = newValue;
        console.log(`   📝 Filling missing field: ${field}`);
      }
    });
    
    // Special handling for arrays - merge unique values
    if (Array.isArray(product.images) && product.images.length > 0) {
      const existingImages = existingProduct.images || [];
      const allImages = [...existingImages, ...product.images];
      mergedData.images = Array.from(new Set(allImages));
    }
    
    if (Array.isArray(product.marketplaces) && product.marketplaces.length > 0) {
      const existingMarketplaces = existingProduct.marketplaces || [];
      const allMarketplaces = [...existingMarketplaces, ...product.marketplaces];
      mergedData.marketplaces = Array.from(new Set(allMarketplaces));
    }
    
    if (Array.isArray(product.regions) && product.regions.length > 0) {
      const existingRegions = existingProduct.regions || [];
      const allRegions = [...existingRegions, ...product.regions];
      mergedData.regions = Array.from(new Set(allRegions));
    }
    
    // ✅ Special handling for variations - prefer new variations if provided
    if (Array.isArray(product.variations) && product.variations.length > 0) {
      console.log(`   📦 Updating variations: ${product.variations.length} variations`);
      mergedData.variations = product.variations;
    } else if (!product.variations && existingProduct.variations) {
      // Keep existing variations if no new variations provided
      mergedData.variations = existingProduct.variations;
    }
    
    // If new product has better status, upgrade
    const statusPriority: Record<string, number> = {
      'live': 5,
      'approved': 4,
      'under_review': 3,
      'pending': 2,
      'draft': 1,
      'rejected': 0
    };
    
    const existingStatusPriority = statusPriority[existingProduct.productStatus || 'draft'] || 1;
    const newStatusPriority = statusPriority[product.productStatus || 'draft'] || 1;
    
    if (newStatusPriority > existingStatusPriority) {
      mergedData.productStatus = product.productStatus;
      console.log(`   ⬆️ Upgrading status: ${existingProduct.productStatus} → ${product.productStatus}`);
    }
  }
  
  // Update the existing product
  console.log(`💾 Updating existing product ${existingProduct.sku} with merged data`);
  
  try {
    const updatedProduct = await centralProductService.updateProduct(existingProduct.sku, mergedData);
    return { product: updatedProduct, wasUpdated: true, existingProduct };
  } catch (updateError) {
    // If update fails because product was deleted from backend, create it instead
    if (updateError instanceof Error && updateError.message.includes('not found')) {
      console.log(`⚠️ Product ${existingProduct.sku} not found in backend, creating as new product instead`);
      
      // Use the merged data with the original SKU
      const productToCreate = {
        ...mergedData,
        sku: existingProduct.sku // Keep the existing SKU
      } as CentralProduct;
      
      const newProduct = await centralProductService.createProduct(productToCreate);
      return { product: newProduct, wasUpdated: false }; // Technically created, not updated
    }
    
    // Re-throw other errors
    throw updateError;
  }
}

/**
 * Subscribe to product changes
 */
export function subscribeToProducts(listener: ProductChangeListener): () => void {
  return centralProductService.subscribe(listener);
}

/**
 * Clean up stale cache (products in cache but not in backend)
 * Useful for fixing sync issues
 */
export async function cleanupStaleCache(): Promise<{ cleaned: number; errors: number }> {
  await centralProductService.initialize();
  return centralProductService.cleanupStaleCache();
}

/**
 * Invalidate cache and reload from backend
 */
export async function invalidateAndReload(): Promise<void> {
  await centralProductService.invalidateAndReload();
}
