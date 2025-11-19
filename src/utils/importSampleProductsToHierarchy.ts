/**
 * Import Sample Products to SKU Hierarchy System
 * 
 * ⚠️ THIS FUNCTION IS FOR DEVELOPMENT/TESTING ONLY
 * 
 * This utility converts sample products to proper 6-level hierarchy format.
 * It is NOT called automatically and should only be used for:
 * - Development/testing
 * - Demonstrating the hierarchy structure
 * - Manual data seeding (never in production)
 * 
 * Production data should come from:
 * - Brand Onboarding interface
 * - Amazon Import functionality
 * - Direct API calls to Central Product Service
 */

import { SAMPLE_PRODUCTS } from './sampleProductData';
import { skuHierarchyService, GlobalSKU, RegionalSKU, MarketplaceID, MarketplaceSKU } from './skuHierarchyService';

/**
 * Convert sample products to SKU hierarchy format and import them
 * FOR DEVELOPMENT/TESTING ONLY - Not used in production
 */
export async function importSampleProductsToHierarchy(): Promise<void> {
  console.log('📦 Starting import of 16 sample products with ASIN values...');
  
  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const product of SAMPLE_PRODUCTS) {
    try {
      // Check if product already exists
      const existing = await skuHierarchyService.getHierarchy(product.sku);
      if (existing.success && existing.hierarchy) {
        console.log(`⏭️ Skipped: ${product.sku} - ${product.brand} (already exists)`);
        skipCount++;
        continue;
      }

      // Create the 6-level hierarchy structure
      const hierarchy: GlobalSKU = {
        id: `global-${product.sku}`,
        sku: product.sku,
        title: product.title,
        brand: product.brand,
        description: product.description || '',
        mainImage: product.image,
        totalQuantity: product.quantity,
        regionalSkus: [],
        metadata: {
          availableMarketplaces: product.marketplaces,
          availableCountries: product.regions,
          retailPrice: product.price,
          brandId: product.brand.toLowerCase().replace(/\s+/g, '-'),
          category: product.category,
          upc: product.upc,
          ean: product.ean,
          cogs: product.cogs,
          shippingCost: 0 // Free shipping for most products
        }
      };

      // Create regional SKUs for each region
      for (const region of product.regions) {
        const regionalSku: RegionalSKU = {
          id: `regional-${product.sku}-${region}`,
          sku: `${product.sku}-${region}`,
          title: product.title,
          region: region,
          quantity: product.quantity,
          marketplaceIds: []
        };

        // Create marketplace identifiers for each marketplace
        for (const marketplace of product.marketplaces) {
          const marketplaceId: MarketplaceID = {
            id: `mp-${product.sku}-${marketplace}`,
            marketplace: marketplace as 'Amazon' | 'Walmart' | 'eBay' | 'Other',
            marketplaceId: marketplace === 'Amazon' ? product.asin : 
                           marketplace === 'Walmart' ? `WM${product.sku.substring(0, 8)}` :
                           marketplace === 'eBay' ? `EB${product.sku.substring(0, 8)}` : product.sku,
            title: product.title,
            status: 'Active',
            marketplaceSkus: []
          };

          // Create marketplace SKUs (FBA, FBM variants)
          const fbaQuantity = Math.floor(product.quantity * 0.7);
          const fbmQuantity = product.quantity - fbaQuantity;

          // FBA SKU
          if (marketplace === 'Amazon' && fbaQuantity > 0) {
            marketplaceId.marketplaceSkus.push({
              id: `sku-${product.sku}-FBA`,
              sku: `${product.sku}-FBA`,
              fulfillmentType: 'FBA',
              quantity: fbaQuantity,
              price: product.price,
              notes: 'Fulfilled by Amazon'
            });
          }

          // FBM/WFS/Seller SKU
          if (fbmQuantity > 0) {
            const fulfillmentType = marketplace === 'Amazon' ? 'FBM' : 
                                  marketplace === 'Walmart' ? 'WFS' : 'Other';
            marketplaceId.marketplaceSkus.push({
              id: `sku-${product.sku}-${fulfillmentType}`,
              sku: `${product.sku}-${fulfillmentType}`,
              fulfillmentType: fulfillmentType as any,
              quantity: fbmQuantity,
              price: product.price,
              notes: `Seller fulfilled`
            });
          }

          regionalSku.marketplaceIds.push(marketplaceId);
        }

        hierarchy.regionalSkus.push(regionalSku);
      }

      // Save to hierarchy service
      const result = await skuHierarchyService.saveHierarchy(hierarchy);
      
      if (result.success) {
        console.log(`✅ Imported: ${product.sku} - ${product.brand} (ASIN: ${product.asin})`);
        successCount++;
      } else {
        console.error(`❌ Failed: ${product.sku} - ${result.error}`);
        errorCount++;
      }

      // Add a small delay to avoid overwhelming the API
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      console.error(`❌ Error importing ${product.sku}:`, error);
      errorCount++;
    }
  }

  console.log('\n📊 Import Summary:');
  console.log(`✅ Successfully imported: ${successCount}`);
  console.log(`⏭️ Skipped (already exist): ${skipCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📦 Total processed: ${successCount + skipCount + errorCount} / ${SAMPLE_PRODUCTS.length}`);
  
  if (successCount > 0) {
    console.log('\n🎉 Sample products with ASIN values are now in the inventory table!');
  }
}

/**
 * Clear all sample products from hierarchy (for testing)
 */
export async function clearSampleProducts(): Promise<void> {
  console.log('🗑️ Clearing sample products...');
  
  for (const product of SAMPLE_PRODUCTS) {
    try {
      await skuHierarchyService.deleteHierarchy(product.sku);
      console.log(`✅ Deleted: ${product.sku}`);
    } catch (error) {
      console.log(`⚠️ Could not delete ${product.sku}:`, error.message);
    }
  }
  
  console.log('✅ Sample products cleared!');
}