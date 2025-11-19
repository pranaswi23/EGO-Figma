import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;

/**
 * SKU Hierarchy Data Types
 */

export interface MarketplaceSKU {
  id: string;
  sku: string;
  fulfillmentType: 'FBA' | 'FBM' | 'WFS' | 'SFP' | 'Other';
  quantity: number;
  price: number;
  notes?: string;
}

export interface MarketplaceID {
  id: string;
  marketplace: 'Amazon' | 'Walmart' | 'eBay' | 'Other';
  marketplaceId: string; // ASIN, Item ID, etc.
  title: string;
  url?: string;
  status: 'Active' | 'Inactive';
  marketplaceSkus: MarketplaceSKU[];
}

export interface RegionalSKU {
  id: string;
  sku: string; // MFSKU
  title: string;
  region?: string;
  packSize?: string;
  bundleType?: string;
  quantity: number;
  notes?: string;
  marketplaceIds: MarketplaceID[];
}

export interface GlobalSKU {
  id: string;
  sku: string;
  title: string;
  brand: string;
  description?: string;
  mainImage?: string;
  totalQuantity: number;
  regionalSkus: RegionalSKU[];
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  metadata?: {
    availableMarketplaces?: string[];
    availableCountries?: string[];
    websiteLink?: string;
    retailPrice?: number;
    complianceDocs?: string[];
    createdFrom?: string;
    brandId?: string;
    category?: string;
    upc?: string;
    ean?: string;
    cogs?: number; // Cost of Goods Sold
    shippingCost?: number;
    [key: string]: any;
  };
}

/**
 * SKU Hierarchy Service
 */
class SKUHierarchyService {
  private headers: HeadersInit;
  private readonly LOCAL_STORAGE_KEY = 'epic_global_sku_hierarchies';

  constructor() {
    this.headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    };
  }

  /**
   * Get hierarchies from local storage
   */
  private getLocalHierarchies(): GlobalSKU[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(this.LOCAL_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading local hierarchies:', error);
      return [];
    }
  }

  /**
   * Save hierarchies to local storage
   */
  private saveLocalHierarchies(hierarchies: GlobalSKU[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(hierarchies));
    } catch (error) {
      console.error('Error saving local hierarchies:', error);
    }
  }

  /**
   * Create or update SKU hierarchy
   */
  async saveHierarchy(hierarchy: GlobalSKU): Promise<{ success: boolean; hierarchy?: GlobalSKU; error?: string }> {
    try {
      // Try to save to API first
      const response = await fetch(`${API_BASE}/sku-hierarchy`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(hierarchy)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save SKU hierarchy');
      }

      // ✅ OPTION 1: Attach hierarchy data to product
      await this.attachHierarchyToProduct(hierarchy);

      return data;
    } catch (error) {
      console.warn('API save failed, using local storage fallback:', error);
      
      // Fallback to local storage
      const hierarchies = this.getLocalHierarchies();
      const existingIndex = hierarchies.findIndex(h => h.sku === hierarchy.sku);
      
      if (existingIndex >= 0) {
        hierarchies[existingIndex] = hierarchy;
      } else {
        hierarchies.push(hierarchy);
      }
      
      this.saveLocalHierarchies(hierarchies);
      
      // ✅ OPTION 1: Attach hierarchy data to product (even in fallback mode)
      await this.attachHierarchyToProduct(hierarchy);
      
      return { success: true, hierarchy };
    }
  }

  /**
   * Attach hierarchy data to the corresponding product in Central Product Service
   * This implements Option 1: storing hierarchy with the product
   */
  private async attachHierarchyToProduct(hierarchy: GlobalSKU): Promise<void> {
    try {
      const { centralProductService } = await import('./centralProductService');
      
      // Find the product by SKU (Global SKU)
      const product = await centralProductService.getProduct(hierarchy.sku);
      
      if (product) {
        // Attach the hierarchy data to the product
        await centralProductService.updateProduct(hierarchy.sku, {
          _hierarchyData: hierarchy
        });
        
        console.log(`✅ Attached hierarchy data to product: ${hierarchy.sku}`);
      }
      // Note: It's normal for hierarchies to be created before products during brand onboarding
      // So we don't log a warning if the product doesn't exist yet
    } catch (error) {
      // Only log actual errors (not "product not found" which is expected)
      if (error.message && !error.message.includes('not found')) {
        console.error('Error attaching hierarchy to product:', error);
      }
      // Don't throw - we don't want to fail the hierarchy save if product attachment fails
    }
  }

  /**
   * Get SKU hierarchy by global SKU
   */
  async getHierarchy(sku: string): Promise<{ success: boolean; hierarchy?: GlobalSKU; error?: string }> {
    try {
      // Try to get from API first
      const response = await fetch(`${API_BASE}/sku-hierarchy/${encodeURIComponent(sku)}`, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();

      if (!response.ok) {
        // If it's a 404, it's expected (hierarchy doesn't exist yet)
        // Don't treat this as an error - just return not found
        if (response.status === 404) {
          // Check local storage as fallback
          const hierarchies = this.getLocalHierarchies();
          const hierarchy = hierarchies.find(h => h.sku === sku);
          
          if (hierarchy) {
            return { success: true, hierarchy };
          }
          
          // Not found in API or local storage - this is OK, hierarchy may not exist yet
          return { success: false, error: `SKU hierarchy not found: ${sku}` };
        }
        
        // For other errors (500, etc.), throw to be caught below
        throw new Error(data.error || 'Failed to get SKU hierarchy');
      }

      return data;
    } catch (error) {
      // Fallback to local storage
      const hierarchies = this.getLocalHierarchies();
      const hierarchy = hierarchies.find(h => h.sku === sku);
      
      if (hierarchy) {
        return { success: true, hierarchy };
      }
      
      // Only log errors for actual failures (network errors, server errors)
      // Don't log when hierarchy simply doesn't exist (expected case)
      if (error.message && !error.message.includes('404')) {
        console.error('Get SKU hierarchy error:', error);
      }
      
      return { success: false, error: `SKU hierarchy not found: ${sku}` };
    }
  }

  /**
   * Get all SKU hierarchies for organization
   */
  async getAllHierarchies(): Promise<{ success: boolean; hierarchies?: GlobalSKU[]; count?: number; error?: string }> {
    try {
      // Try to get from API first
      const response = await fetch(`${API_BASE}/sku-hierarchy`, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get SKU hierarchies');
      }

      return data;
    } catch (error) {
      console.warn('API get all failed, using local storage fallback:', error);
      
      // Fallback to local storage
      const hierarchies = this.getLocalHierarchies();
      return { 
        success: true, 
        hierarchies, 
        count: hierarchies.length 
      };
    }
  }

  /**
   * Delete SKU hierarchy
   */
  async deleteHierarchy(sku: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      // Try to delete from API first
      const response = await fetch(`${API_BASE}/sku-hierarchy/${encodeURIComponent(sku)}`, {
        method: 'DELETE',
        headers: this.headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete SKU hierarchy');
      }

      return data;
    } catch (error) {
      console.warn('API delete failed, using local storage fallback:', error);
      
      // Fallback to local storage
      const hierarchies = this.getLocalHierarchies();
      const filtered = hierarchies.filter(h => h.sku !== sku);
      
      if (filtered.length === hierarchies.length) {
        return { success: false, error: `SKU hierarchy not found: ${sku}` };
      }
      
      this.saveLocalHierarchies(filtered);
      
      return { success: true, message: 'SKU hierarchy deleted successfully' };
    }
  }

  /**
   * Calculate total quantity from hierarchy
   */
  calculateTotalQuantity(hierarchy: GlobalSKU): number {
    let total = 0;
    
    if (hierarchy.regionalSkus) {
      hierarchy.regionalSkus.forEach(regional => {
        if (regional.marketplaceIds) {
          regional.marketplaceIds.forEach(marketplace => {
            if (marketplace.marketplaceSkus) {
              marketplace.marketplaceSkus.forEach(msku => {
                total += msku.quantity || 0;
              });
            }
          });
        }
      });
    }
    
    return total;
  }

  /**
   * Find a marketplace SKU by its SKU string
   */
  findMarketplaceSKU(hierarchy: GlobalSKU, sku: string): MarketplaceSKU | null {
    if (!hierarchy.regionalSkus) return null;
    
    for (const regional of hierarchy.regionalSkus) {
      if (!regional.marketplaceIds) continue;
      
      for (const marketplace of regional.marketplaceIds) {
        if (!marketplace.marketplaceSkus) continue;
        
        const found = marketplace.marketplaceSkus.find(msku => msku.sku === sku);
        if (found) return found;
      }
    }
    
    return null;
  }

  /**
   * Get all marketplace SKUs from hierarchy (flattened)
   */
  getAllMarketplaceSKUs(hierarchy: GlobalSKU): MarketplaceSKU[] {
    const allSkus: MarketplaceSKU[] = [];
    
    if (hierarchy.regionalSkus) {
      hierarchy.regionalSkus.forEach(regional => {
        if (regional.marketplaceIds) {
          regional.marketplaceIds.forEach(marketplace => {
            if (marketplace.marketplaceSkus) {
              allSkus.push(...marketplace.marketplaceSkus);
            }
          });
        }
      });
    }
    
    return allSkus;
  }

  /**
   * Get all ASINs from hierarchy
   */
  getAllASINs(hierarchy: GlobalSKU): string[] {
    const asins: string[] = [];
    
    if (hierarchy.regionalSkus) {
      hierarchy.regionalSkus.forEach(regional => {
        if (regional.marketplaceIds) {
          regional.marketplaceIds.forEach(marketplace => {
            if (marketplace.marketplace === 'Amazon' && marketplace.marketplaceId) {
              asins.push(marketplace.marketplaceId);
            }
          });
        }
      });
    }
    
    return asins;
  }

  /**
   * Update quantity for a specific marketplace SKU
   */
  updateMarketplaceSKUQuantity(
    hierarchy: GlobalSKU,
    marketplaceSKU: string,
    newQuantity: number
  ): GlobalSKU {
    const updated = { ...hierarchy };
    
    if (updated.regionalSkus) {
      updated.regionalSkus = updated.regionalSkus.map(regional => ({
        ...regional,
        marketplaceIds: regional.marketplaceIds?.map(marketplace => ({
          ...marketplace,
          marketplaceSkus: marketplace.marketplaceSkus?.map(msku =>
            msku.sku === marketplaceSKU
              ? { ...msku, quantity: newQuantity }
              : msku
          )
        }))
      }));
    }
    
    // Recalculate total
    updated.totalQuantity = this.calculateTotalQuantity(updated);
    
    return updated;
  }
}

// Export singleton instance
export const skuHierarchyService = new SKUHierarchyService();