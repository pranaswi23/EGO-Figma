import { skuHierarchyService, GlobalSKU } from './skuHierarchyService';

/**
 * Transforms SKU Hierarchy data into inventory table variations format
 */

export interface InventoryVariation {
  id: string;
  sku: string;
  title: string;
  name: string;
  type: string;
  quantity: number;
  reorderPoint?: number;
  price: number;
  cogs?: number;
  sales?: number;
  status: 'Available' | 'Out of stock' | 'Low Stock';
  performance?: 'good' | 'poor';
  asin?: string;
  fnSku?: string;
  marketplaceId?: string;
  marketplace?: string;
  fulfillmentType?: string;
  marketplaces?: string[];
  regions?: string[];
  image?: string;
  regionalSku?: string;
  packSize?: string;
  bundleType?: string;
}

export interface InventoryProductWithHierarchy {
  id: string;
  image: string;
  title: string;
  sku: string;
  condition: string;
  status: 'Available' | 'Out of stock';
  quantity: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  caseQuantity?: number;
  sales: number;
  price: number;
  cogs?: number;
  shippingCost?: number;
  performance: 'good' | 'poor';
  marketplaces: string[];
  regions: string[];
  marketplaceFees?: Record<string, number>;
  grossMargin?: number;
  netProfit?: number;
  sellerAccountId?: string;
  brand: string;
  brandId?: string; // Brand ID for linking to brand system
  brandName?: string; // Alternative brand name field
  variations?: InventoryVariation[];
  hasHierarchy: boolean;
  globalSku?: string;
  mfsku?: string; // MFSKU (Regional SKU) - the first regional SKU in hierarchy
  allMfskus?: string[]; // All MFSKUs for this product (for bundles/different pack sizes)
  asin?: string; // Primary ASIN for Amazon products
  category?: string; // Product category
  upc?: string; // UPC code
  ean?: string; // EAN code
  _hierarchyData?: GlobalSKU; // Original hierarchy data for popover display
}

class HierarchyTransformer {
  /**
   * Convert GlobalSKU hierarchy to inventory product with variations
   */
  transformHierarchyToProduct(hierarchy: GlobalSKU): InventoryProductWithHierarchy {
    const variations: InventoryVariation[] = [];
    let totalQuantity = 0;
    let totalSales = 0;
    const allMarketplaces = new Set<string>();
    const allRegions = new Set<string>();
    let hasLowStock = false;
    let primaryAsin: string | undefined;

    // Iterate through the hierarchy to build variations
    hierarchy.regionalSkus?.forEach(regional => {
      if (regional.region) {
        allRegions.add(regional.region);
      }

      regional.marketplaceIds?.forEach(marketplace => {
        allMarketplaces.add(marketplace.marketplace);
        
        // Capture first Amazon ASIN for parent product
        if (marketplace.marketplace === 'Amazon' && marketplace.marketplaceId && !primaryAsin) {
          primaryAsin = marketplace.marketplaceId;
        }

        marketplace.marketplaceSkus?.forEach(msku => {
          const quantity = msku.quantity || 0;
          totalQuantity += quantity;
          
          // Check if this variation is low stock
          if (quantity < 10) hasLowStock = true;

          // Create variation object
          const variation: InventoryVariation = {
            id: msku.id || `${hierarchy.sku}-${msku.sku}`,
            sku: msku.sku,
            title: `${regional.title || hierarchy.title} - ${marketplace.marketplace} ${msku.fulfillmentType}`,
            name: `${marketplace.marketplace} ${msku.fulfillmentType}`,
            type: msku.fulfillmentType,
            quantity,
            price: msku.price || 0,
            cogs: hierarchy.metadata?.cogs || 0,
            status: quantity === 0 ? 'Out of stock' : (quantity < 10 ? 'Low Stock' : 'Available'),
            performance: 'good',
            sales: 0, // TODO: Get from analytics
            asin: marketplace.marketplace === 'Amazon' ? marketplace.marketplaceId : undefined,
            marketplaceId: marketplace.marketplaceId,
            marketplace: marketplace.marketplace,
            fulfillmentType: msku.fulfillmentType,
            marketplaces: [marketplace.marketplace],
            regions: regional.region ? [regional.region] : [],
            regionalSku: regional.sku,
            packSize: regional.packSize,
            bundleType: regional.bundleType,
            image: hierarchy.mainImage
          };

          variations.push(variation);
        });
      });
    });

    // Calculate aggregate price (average of all variation prices)
    const avgPrice = variations.length > 0
      ? variations.reduce((sum, v) => sum + v.price, 0) / variations.length
      : 0;

    // Get COGS and shipping cost from metadata
    const cogs = hierarchy.metadata?.cogs || 0;
    const shippingCost = hierarchy.metadata?.shippingCost || 0;
    
    // Calculate marketplace fees (assume 15% for Amazon, 12% for Walmart, 10% for eBay)
    const marketplaceFees: Record<string, number> = {};
    allMarketplaces.forEach(mp => {
      const feeRate = mp === 'Amazon' ? 0.15 : mp === 'Walmart' ? 0.12 : 0.10;
      marketplaceFees[mp] = avgPrice * feeRate;
    });
    
    // Calculate gross margin: ((Price - COGS - Fees) / Price) * 100
    const avgFee = Object.values(marketplaceFees).length > 0
      ? Object.values(marketplaceFees).reduce((sum, fee) => sum + fee, 0) / Object.values(marketplaceFees).length
      : 0;
    const grossMargin = avgPrice > 0 
      ? ((avgPrice - cogs - avgFee - shippingCost) / avgPrice) * 100
      : 0;
    
    // Calculate net profit: Price - COGS - Fees - Shipping
    const netProfit = avgPrice - cogs - avgFee - shippingCost;

    // Extract MFSKU data (Regional SKUs)
    const allMfskus = hierarchy.regionalSkus?.map(r => r.sku) || [];
    const primaryMfsku = allMfskus.length > 0 ? allMfskus[0] : undefined;

    // Build the main product object
    const product: InventoryProductWithHierarchy = {
      id: hierarchy.id || `hierarchy-${hierarchy.sku}`,
      image: hierarchy.mainImage || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      title: hierarchy.title,
      sku: hierarchy.sku,
      condition: 'New',
      status: totalQuantity === 0 ? 'Out of stock' : 'Available',
      quantity: totalQuantity,
      reorderPoint: 20, // TODO: Calculate from variations
      reorderQuantity: 50,
      caseQuantity: 1,
      sales: totalSales,
      price: avgPrice,
      cogs: cogs,
      shippingCost: shippingCost,
      performance: 'good',
      marketplaces: Array.from(allMarketplaces),
      regions: Array.from(allRegions),
      marketplaceFees: marketplaceFees,
      grossMargin: grossMargin,
      netProfit: netProfit,
      brand: hierarchy.brand,
      brandId: hierarchy.metadata?.brandId, // Include brandId from metadata
      variations,
      hasHierarchy: true,
      globalSku: hierarchy.sku,
      mfsku: primaryMfsku,
      allMfskus: allMfskus,
      _hierarchyData: hierarchy // Store original hierarchy data for popover
    };

    // Add primary ASIN to the product if available
    if (primaryAsin) {
      product.asin = primaryAsin;
    }
    
    // Add category from metadata if available
    if (hierarchy.metadata?.category) {
      product.category = hierarchy.metadata.category;
    }
    
    // Add UPC/EAN from metadata if available
    if (hierarchy.metadata?.upc) {
      product.upc = hierarchy.metadata.upc;
    }
    if (hierarchy.metadata?.ean) {
      product.ean = hierarchy.metadata.ean;
    }

    return product;
  }

  /**
   * Transform multiple hierarchies to products
   */
  transformHierarchiesToProducts(hierarchies: GlobalSKU[]): InventoryProductWithHierarchy[] {
    return hierarchies.map(h => this.transformHierarchyToProduct(h));
  }

  /**
   * Get all variations for a specific MFNSKU (Regional SKU)
   */
  getVariationsForMFNSKU(hierarchy: GlobalSKU, mfnsku: string): InventoryVariation[] {
    const variations: InventoryVariation[] = [];

    const regional = hierarchy.regionalSkus?.find(r => r.sku === mfnsku);
    if (!regional) return variations;

    regional.marketplaceIds?.forEach(marketplace => {
      marketplace.marketplaceSkus?.forEach(msku => {
        variations.push({
          id: msku.id || `${mfnsku}-${msku.sku}`,
          sku: msku.sku,
          title: `${regional.title || hierarchy.title} - ${marketplace.marketplace} ${msku.fulfillmentType}`,
          name: `${marketplace.marketplace} ${msku.fulfillmentType}`,
          type: msku.fulfillmentType,
          quantity: msku.quantity || 0,
          price: msku.price || 0,
          status: (msku.quantity || 0) === 0 ? 'Out of stock' : 'Available',
          performance: 'good',
          sales: 0,
          asin: marketplace.marketplace === 'Amazon' ? marketplace.marketplaceId : undefined,
          marketplaceId: marketplace.marketplaceId,
          marketplace: marketplace.marketplace,
          fulfillmentType: msku.fulfillmentType,
          marketplaces: [marketplace.marketplace],
          regions: regional.region ? [regional.region] : [],
          regionalSku: regional.sku,
          packSize: regional.packSize,
          bundleType: regional.bundleType
        });
      });
    });

    return variations;
  }

  /**
   * Get all Regional SKUs (MFNSKUs) for a Global SKU
   */
  getAllMFNSKUs(hierarchy: GlobalSKU): Array<{
    sku: string;
    title: string;
    region?: string;
    packSize?: string;
    bundleType?: string;
    quantity: number;
    variationCount: number;
  }> {
    return (hierarchy.regionalSkus || []).map(regional => {
      let totalQty = 0;
      let variationCount = 0;

      regional.marketplaceIds?.forEach(marketplace => {
        marketplace.marketplaceSkus?.forEach(msku => {
          totalQty += msku.quantity || 0;
          variationCount++;
        });
      });

      return {
        sku: regional.sku,
        title: regional.title,
        region: regional.region,
        packSize: regional.packSize,
        bundleType: regional.bundleType,
        quantity: totalQty,
        variationCount
      };
    });
  }

  /**
   * Find hierarchy by any SKU (Global, Regional, or Marketplace)
   */
  async findHierarchyBySKU(sku: string): Promise<GlobalSKU | null> {
    try {
      // First try as global SKU
      const direct = await skuHierarchyService.getHierarchy(sku);
      if (direct.success && direct.hierarchy) {
        return direct.hierarchy;
      }

      // If not found, search through all hierarchies
      const all = await skuHierarchyService.getAllHierarchies();
      if (!all.success || !all.hierarchies) return null;

      for (const hierarchy of all.hierarchies) {
        // Check regional SKUs
        const foundRegional = hierarchy.regionalSkus?.some(r => r.sku === sku);
        if (foundRegional) return hierarchy;

        // Check marketplace SKUs
        for (const regional of hierarchy.regionalSkus || []) {
          for (const marketplace of regional.marketplaceIds || []) {
            const foundMsku = marketplace.marketplaceSkus?.some(m => m.sku === sku);
            if (foundMsku) return hierarchy;
          }
        }
      }

      return null;
    } catch (error) {
      console.error('Find hierarchy by SKU error:', error);
      return null;
    }
  }
}

export const hierarchyTransformer = new HierarchyTransformer();