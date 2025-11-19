import { skuHierarchyService, GlobalSKU, RegionalSKU, MarketplaceID } from './skuHierarchyService';
import { toast } from 'sonner@2.0.3';

export interface ProductHierarchyData {
  // Product Info
  name: string;
  mfnsku: string; // This becomes the MFSKU in hierarchy
  websiteLink?: string;
  retailPrice: number;
  description?: string;
  images?: string[];
  complianceDocs?: string[];
  
  // Hierarchy Info
  globalSku?: string;
  regionalSku?: string;
  region?: string;
  packSize?: string;
  bundleType?: string;
  
  // Marketplace Info
  marketplace?: 'Amazon' | 'Walmart' | 'eBay' | 'TikTok' | 'Other';
  marketplaceId?: string; // ASIN, Item ID, etc.
  marketplaceTitle?: string;
  marketplaceUrl?: string;
  fulfillmentType?: 'FBA' | 'FBM' | 'WFS' | 'SFP' | 'Other';
  
  // Availability
  availableMarketplaces?: string[];
  availableCountries?: string[];
  
  // Initial Inventory
  quantity?: number;
  price?: number;
  
  // Metadata
  brandId?: string;
  brandName?: string;
  createdFrom?: 'manual-entry' | 'csv-import';
}

export interface HierarchySyncResult {
  success: boolean;
  globalSku?: string;
  regionalSku?: string;
  mfsku?: string;
  marketplaceSkuId?: string;
  errors?: string[];
  warnings?: string[];
}

/**
 * Product Hierarchy Sync Service
 * Handles creation and linking of products to the 6-level hierarchy:
 * Global SKU → Regional SKU → MFSKU → Marketplace → Marketplace Identifier → Individual SKUs
 */
class ProductHierarchySyncService {
  
  /**
   * Sync a product to the hierarchy
   * Auto-creates missing levels and links the product
   */
  async syncProduct(product: ProductHierarchyData): Promise<HierarchySyncResult> {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    try {
      // Validate required fields
      if (!product.name || !product.mfnsku) {
        errors.push('Product name and MFNSKU are required');
        return { success: false, errors };
      }
      
      // Step 1: Determine or create Global SKU
      const globalSkuCode = product.globalSku || this.generateGlobalSku(product);
      
      // Step 2: Get or create Global SKU hierarchy
      let hierarchy = await this.getOrCreateGlobalSku(globalSkuCode, product);
      
      // Step 3: Determine or create Regional SKU
      const regionalSkuCode = product.regionalSku || this.generateRegionalSku(product, globalSkuCode);
      const regionalSku = await this.getOrCreateRegionalSku(hierarchy, regionalSkuCode, product);
      
      // Step 4: Add MFSKU to regional SKU (or update if exists)
      await this.addOrUpdateMfsku(regionalSku, product);
      
      // Step 5: If marketplace info provided, add marketplace listing
      if (product.marketplace && product.marketplaceId) {
        await this.addMarketplaceListing(regionalSku, product);
      }
      
      // Step 6: Save updated hierarchy
      hierarchy.totalQuantity = skuHierarchyService.calculateTotalQuantity(hierarchy);
      const saveResult = await skuHierarchyService.saveHierarchy(hierarchy);
      
      if (!saveResult.success) {
        errors.push(saveResult.error || 'Failed to save hierarchy');
        return { success: false, errors };
      }
      
      console.log(`✅ Product synced to hierarchy: ${product.name}`);
      console.log(`   Global SKU: ${globalSkuCode}`);
      console.log(`   Regional SKU: ${regionalSkuCode}`);
      console.log(`   MFSKU: ${product.mfnsku}`);
      
      return {
        success: true,
        globalSku: globalSkuCode,
        regionalSku: regionalSkuCode,
        mfsku: product.mfnsku,
        warnings: warnings.length > 0 ? warnings : undefined
      };
      
    } catch (error) {
      console.error('Product hierarchy sync error:', error);
      errors.push(error.message || 'Unknown error during sync');
      return { success: false, errors };
    }
  }
  
  /**
   * Batch sync multiple products
   * Returns results for each product
   */
  async syncProducts(products: ProductHierarchyData[]): Promise<HierarchySyncResult[]> {
    const results: HierarchySyncResult[] = [];
    
    for (const product of products) {
      const result = await this.syncProduct(product);
      results.push(result);
    }
    
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;
    
    console.log(`📊 Batch sync complete: ${successCount} success, ${failureCount} failed`);
    
    return results;
  }
  
  /**
   * Generate Global SKU from product data
   */
  private generateGlobalSku(product: ProductHierarchyData): string {
    const brand = (product.brandName || 'BRAND').toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4);
    const name = product.name.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8);
    const timestamp = Date.now().toString().slice(-6);
    return `GLB-${brand}-${name}-${timestamp}`;
  }
  
  /**
   * Generate Regional SKU from Global SKU
   */
  private generateRegionalSku(product: ProductHierarchyData, globalSku: string): string {
    const region = (product.region || 'US').toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    return `${globalSku}-${region}-${timestamp}`;
  }
  
  /**
   * Get existing or create new Global SKU hierarchy
   */
  private async getOrCreateGlobalSku(sku: string, product: ProductHierarchyData): Promise<GlobalSKU> {
    // Try to get existing
    const result = await skuHierarchyService.getHierarchy(sku);
    
    if (result.success && result.hierarchy) {
      return result.hierarchy;
    }
    
    // Create new Global SKU
    const newHierarchy: GlobalSKU = {
      id: `global_${Date.now()}`,
      sku: sku,
      title: product.name,
      brand: product.brandName || 'Unknown Brand',
      description: product.description || `Global SKU for ${product.name}`,
      mainImage: product.images?.[0] || '',
      totalQuantity: 0,
      regionalSkus: [],
      metadata: {
        availableMarketplaces: product.availableMarketplaces || [],
        availableCountries: product.availableCountries || [],
        websiteLink: product.websiteLink,
        retailPrice: product.retailPrice,
        complianceDocs: product.complianceDocs || [],
        createdFrom: product.createdFrom || 'manual-entry',
        brandId: product.brandId
      }
    };
    
    return newHierarchy;
  }
  
  /**
   * Get existing or create new Regional SKU
   */
  private async getOrCreateRegionalSku(
    hierarchy: GlobalSKU, 
    regionalSkuCode: string, 
    product: ProductHierarchyData
  ): Promise<RegionalSKU> {
    // Check if regional SKU exists
    let regionalSku = hierarchy.regionalSkus?.find(rs => rs.sku === regionalSkuCode);
    
    if (!regionalSku) {
      // Create new Regional SKU
      regionalSku = {
        id: `regional_${Date.now()}`,
        sku: regionalSkuCode,
        title: `${product.name} - ${product.region || 'US'}`,
        region: product.region || 'US',
        packSize: product.packSize,
        bundleType: product.bundleType,
        quantity: 0,
        notes: `Created from ${product.createdFrom || 'manual-entry'}`,
        marketplaceIds: []
      };
      
      if (!hierarchy.regionalSkus) {
        hierarchy.regionalSkus = [];
      }
      hierarchy.regionalSkus.push(regionalSku);
    }
    
    return regionalSku;
  }
  
  /**
   * Add or update MFSKU in Regional SKU
   * Note: MFSKUs are stored as MarketplaceIDs in the current structure
   */
  private async addOrUpdateMfsku(regionalSku: RegionalSKU, product: ProductHierarchyData): Promise<void> {
    if (!regionalSku.marketplaceIds) {
      regionalSku.marketplaceIds = [];
    }
    
    // For now, create a generic marketplace entry for the MFSKU
    // This can be enhanced later when specific marketplace info is added
    let mfskuEntry = regionalSku.marketplaceIds.find(m => m.marketplaceId === product.mfnsku);
    
    if (!mfskuEntry) {
      mfskuEntry = {
        id: `mfsku_${Date.now()}`,
        marketplace: 'Other',
        marketplaceId: product.mfnsku,
        title: product.name,
        url: product.websiteLink,
        status: 'Active',
        marketplaceSkus: []
      };
      regionalSku.marketplaceIds.push(mfskuEntry);
    } else {
      // Update existing
      mfskuEntry.title = product.name;
      if (product.websiteLink) {
        mfskuEntry.url = product.websiteLink;
      }
    }
  }
  
  /**
   * Add marketplace listing to the hierarchy
   */
  private async addMarketplaceListing(regionalSku: RegionalSKU, product: ProductHierarchyData): Promise<void> {
    if (!product.marketplace || !product.marketplaceId) return;
    
    if (!regionalSku.marketplaceIds) {
      regionalSku.marketplaceIds = [];
    }
    
    // Check if this marketplace ID already exists
    let marketplaceEntry = regionalSku.marketplaceIds.find(
      m => m.marketplace === product.marketplace && m.marketplaceId === product.marketplaceId
    );
    
    if (!marketplaceEntry) {
      marketplaceEntry = {
        id: `marketplace_${Date.now()}`,
        marketplace: product.marketplace,
        marketplaceId: product.marketplaceId,
        title: product.marketplaceTitle || product.name,
        url: product.marketplaceUrl,
        status: 'Active',
        marketplaceSkus: []
      };
      regionalSku.marketplaceIds.push(marketplaceEntry);
    }
    
    // Add individual SKU if quantity/price provided
    if (product.quantity !== undefined || product.price !== undefined) {
      const individualSku = {
        id: `sku_${Date.now()}`,
        sku: `${product.marketplaceId}-${product.fulfillmentType || 'FBM'}`,
        fulfillmentType: product.fulfillmentType || 'FBM',
        quantity: product.quantity || 0,
        price: product.price || product.retailPrice,
        notes: `Created from ${product.createdFrom || 'manual-entry'}`
      };
      
      marketplaceEntry.marketplaceSkus.push(individualSku);
    }
  }
  
  /**
   * Get all products in hierarchy (flattened view)
   */
  async getAllProductsFlat() {
    const result = await skuHierarchyService.getAllHierarchies();
    
    if (!result.success || !result.hierarchies) {
      return [];
    }
    
    const products: any[] = [];
    
    for (const hierarchy of result.hierarchies) {
      if (!hierarchy.regionalSkus) continue;
      
      for (const regional of hierarchy.regionalSkus) {
        if (!regional.marketplaceIds) continue;
        
        for (const marketplace of regional.marketplaceIds) {
          products.push({
            globalSku: hierarchy.sku,
            globalTitle: hierarchy.title,
            brand: hierarchy.brand,
            regionalSku: regional.sku,
            region: regional.region,
            marketplace: marketplace.marketplace,
            marketplaceId: marketplace.marketplaceId,
            title: marketplace.title,
            status: marketplace.status,
            skuCount: marketplace.marketplaceSkus?.length || 0,
            totalQuantity: marketplace.marketplaceSkus?.reduce((sum, s) => sum + s.quantity, 0) || 0
          });
        }
      }
    }
    
    return products;
  }
  
  /**
   * Check marketplace/country availability for a product
   */
  getProductAvailability(hierarchy: GlobalSKU): {
    marketplaces: string[];
    countries: string[];
    activeMarketplaces: string[];
  } {
    const metadata = hierarchy.metadata || {};
    const activeMarketplaces = new Set<string>();
    
    // Get actual active marketplaces from hierarchy
    if (hierarchy.regionalSkus) {
      for (const regional of hierarchy.regionalSkus) {
        if (regional.marketplaceIds) {
          for (const mp of regional.marketplaceIds) {
            if (mp.status === 'Active') {
              activeMarketplaces.add(mp.marketplace);
            }
          }
        }
      }
    }
    
    return {
      marketplaces: metadata.availableMarketplaces || [],
      countries: metadata.availableCountries || [],
      activeMarketplaces: Array.from(activeMarketplaces)
    };
  }
}

// Export singleton instance
export const productHierarchySync = new ProductHierarchySyncService();
