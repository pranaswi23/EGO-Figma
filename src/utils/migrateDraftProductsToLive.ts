/**
 * ONE-TIME MIGRATION UTILITY
 * Migrates all products with 'draft' status to 'live' status
 * 
 * This fixes the issue where products from brand onboarding were 
 * incorrectly showing as 'draft' with reduced opacity.
 */

import { centralProductService } from './centralProductService';

interface MigrationResult {
  success: boolean;
  totalProducts: number;
  draftProducts: number;
  updated: number;
  failed: number;
  errors: Array<{ sku: string; error: string }>;
}

/**
 * Migrate all draft products to live status
 */
export async function migrateDraftProductsToLive(): Promise<MigrationResult> {
  console.log('🔄 [Migration] Starting draft → live migration...');
  
  const result: MigrationResult = {
    success: false,
    totalProducts: 0,
    draftProducts: 0,
    updated: 0,
    failed: 0,
    errors: []
  };
  
  try {
    // Initialize and get all products
    await centralProductService.initialize();
    const allProducts = centralProductService.getAllProducts();
    
    result.totalProducts = allProducts.length;
    console.log(`📦 [Migration] Found ${result.totalProducts} total products`);
    
    // Filter for draft products
    const draftProducts = allProducts.filter(p => p.productStatus === 'draft');
    result.draftProducts = draftProducts.length;
    
    if (draftProducts.length === 0) {
      console.log('✅ [Migration] No draft products found - all products are already live!');
      result.success = true;
      return result;
    }
    
    console.log(`🔍 [Migration] Found ${draftProducts.length} draft products to migrate`);
    
    // Update each draft product to live
    for (const product of draftProducts) {
      try {
        console.log(`   Updating ${product.sku} from draft → live...`);
        
        await centralProductService.updateProduct(product.sku, {
          productStatus: 'live'
        });
        
        result.updated++;
        console.log(`   ✅ Updated ${product.sku}`);
        
      } catch (error) {
        console.error(`   ❌ Failed to update ${product.sku}:`, error);
        result.failed++;
        result.errors.push({
          sku: product.sku,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    
    console.log(`\n✅ [Migration] Complete!`);
    console.log(`   Total products: ${result.totalProducts}`);
    console.log(`   Draft products found: ${result.draftProducts}`);
    console.log(`   Successfully updated: ${result.updated}`);
    console.log(`   Failed: ${result.failed}`);
    
    if (result.errors.length > 0) {
      console.log(`\n❌ [Migration] Errors:`);
      result.errors.forEach(({ sku, error }) => {
        console.log(`   ${sku}: ${error}`);
      });
    }
    
    result.success = result.updated > 0 && result.failed === 0;
    
    // 🔄 CRITICAL: Force refresh to show updated data in UI
    if (result.updated > 0) {
      console.log(`\n🔄 [Migration] Refreshing product cache...`);
      await centralProductService.invalidateAndReload();
      console.log(`✅ [Migration] Cache refreshed - UI should now show updated products`);
    }
    
    return result;
    
  } catch (error) {
    console.error('❌ [Migration] Fatal error:', error);
    result.errors.push({
      sku: 'GLOBAL',
      error: error instanceof Error ? error.message : String(error)
    });
    return result;
  }
}

/**
 * Check how many draft products exist without updating them
 */
export async function checkDraftProducts(): Promise<{
  totalProducts: number;
  draftProducts: number;
  draftSkus: string[];
}> {
  await centralProductService.initialize();
  const allProducts = centralProductService.getAllProducts();
  const draftProducts = allProducts.filter(p => p.productStatus === 'draft');
  
  return {
    totalProducts: allProducts.length,
    draftProducts: draftProducts.length,
    draftSkus: draftProducts.map(p => p.sku)
  };
}
