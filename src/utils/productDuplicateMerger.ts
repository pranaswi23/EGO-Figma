/**
 * PRODUCT DUPLICATE MERGER
 * 
 * Identifies and merges duplicate products, keeping the best data from each.
 * Particularly useful when draft products have better data than live products.
 */

import { centralProductService, CentralProduct, createOrUpdateProduct } from './centralProductService';

export interface DuplicateGroup {
  id: string;
  products: CentralProduct[];
  matchReason: string;
  bestProduct: CentralProduct;
  hasConflicts: boolean;
  conflicts: string[];
}

export interface MergeStrategy {
  preferDrafts: boolean; // If true, prefer data from draft products
  preferFieldsWith: 'most_data' | 'newest' | 'oldest'; // How to resolve conflicts
  requiredFields: string[]; // Fields that must match for products to be considered duplicates
}

/**
 * Find duplicate products based on multiple criteria
 */
export async function findDuplicates(): Promise<DuplicateGroup[]> {
  const products = await centralProductService.getAllProducts();
  const duplicateGroups: DuplicateGroup[] = [];
  const processed = new Set<string>();

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    
    if (processed.has(product.sku)) continue;
    
    const duplicates: CentralProduct[] = [product];
    processed.add(product.sku);

    // Find potential duplicates
    for (let j = i + 1; j < products.length; j++) {
      const candidate = products[j];
      
      if (processed.has(candidate.sku)) continue;

      const matchResult = areProductsDuplicates(product, candidate);
      
      if (matchResult.isDuplicate) {
        duplicates.push(candidate);
        processed.add(candidate.sku);
      }
    }

    // If we found duplicates, create a group
    if (duplicates.length > 1) {
      const group = analyzeDuplicateGroup(duplicates);
      duplicateGroups.push(group);
    }
  }

  return duplicateGroups;
}

/**
 * Check if two products are duplicates
 */
function areProductsDuplicates(p1: CentralProduct, p2: CentralProduct): { isDuplicate: boolean; reason: string } {
  // Same SKU = exact duplicate (shouldn't happen but check anyway)
  if (p1.sku === p2.sku) {
    return { isDuplicate: true, reason: 'Same SKU' };
  }

  // Same UPC (if both have it)
  if (p1.upc && p2.upc && p1.upc === p2.upc) {
    return { isDuplicate: true, reason: 'Same UPC' };
  }

  // Same ASIN (if both have it)
  if (p1.asin && p2.asin && p1.asin === p2.asin) {
    return { isDuplicate: true, reason: 'Same ASIN' };
  }

  // Same EAN (if both have it)
  if (p1.ean && p2.ean && p1.ean === p2.ean) {
    return { isDuplicate: true, reason: 'Same EAN' };
  }

  // Same MFSKU (manufacturer SKU) and brand
  if (p1.mfrSku && p2.mfrSku && p1.mfrSku === p2.mfrSku && p1.brand === p2.brand) {
    return { isDuplicate: true, reason: 'Same MFSKU & Brand' };
  }

  // Same title and brand (fuzzy match)
  const title1 = normalizeString(p1.title);
  const title2 = normalizeString(p2.title);
  const brand1 = normalizeString(p1.brand);
  const brand2 = normalizeString(p2.brand);
  
  if (title1 === title2 && brand1 === brand2) {
    return { isDuplicate: true, reason: 'Same Title & Brand' };
  }

  // Very similar titles (85%+ match) and same brand
  const similarity = calculateStringSimilarity(title1, title2);
  if (similarity >= 0.85 && brand1 === brand2) {
    return { isDuplicate: true, reason: `Similar Title (${Math.round(similarity * 100)}%) & Brand` };
  }

  return { isDuplicate: false, reason: '' };
}

/**
 * Analyze a group of duplicates to determine the best product and conflicts
 */
function analyzeDuplicateGroup(products: CentralProduct[]): DuplicateGroup {
  const matchReason = products.length > 1 ? 
    areProductsDuplicates(products[0], products[1]).reason : 
    'Unknown';

  // Score each product based on data completeness
  const scoredProducts = products.map(p => ({
    product: p,
    score: calculateDataQualityScore(p)
  }));

  // Sort by score (highest first)
  scoredProducts.sort((a, b) => b.score - a.score);
  
  const bestProduct = scoredProducts[0].product;

  // Identify conflicts (fields with different values across products)
  const conflicts = identifyConflicts(products);

  return {
    id: `dup_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    products,
    matchReason,
    bestProduct,
    hasConflicts: conflicts.length > 0,
    conflicts
  };
}

/**
 * Calculate data quality score for a product
 */
function calculateDataQualityScore(product: CentralProduct): number {
  let score = 0;

  // Essential fields (10 points each)
  if (product.title) score += 10;
  if (product.sku) score += 10;
  if (product.brand) score += 10;

  // Important identifiers (8 points each)
  if (product.upc) score += 8;
  if (product.ean) score += 8;
  if (product.asin) score += 8;
  if (product.mfrSku) score += 8;

  // Pricing (5 points each)
  if (product.price && product.price > 0) score += 5;
  if (product.cogs && product.cogs > 0) score += 5;
  if (product.msrp && product.msrp > 0) score += 5;

  // Images (5 points)
  if (product.images && product.images.length > 0) score += 5;
  if (product.mainImage) score += 3;

  // Physical attributes (3 points each)
  if (product.weight) score += 3;
  if (product.dimensions) score += 3;

  // Inventory (3 points)
  if (typeof product.quantity === 'number') score += 3;
  if (product.reorderPoint) score += 2;

  // Categories (2 points each)
  if (product.category) score += 2;
  if (product.subcategory) score += 2;

  // Description (5 points)
  if (product.description && product.description.length > 50) score += 5;

  // Marketplace data (3 points each)
  if (product.marketplaces && product.marketplaces.length > 0) score += 3;
  if (product.regions && product.regions.length > 0) score += 3;

  // Status bonus (prefer live over draft)
  if (product.productStatus === 'live') score += 5;
  else if (product.productStatus === 'approved') score += 3;
  else if (product.productStatus === 'pending') score += 1;

  return score;
}

/**
 * Identify fields that have different values across duplicate products
 */
function identifyConflicts(products: CentralProduct[]): string[] {
  const conflicts: Set<string> = new Set();
  const fields = [
    'title', 'mfrSku', 'upc', 'ean', 'asin', 'price', 'cogs', 'msrp',
    'quantity', 'reorderPoint', 'category', 'weight', 'productStatus'
  ];

  for (const field of fields) {
    const values = products
      .map(p => (p as any)[field])
      .filter(v => v !== undefined && v !== null && v !== '');
    
    const uniqueValues = new Set(values);
    
    // If we have more than one unique value, it's a conflict
    if (uniqueValues.size > 1) {
      conflicts.add(field);
    }
  }

  return Array.from(conflicts);
}

/**
 * Merge duplicate products, keeping the best data from each
 */
export async function mergeDuplicates(
  group: DuplicateGroup,
  strategy: MergeStrategy = { 
    preferDrafts: false, 
    preferFieldsWith: 'most_data',
    requiredFields: []
  }
): Promise<{ success: boolean; mergedProduct?: CentralProduct; error?: string }> {
  try {
    console.log(`🔄 Merging ${group.products.length} duplicate products...`);
    
    // Start with the best product as base
    let mergedProduct = { ...group.bestProduct };

    // Merge data from other products
    for (const product of group.products) {
      if (product.sku === mergedProduct.sku) continue;

      // Merge each field
      mergedProduct = mergeProductFields(mergedProduct, product, strategy);
    }

    // Update the best product with merged data
    console.log(`💾 Updating product ${mergedProduct.sku} with merged data...`);
    
    // Use createOrUpdateProduct to handle cases where product might not exist in backend
    const result = await createOrUpdateProduct(mergedProduct, {
      updateIfExists: true,
      mergeStrategy: 'prefer_new'
    });
    
    const updatedProduct = result.product;

    // Delete the duplicate products (keeping only the merged one)
    for (const product of group.products) {
      if (product.sku !== mergedProduct.sku) {
        console.log(`🗑️ Deleting duplicate product ${product.sku}...`);
        await centralProductService.deleteProduct(product.sku);
      }
    }

    console.log(`✅ Successfully merged ${group.products.length} products into ${mergedProduct.sku}`);
    
    return { success: true, mergedProduct: updatedProduct };
    
  } catch (error) {
    console.error('❌ Error merging duplicates:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Merge fields from two products, preferring the most complete data
 */
function mergeProductFields(
  base: CentralProduct,
  source: CentralProduct,
  strategy: MergeStrategy
): CentralProduct {
  const merged = { ...base };

  // Fields to merge
  const fields: (keyof CentralProduct)[] = [
    'title', 'description', 'mfrSku', 'upc', 'ean', 'asin', 'fnSku',
    'price', 'cogs', 'msrp', 'listPrice', 'salePrice',
    'quantity', 'reorderPoint', 'reorderQuantity', 'caseQuantity',
    'category', 'subcategory', 'weight', 'dimensions',
    'images', 'mainImage', 'marketplaces', 'regions',
    'supplier', 'leadTime', 'minOrderQty'
  ];

  for (const field of fields) {
    const baseValue = base[field];
    const sourceValue = source[field];

    // If base doesn't have value but source does, use source
    if (!hasValue(baseValue) && hasValue(sourceValue)) {
      (merged as any)[field] = sourceValue;
      continue;
    }

    // If both have values, apply strategy
    if (hasValue(baseValue) && hasValue(sourceValue)) {
      if (strategy.preferFieldsWith === 'most_data') {
        // Prefer the value with more data/length
        if (getValueCompleteness(sourceValue) > getValueCompleteness(baseValue)) {
          (merged as any)[field] = sourceValue;
        }
      }
    }
  }

  // Special handling for arrays - merge unique values
  if (Array.isArray(base.images) || Array.isArray(source.images)) {
    const allImages = [
      ...(base.images || []),
      ...(source.images || [])
    ];
    merged.images = Array.from(new Set(allImages));
  }

  if (Array.isArray(base.marketplaces) || Array.isArray(source.marketplaces)) {
    const allMarketplaces = [
      ...(base.marketplaces || []),
      ...(source.marketplaces || [])
    ];
    merged.marketplaces = Array.from(new Set(allMarketplaces));
  }

  if (Array.isArray(base.regions) || Array.isArray(source.regions)) {
    const allRegions = [
      ...(base.regions || []),
      ...(source.regions || [])
    ];
    merged.regions = Array.from(new Set(allRegions));
  }

  // Always prefer live status over draft
  if (base.productStatus === 'live' || source.productStatus === 'live') {
    merged.productStatus = 'live';
  }

  return merged;
}

/**
 * Check if a value is considered "present" (not null, undefined, empty string, or empty array)
 */
function hasValue(value: any): boolean {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value) && value.length === 0) return false;
  return true;
}

/**
 * Get a score representing how complete/detailed a value is
 */
function getValueCompleteness(value: any): number {
  if (!hasValue(value)) return 0;
  
  if (typeof value === 'string') return value.length;
  if (typeof value === 'number') return value > 0 ? 1 : 0;
  if (Array.isArray(value)) return value.length;
  if (typeof value === 'object') return Object.keys(value).length;
  
  return 1;
}

/**
 * Normalize string for comparison
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '') // Remove special chars
    .replace(/\s+/g, ' '); // Normalize whitespace
}

/**
 * Calculate similarity between two strings (0-1 scale)
 * Using Jaccard similarity on word sets
 */
function calculateStringSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.split(' '));
  const words2 = new Set(str2.split(' '));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  if (union.size === 0) return 0;
  
  return intersection.size / union.size;
}

/**
 * Generate a preview of what will happen if duplicates are merged
 */
export function previewMerge(group: DuplicateGroup): {
  willKeep: CentralProduct;
  willDelete: CentralProduct[];
  changes: { field: string; oldValue: any; newValue: any }[];
} {
  const willKeep = group.bestProduct;
  const willDelete = group.products.filter(p => p.sku !== willKeep.sku);
  const changes: { field: string; oldValue: any; newValue: any }[] = [];

  // Calculate what fields will change
  const mergedProduct = { ...willKeep };
  for (const product of willDelete) {
    const fields: (keyof CentralProduct)[] = [
      'mfrSku', 'upc', 'ean', 'asin', 'price', 'quantity', 'productStatus'
    ];

    for (const field of fields) {
      const currentValue = mergedProduct[field];
      const newValue = product[field];

      if (!hasValue(currentValue) && hasValue(newValue)) {
        changes.push({
          field: field as string,
          oldValue: currentValue,
          newValue: newValue
        });
      }
    }
  }

  return { willKeep, willDelete, changes };
}
