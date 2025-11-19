/**
 * Global SKU Source of Truth - Master Product Data
 * 
 * ⚠️ IMPORTANT: GLOBAL_SKU_MASTER_DATA is now EMPTY by design
 * 
 * All product data is stored in and retrieved from the Central Product Service (centralProductService.ts)
 * which uses the multi-tenant Supabase backend with org_id-based RLS policies.
 * 
 * This file maintains the TypeScript interfaces for the 6-level hierarchy structure:
 * Global SKU → Regional SKU → MFSKU → Marketplace (Amazon/Walmart/eBay) → Marketplace Identifier (ASIN/Item ID/etc.) → Individual SKUs (FBA/FBM/WFS per identifier)
 * 
 * The interfaces are still used throughout the application, but the data source is now:
 * - Backend: Supabase KV store (accessed via skuHierarchyService)
 * - Frontend Cache: IndexedDB via Central Product Service
 */

export interface GlobalSKUMaster {
  id: string;
  globalSku: string;
  title: string;
  brand: string;
  description: string;
  category: string;
  mainImage: string;
  
  // Universal product specs (shared across all regions)
  specs: {
    dimensions?: { length: number; width: number; height: number; unit: string };
    weight?: { value: number; unit: string };
    color?: string;
    model?: string;
    manufacturer?: string;
  };
  
  // Regional variants
  regionalVariants: RegionalSKUVariant[];
  
  // Package/Bundle variants (also tied to global SKU)
  bundles?: BundleVariant[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface RegionalSKUVariant {
  id: string;
  regionalSku: string;
  region: 'us' | 'canada' | 'mexico' | 'uk-eu' | 'australia' | 'japan' | 'india' | 'korea' | 'philippines' | 'china' | 'global';
  regionName: string;
  title: string; // Region-specific title override (optional)
  
  // Region-specific data
  compliance?: {
    certifications?: string[];
    warnings?: string[];
    labels?: string[];
  };
  
  packaging?: {
    type?: string;
    manuals?: string[]; // Languages, documents
  };
  
  pricing?: {
    msrp?: number;
    currency?: string;
  };
  
  // Manufacturer SKUs for this regional variant
  mfskus: MFSKU[];
  
  // For backward compatibility with old structure
  marketplaceListings?: MarketplaceListing[];
}

export interface MFSKU {
  id: string;
  mfsku: string; // Manufacturer SKU - can be same or different across regions
  packSize?: string; // e.g., "Single", "2-Pack", "6-Pack"
  packQuantity?: number; // Units in the pack
  
  // Marketplace listings for this MFSKU
  marketplaceListings: MarketplaceListing[];
}

export interface MarketplaceListing {
  id: string;
  marketplace: 'Amazon' | 'Walmart' | 'eBay' | 'TikTok' | 'Rakuten' | 'Lazada' | 'Shopee' | 'JD' | 'Coupang' | 'Other';
  marketplaceId?: string; // For backward compatibility
  status?: string; // For backward compatibility
  url?: string; // For backward compatibility
  listingTitle?: string; // For backward compatibility
  bulletPoints?: string[]; // For backward compatibility
  description?: string; // For backward compatibility
  keywords?: string[]; // For backward compatibility
  images?: string[]; // For backward compatibility
  searchTerms?: string[]; // For backward compatibility
  marketplaceSkus?: MarketplaceSKU[]; // For backward compatibility
  createdAt?: string; // For backward compatibility
  updatedAt?: string; // For backward compatibility
  lastSyncedAt?: string; // For backward compatibility
  
  // Marketplace identifiers (e.g., multiple ASINs under same MFSKU)
  identifiers?: MarketplaceIdentifier[];
}

export interface MarketplaceIdentifier {
  id: string;
  identifierType: 'ASIN' | 'Item ID' | 'ePID' | 'SKU ID' | 'Product ID' | 'Other';
  identifierValue: string; // e.g., "B08N5WRTVS", "WM12345678", etc.
  status: 'Active' | 'Inactive' | 'Suppressed' | 'Draft';
  url?: string;
  
  // Marketplace-specific content
  listingTitle: string;
  bulletPoints?: string[];
  description?: string;
  keywords?: string[];
  images?: string[];
  
  // SEO & Marketing
  searchTerms?: string[];
  
  // Marketplace SKUs (FBA, FBM, different pack sizes, etc.)
  marketplaceSkus: MarketplaceSKU[];
  
  // Listing-specific data
  createdAt: string;
  updatedAt: string;
  lastSyncedAt?: string;
}

export interface MarketplaceSKU {
  id: string;
  sku: string; // The actual SKU used on the marketplace
  fulfillmentType: 'FBA' | 'FBM' | 'WFS' | 'SFP' | 'Seller' | 'Other';
  fnSku?: string; // Fulfillment Network SKU (for FBA)
  
  // Inventory
  quantity: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  
  // Pricing
  price: number;
  cogs?: number;
  
  // Performance
  sales?: number;
  salesRank?: number;
  
  // Status
  status: 'Available' | 'Out of stock' | 'Low Stock' | 'Reserved';
  condition: 'New' | 'Refurbished' | 'Used';
  
  // Notes
  notes?: string;
  
  // Warehouse location
  warehouseLocation?: string;
}

export interface BundleVariant {
  id: string;
  bundleSku: string;
  bundleType: '2-pack' | '4-pack' | '6-pack' | 'Bundle' | 'Multi-pack';
  title: string;
  description?: string;
  
  // Which regional variants does this bundle apply to?
  applicableRegions: string[];
  
  // What's included in the bundle
  components: {
    globalSku: string;
    quantity: number;
  }[];
  
  // Bundle-specific marketplace listings
  marketplaceListings: MarketplaceListing[];
}

/**
 * GLOBAL_SKU_MASTER_DATA - INTENTIONALLY EMPTY
 * 
 * This array is kept empty. All product data comes from:
 * 1. Central Product Service (centralProductService.ts) - Frontend IndexedDB cache
 * 2. SKU Hierarchy Service (skuHierarchyService.ts) - Backend Supabase KV store
 * 
 * DO NOT add data to this array. Use the proper services to add products.
 */
export const GLOBAL_SKU_MASTER_DATA: GlobalSKUMaster[] = [];

/**
 * Helper function to get regional variants for a specific region
 */
export function getRegionalVariantsForRegion(
  globalSkuData: GlobalSKUMaster[],
  region: string
): RegionalSKUVariant[] {
  if (region === 'global') {
    // Return all regional variants
    return globalSkuData.flatMap(gsku => gsku.regionalVariants);
  }
  
  return globalSkuData.flatMap(gsku => 
    gsku.regionalVariants.filter(rv => rv.region === region)
  );
}

/**
 * Get all marketplace SKUs for a region (flattened)
 */
export function getAllMarketplaceSKUsForRegion(
  globalSkuData: GlobalSKUMaster[],
  region: string
): any[] {
  const regionalVariants = getRegionalVariantsForRegion(globalSkuData, region);
  
  return regionalVariants.flatMap(rv =>
    (rv.marketplaceListings || []).flatMap(listing =>
      (listing.marketplaceSkus || []).map(msku => ({
        ...msku,
        globalSku: globalSkuData.find(g => g.regionalVariants.includes(rv))?.globalSku,
        regionalSku: rv.regionalSku,
        region: rv.region,
        regionName: rv.regionName,
        marketplace: listing.marketplace,
        marketplaceId: listing.marketplaceId,
        asin: listing.marketplace === 'Amazon' ? listing.marketplaceId : undefined,
        listingTitle: listing.listingTitle
      }))
    )
  );
}

/**
 * Convert global SKU data to inventory table format
 * Creates 6-level hierarchy: Global → Regional → MFSKU → Marketplace → Identifier → SKU
 */
export function transformGlobalSKUToInventoryItems(
  globalSkuData: GlobalSKUMaster[],
  selectedRegion?: string
): any[] {
  return globalSkuData.map(globalSku => {
    // Collect ALL regional variants (not filtered by region)
    const allRegionalVariants = globalSku.regionalVariants || [];
    
    const allVariations: any[] = [];
    const regionalChildren: any[] = [];
    
    // LEVEL 2: Regional SKU
    allRegionalVariants.forEach(rv => {
      // For backward compatibility with old data structure without MFSKU level
      const mfskuList = rv.mfskus || [
        {
          id: `mfsku-${rv.id}`,
          mfsku: rv.regionalSku + '-MF',
          packSize: 'Single',
          packQuantity: 1,
          marketplaceListings: rv.marketplaceListings || []
        }
      ];
      
      const mfskuChildren: any[] = [];
      
      // LEVEL 3: MFSKU
      mfskuList.forEach(mfsku => {
        // Group marketplace listings by marketplace
        const marketplaceGroups = new Map<string, any[]>();
        
        mfsku.marketplaceListings.forEach(listing => {
          // For backward compatibility - handle both old and new structure
          const identifiers = listing.identifiers || [
            {
              id: listing.id,
              identifierType: listing.marketplace === 'Amazon' ? 'ASIN' : 
                            listing.marketplace === 'Walmart' ? 'Item ID' : 
                            listing.marketplace === 'eBay' ? 'ePID' : 'Product ID',
              identifierValue: listing.marketplaceId || '',
              status: (listing.status as any) || 'Active',
              url: listing.url,
              listingTitle: listing.listingTitle || '',
              bulletPoints: listing.bulletPoints,
              description: listing.description,
              keywords: listing.keywords,
              images: listing.images,
              searchTerms: listing.searchTerms,
              marketplaceSkus: listing.marketplaceSkus || [],
              createdAt: listing.createdAt || new Date().toISOString(),
              updatedAt: listing.updatedAt || new Date().toISOString(),
              lastSyncedAt: listing.lastSyncedAt
            }
          ];
          
          if (!marketplaceGroups.has(listing.marketplace)) {
            marketplaceGroups.set(listing.marketplace, []);
          }
          
          marketplaceGroups.get(listing.marketplace)!.push({
            ...listing,
            identifiers
          });
        });
        
        // LEVEL 4: Marketplace (Amazon/Walmart/eBay/etc.)
        const marketplaceChildren: any[] = [];
        
        marketplaceGroups.forEach((listings, marketplace) => {
          const identifierChildren: any[] = [];
          
          // LEVEL 5: Marketplace Identifier (ASIN/Item ID/etc.)
          listings.forEach(listing => {
            const identifiers = listing.identifiers || [];
            
            identifiers.forEach((identifier: MarketplaceIdentifier) => {
              const skuChildren: any[] = [];
              
              // LEVEL 6: Individual SKUs (FBA/FBM/WFS)
              (identifier.marketplaceSkus || []).forEach(msku => {
                skuChildren.push({
                  id: `${identifier.id}-${msku.id}`, // Ensure unique ID by combining identifier + msku
                  sku: msku.sku,
                  title: `${msku.sku} (${msku.fulfillmentType})`,
                  image: globalSku.mainImage,
                  quantity: msku.quantity,
                  price: msku.price,
                  cogs: msku.cogs,
                  sales: msku.sales,
                  status: msku.status,
                  fulfillmentType: msku.fulfillmentType,
                  fnSku: msku.fnSku,
                  reorderPoint: msku.reorderPoint,
                  reorderQuantity: msku.reorderQuantity,
                  salesRank: msku.salesRank,
                  condition: msku.condition,
                  notes: msku.notes,
                  warehouseLocation: msku.warehouseLocation,
                  hierarchyLevel: 'sku',
                  hierarchyPath: `${globalSku.globalSku} > ${rv.regionalSku} > ${mfsku.mfsku} > ${marketplace} > ${identifier.identifierValue} > ${msku.sku}`,
                  isChild: true,
                  isLeaf: true
                });
              });
              
              // Add identifier as variation
              identifierChildren.push({
                id: identifier.id,
                sku: identifier.identifierValue,
                title: identifier.listingTitle,
                image: (identifier.images && identifier.images[0]) || globalSku.mainImage,
                quantity: (identifier.marketplaceSkus || []).reduce((sum, msku) => sum + msku.quantity, 0),
                price: (identifier.marketplaceSkus || [])[0]?.price || 0,
                identifierType: identifier.identifierType,
                identifierValue: identifier.identifierValue,
                status: identifier.status,
                url: identifier.url,
                bulletPoints: identifier.bulletPoints,
                description: identifier.description,
                keywords: identifier.keywords,
                searchTerms: identifier.searchTerms,
                lastSyncedAt: identifier.lastSyncedAt,
                variations: skuChildren,
                hierarchyLevel: 'identifier',
                hierarchyPath: `${globalSku.globalSku} > ${rv.regionalSku} > ${mfsku.mfsku} > ${marketplace} > ${identifier.identifierValue}`,
                isChild: true
              });
            });
          });
          
          // Add marketplace as variation
          const totalQuantity = identifierChildren.reduce((sum, child) => sum + child.quantity, 0);
          
          marketplaceChildren.push({
            id: `marketplace-${marketplace}-${mfsku.id}`,
            sku: `${mfsku.mfsku}-${marketplace}`,
            title: `${marketplace} Listings`,
            image: globalSku.mainImage,
            quantity: totalQuantity,
            marketplace: marketplace,
            variations: identifierChildren,
            hierarchyLevel: 'marketplace',
            hierarchyPath: `${globalSku.globalSku} > ${rv.regionalSku} > ${mfsku.mfsku} > ${marketplace}`,
            isChild: true
          });
        });
        
        // Add MFSKU as variation
        const mfskuTotalQuantity = marketplaceChildren.reduce((sum, child) => sum + child.quantity, 0);
        
        mfskuChildren.push({
          id: mfsku.id,
          sku: mfsku.mfsku,
          title: mfsku.packSize ? `${mfsku.mfsku} (${mfsku.packSize})` : mfsku.mfsku,
          image: globalSku.mainImage,
          quantity: mfskuTotalQuantity,
          packSize: mfsku.packSize,
          packQuantity: mfsku.packQuantity,
          variations: marketplaceChildren,
          hierarchyLevel: 'mfsku',
          hierarchyPath: `${globalSku.globalSku} > ${rv.regionalSku} > ${mfsku.mfsku}`,
          isChild: true
        });
      });
      
      // Add regional variant as child
      const regionalTotalQuantity = mfskuChildren.reduce((sum, child) => sum + child.quantity, 0);
      
      regionalChildren.push({
        id: rv.id,
        sku: rv.regionalSku,
        title: `${rv.title || globalSku.title} (${rv.regionName})`,
        image: globalSku.mainImage,
        quantity: regionalTotalQuantity,
        price: rv.pricing?.msrp,
        region: rv.region,
        regionName: rv.regionName,
        compliance: rv.compliance,
        packaging: rv.packaging,
        pricing: rv.pricing,
        variations: mfskuChildren,
        hierarchyLevel: 'regional',
        hierarchyPath: `${globalSku.globalSku} > ${rv.regionalSku}`,
        isChild: true,
        isRegionalVariant: true
      });
    });
    
    // Calculate total quantity across all regional variants
    const totalQuantity = regionalChildren.reduce((sum, child) => sum + child.quantity, 0);
    
    // Return Global SKU as parent with regional children
    return {
      id: globalSku.id,
      sku: globalSku.globalSku,
      title: globalSku.title,
      image: globalSku.mainImage,
      description: globalSku.description,
      category: globalSku.category,
      brand: globalSku.brand,
      quantity: totalQuantity,
      specs: globalSku.specs,
      bundles: globalSku.bundles,
      regionalChildren,
      hierarchyLevel: 'global',
      hierarchyPath: globalSku.globalSku,
      isGlobalParent: true,
      createdAt: globalSku.createdAt,
      updatedAt: globalSku.updatedAt,
      createdBy: globalSku.createdBy
    };
  });
}
