/**
 * SKU Generation Service
 * Automatically generates Global SKUs and Regional SKUs following a consistent pattern
 */

/**
 * SKU Format:
 * Global SKU: GSKU-{BRAND_PREFIX}-{CATEGORY}-{SEQUENCE}
 * Example: GSKU-EP-ELEC-001234
 * 
 * Regional SKU: {GLOBAL_SKU}-{REGION_CODE}
 * Example: GSKU-EP-ELEC-001234-US
 */

// Region codes mapping
export const REGION_CODES = {
  'us': 'US',
  'canada': 'CA',
  'mexico': 'MX',
  'uk-eu': 'EU',
  'uk': 'UK',
  'australia': 'AU',
  'japan': 'JP',
  'india': 'IN',
  'korea': 'KR',
  'philippines': 'PH',
  'china': 'CN',
  'global': 'GLB'
} as const;

// Category codes for common categories
const CATEGORY_CODES: Record<string, string> = {
  'Electronics': 'ELEC',
  'Home & Kitchen': 'HOME',
  'Sports & Outdoors': 'SPRT',
  'Toys & Games': 'TOYS',
  'Clothing': 'CLTH',
  'Books': 'BOOK',
  'Beauty': 'BEAU',
  'Health': 'HLTH',
  'Automotive': 'AUTO',
  'Tools': 'TOOL',
  'Garden': 'GARD',
  'Pet Supplies': 'PETS',
  'Food': 'FOOD',
  'Office': 'OFFC',
  'Baby': 'BABY',
  'default': 'PROD'
};

/**
 * Extract brand prefix from brand name (first 2-4 chars)
 */
function getBrandPrefix(brandName: string): string {
  if (!brandName) return 'UNK';
  
  const cleaned = brandName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 4);
  
  return cleaned || 'UNK';
}

/**
 * Get category code from category name
 */
function getCategoryCode(category: string): string {
  if (!category) return CATEGORY_CODES['default'];
  
  // Try exact match first
  if (CATEGORY_CODES[category]) {
    return CATEGORY_CODES[category];
  }
  
  // Try partial match
  const categoryUpper = category.toUpperCase();
  for (const [key, code] of Object.entries(CATEGORY_CODES)) {
    if (categoryUpper.includes(key.toUpperCase())) {
      return code;
    }
  }
  
  return CATEGORY_CODES['default'];
}

/**
 * Generate a sequence number with leading zeros
 */
function formatSequence(sequence: number): string {
  return sequence.toString().padStart(6, '0');
}

/**
 * Generate Global SKU
 * Format: GSKU-{BRAND_PREFIX}-{CATEGORY}-{SEQUENCE}
 */
export function generateGlobalSKU(
  brandName: string,
  category: string,
  sequence: number
): string {
  const brandPrefix = getBrandPrefix(brandName);
  const categoryCode = getCategoryCode(category);
  const sequenceStr = formatSequence(sequence);
  
  return `GSKU-${brandPrefix}-${categoryCode}-${sequenceStr}`;
}

/**
 * Generate Regional SKU from Global SKU
 * Format: {GLOBAL_SKU}-{REGION_CODE}
 */
export function generateRegionalSKU(
  globalSku: string,
  region: keyof typeof REGION_CODES
): string {
  const regionCode = REGION_CODES[region] || 'GLB';
  return `${globalSku}-${regionCode}`;
}

/**
 * Generate multiple Regional SKUs for all regions
 */
export function generateAllRegionalSKUs(globalSku: string): Record<string, string> {
  const regionalSKUs: Record<string, string> = {};
  
  for (const [region, code] of Object.entries(REGION_CODES)) {
    regionalSKUs[region] = `${globalSku}-${code}`;
  }
  
  return regionalSKUs;
}

/**
 * Parse a Global SKU to extract its components
 */
export function parseGlobalSKU(globalSku: string): {
  prefix: string;
  brandPrefix: string;
  categoryCode: string;
  sequence: number;
} | null {
  const pattern = /^GSKU-([A-Z0-9]+)-([A-Z0-9]+)-(\d+)$/;
  const match = globalSku.match(pattern);
  
  if (!match) return null;
  
  return {
    prefix: 'GSKU',
    brandPrefix: match[1],
    categoryCode: match[2],
    sequence: parseInt(match[3], 10)
  };
}

/**
 * Parse a Regional SKU to extract its components
 */
export function parseRegionalSKU(regionalSku: string): {
  globalSku: string;
  regionCode: string;
  region: string | null;
} | null {
  const pattern = /^(GSKU-[A-Z0-9]+-[A-Z0-9]+-\d+)-([A-Z]+)$/;
  const match = regionalSku.match(pattern);
  
  if (!match) return null;
  
  const regionCode = match[2];
  const region = Object.entries(REGION_CODES).find(
    ([_, code]) => code === regionCode
  )?.[0] || null;
  
  return {
    globalSku: match[1],
    regionCode: regionCode,
    region: region
  };
}

/**
 * Get the next sequence number for a brand/category combination
 * This should be called from the backend to ensure uniqueness
 */
export async function getNextSequenceNumber(
  brandName: string,
  category: string,
  existingProducts: any[]
): Promise<number> {
  const brandPrefix = getBrandPrefix(brandName);
  const categoryCode = getCategoryCode(category);
  
  // Find all products with matching brand and category prefix
  const pattern = `GSKU-${brandPrefix}-${categoryCode}-`;
  
  const matchingProducts = existingProducts.filter(
    p => p.globalSku?.startsWith(pattern) || p.sku?.startsWith(pattern)
  );
  
  if (matchingProducts.length === 0) {
    return 1;
  }
  
  // Extract sequence numbers and find the highest
  const sequences = matchingProducts
    .map(p => {
      const sku = p.globalSku || p.sku;
      const parsed = parseGlobalSKU(sku);
      return parsed ? parsed.sequence : 0;
    })
    .filter(seq => seq > 0);
  
  const maxSequence = Math.max(...sequences, 0);
  return maxSequence + 1;
}

/**
 * Validate if a SKU follows the Global SKU format
 */
export function isValidGlobalSKU(sku: string): boolean {
  const pattern = /^GSKU-[A-Z0-9]+-[A-Z0-9]+-\d{6}$/;
  return pattern.test(sku);
}

/**
 * Validate if a SKU follows the Regional SKU format
 */
export function isValidRegionalSKU(sku: string): boolean {
  const pattern = /^GSKU-[A-Z0-9]+-[A-Z0-9]+-\d{6}-[A-Z]+$/;
  return pattern.test(sku);
}

/**
 * Generate a complete SKU structure for a new product
 * Returns Global SKU and Regional SKUs for specified regions
 */
export async function generateProductSKUStructure(
  brandName: string,
  category: string,
  regions: (keyof typeof REGION_CODES)[],
  existingProducts: any[]
): Promise<{
  globalSku: string;
  regionalSkus: Record<string, string>;
  sequence: number;
}> {
  const sequence = await getNextSequenceNumber(brandName, category, existingProducts);
  const globalSku = generateGlobalSKU(brandName, category, sequence);
  
  const regionalSkus: Record<string, string> = {};
  for (const region of regions) {
    regionalSkus[region] = generateRegionalSKU(globalSku, region);
  }
  
  return {
    globalSku,
    regionalSkus,
    sequence
  };
}

/**
 * Auto-generate Global and Regional SKUs for a product if not provided
 */
export async function autoGenerateSKUs(
  product: {
    sku?: string;
    brand: string;
    category?: string;
    regions?: string[];
  },
  existingProducts: any[]
): Promise<{
  globalSku: string;
  regionalSkus: Record<string, string>;
  shouldUpdate: boolean;
}> {
  // If product already has a valid Global SKU, use it
  if (product.sku && isValidGlobalSKU(product.sku)) {
    const regionalSkus = generateAllRegionalSKUs(product.sku);
    return {
      globalSku: product.sku,
      regionalSkus,
      shouldUpdate: false
    };
  }
  
  // Generate new SKU structure
  const regions = (product.regions || ['us']) as (keyof typeof REGION_CODES)[];
  const category = product.category || 'default';
  
  const skuStructure = await generateProductSKUStructure(
    product.brand,
    category,
    regions,
    existingProducts
  );
  
  return {
    globalSku: skuStructure.globalSku,
    regionalSkus: skuStructure.regionalSkus,
    shouldUpdate: true
  };
}
