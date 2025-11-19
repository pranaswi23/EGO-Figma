/**
 * Brand-Hierarchy Sync Utility
 * 
 * Keeps brand product references in sync with the SKU Hierarchy Service.
 * Brands store simplified product references, while the hierarchy service
 * maintains the full 6-level product structure.
 */

import { skuHierarchyService, GlobalSKU } from './skuHierarchyService';

interface BrandProductReference {
  id: string;
  name: string;
  mfnsku: string;
  retailPrice: number;
  images: string[];
  status: 'draft' | 'pending' | 'approved' | 'rejected';
}

/**
 * Sync a brand's products to the hierarchy service
 * Creates hierarchy entries for products that don't have them
 */
export async function syncBrandProductsToHierarchy(
  brandId: string,
  brandName: string,
  products: BrandProductReference[]
): Promise<{ success: boolean; synced: number; errors: string[] }> {
  const errors: string[] = [];
  let synced = 0;

  for (const product of products) {
    try {
      // Check if hierarchy already exists
      const existingResult = await skuHierarchyService.getHierarchy(product.mfnsku);
      
      if (!existingResult.success || !existingResult.hierarchy) {
        // Create new hierarchy entry
        const newHierarchy: GlobalSKU = {
          id: `global-${product.id}`,
          sku: product.mfnsku,
          title: product.name,
          brand: brandName,
          description: '',
          mainImage: product.images[0] || '',
          totalQuantity: 0,
          regionalSkus: [],
          updatedAt: new Date().toISOString(),
          metadata: {
            brandId,
            status: product.status
          }
        };

        const saveResult = await skuHierarchyService.saveHierarchy(newHierarchy);
        
        if (saveResult.success) {
          synced++;
        } else {
          errors.push(`Failed to sync ${product.mfnsku}: ${saveResult.error}`);
        }
      } else {
        // Update brand reference in existing hierarchy if needed
        if (existingResult.hierarchy.brand !== brandName) {
          const updatedHierarchy = {
            ...existingResult.hierarchy,
            brand: brandName,
            updatedAt: new Date().toISOString()
          };
          
          await skuHierarchyService.saveHierarchy(updatedHierarchy);
          synced++;
        }
      }
    } catch (error) {
      errors.push(`Error syncing ${product.mfnsku}: ${error}`);
    }
  }

  return {
    success: errors.length === 0,
    synced,
    errors
  };
}

/**
 * Get all hierarchies for products belonging to a brand
 */
export async function getBrandProductHierarchies(
  brandId: string
): Promise<{ success: boolean; hierarchies: GlobalSKU[]; error?: string }> {
  try {
    const allResult = await skuHierarchyService.getAllHierarchies();
    
    if (!allResult.success) {
      return {
        success: false,
        hierarchies: [],
        error: allResult.error
      };
    }

    // Filter hierarchies by brand
    const brandHierarchies = allResult.hierarchies.filter(
      h => h.metadata?.brandId === brandId
    );

    return {
      success: true,
      hierarchies: brandHierarchies
    };
  } catch (error) {
    return {
      success: false,
      hierarchies: [],
      error: String(error)
    };
  }
}

/**
 * Remove brand association from hierarchy when product is removed from brand
 */
export async function removeBrandFromHierarchy(
  sku: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await skuHierarchyService.getHierarchy(sku);
    
    if (result.success && result.hierarchy) {
      const updatedHierarchy = {
        ...result.hierarchy,
        metadata: {
          ...result.hierarchy.metadata,
          brandId: undefined
        },
        updatedAt: new Date().toISOString()
      };
      
      return await skuHierarchyService.saveHierarchy(updatedHierarchy);
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Update brand name across all associated hierarchies
 */
export async function updateBrandNameInHierarchies(
  brandId: string,
  newBrandName: string
): Promise<{ success: boolean; updated: number; error?: string }> {
  try {
    const result = await getBrandProductHierarchies(brandId);
    
    if (!result.success) {
      return {
        success: false,
        updated: 0,
        error: result.error
      };
    }

    let updated = 0;

    for (const hierarchy of result.hierarchies) {
      const updatedHierarchy = {
        ...hierarchy,
        brand: newBrandName,
        updatedAt: new Date().toISOString()
      };

      const saveResult = await skuHierarchyService.saveHierarchy(updatedHierarchy);
      
      if (saveResult.success) {
        updated++;
      }
    }

    return {
      success: true,
      updated
    };
  } catch (error) {
    return {
      success: false,
      updated: 0,
      error: String(error)
    };
  }
}
