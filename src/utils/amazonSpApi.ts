// Amazon SP-API Utility Functions
// Handles SP-API endpoint mapping, request formatting, and data transformation

/**
 * SP-API Marketplace Endpoints
 * Each region has a different base URL
 */
export const SP_API_ENDPOINTS = {
  'north-america': 'https://sellingpartnerapi-na.amazon.com',
  'europe': 'https://sellingpartnerapi-eu.amazon.com',
  'far-east': 'https://sellingpartnerapi-fe.amazon.com',
} as const;

/**
 * Marketplace IDs for different Amazon sites
 * Used in SP-API requests to specify which marketplace
 */
export const MARKETPLACE_IDS = {
  // North America
  'US': 'ATVPDKIKX0DER',
  'CA': 'A2EUQ1WTGCTBG2',
  'MX': 'A1AM78C64UM0Y8',
  'BR': 'A2Q3Y263D00KWC',
  
  // Europe
  'UK': 'A1F83G8C2ARO7P',
  'DE': 'A1PA6795UKMFR9',
  'FR': 'A13V1IB3VIYZZH',
  'IT': 'APJ6JRA9NG5V4',
  'ES': 'A1RKKUPIHCS9HS',
  'NL': 'A1805IZSGTT6HS',
  'SE': 'A2NODRKZP88ZB9',
  'PL': 'A1C3SOZRARQ6R3',
  'TR': 'A33AVAJ2PDY3EV',
  'AE': 'A2VIGQ35RCS4UG',
  'IN': 'A21TJRUUN4KGV',
  
  // Far East
  'SG': 'A19VAU5U5O7RUS',
  'AU': 'A39IBJ37TRP1C6',
  'JP': 'A1VC38T7YXB528',
} as const;

/**
 * Get SP-API endpoint for a marketplace
 */
export function getSpApiEndpoint(marketplaceId: string): string {
  // North America marketplaces
  if (['ATVPDKIKX0DER', 'A2EUQ1WTGCTBG2', 'A1AM78C64UM0Y8', 'A2Q3Y263D00KWC'].includes(marketplaceId)) {
    return SP_API_ENDPOINTS['north-america'];
  }
  
  // Europe marketplaces
  if (['A1F83G8C2ARO7P', 'A1PA6795UKMFR9', 'A13V1IB3VIYZZH', 'APJ6JRA9NG5V4', 
       'A1RKKUPIHCS9HS', 'A1805IZSGTT6HS', 'A2NODRKZP88ZB9', 'A1C3SOZRARQ6R3',
       'A33AVAJ2PDY3EV', 'A2VIGQ35RCS4UG', 'A21TJRUUN4KGV'].includes(marketplaceId)) {
    return SP_API_ENDPOINTS['europe'];
  }
  
  // Far East marketplaces
  if (['A19VAU5U5O7RUS', 'A39IBJ37TRP1C6', 'A1VC38T7YXB528'].includes(marketplaceId)) {
    return SP_API_ENDPOINTS['far-east'];
  }
  
  // Default to North America
  return SP_API_ENDPOINTS['north-america'];
}

/**
 * Transform SP-API inventory summary to Epic Global format
 */
export interface SpApiInventoryItem {
  asin?: string;
  fnSku?: string;
  sellerSku?: string;
  condition?: string;
  inventoryDetails?: {
    fulfillableQuantity?: number;
    inboundWorkingQuantity?: number;
    inboundShippedQuantity?: number;
    inboundReceivingQuantity?: number;
    reservedQuantity?: {
      totalReservedQuantity?: number;
    };
  };
  productName?: string;
  totalQuantity?: number;
}

export interface EpicGlobalProduct {
  id: string;
  sku: string;
  asin?: string;
  fnsku?: string;
  title: string;
  condition: string;
  quantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  inboundQuantity: number;
  fulfillmentChannel: 'FBA' | 'FBM';
  marketplace: string;
  status: 'Active' | 'Inactive';
  lastUpdated: string;
  importSource: string;
}

export function transformSpApiInventory(item: SpApiInventoryItem): EpicGlobalProduct {
  const totalQty = item.totalQuantity || 
                   item.inventoryDetails?.fulfillableQuantity || 0;
  const reservedQty = item.inventoryDetails?.reservedQuantity?.totalReservedQuantity || 0;
  const inboundQty = (item.inventoryDetails?.inboundWorkingQuantity || 0) +
                     (item.inventoryDetails?.inboundShippedQuantity || 0) +
                     (item.inventoryDetails?.inboundReceivingQuantity || 0);
  
  return {
    id: item.asin || item.sellerSku || 'unknown',
    sku: item.sellerSku || 'N/A',
    asin: item.asin,
    fnsku: item.fnSku,
    title: item.productName || 'Unknown Product',
    condition: item.condition === 'NewItem' ? 'New' : item.condition || 'Unknown',
    quantity: totalQty,
    availableQuantity: totalQty - reservedQty,
    reservedQuantity: reservedQty,
    inboundQuantity: inboundQty,
    fulfillmentChannel: 'FBA',
    marketplace: 'Amazon',
    status: totalQty > 0 ? 'Active' : 'Inactive',
    lastUpdated: new Date().toISOString(),
    importSource: 'Amazon SP-API'
  };
}

/**
 * Map Epic Global region to Amazon marketplace IDs
 */
export function getMarketplaceIdsForRegion(region: string): string[] {
  switch (region) {
    case 'north-america':
      return [MARKETPLACE_IDS.US, MARKETPLACE_IDS.CA, MARKETPLACE_IDS.MX];
    case 'europe':
      return [MARKETPLACE_IDS.UK, MARKETPLACE_IDS.DE, MARKETPLACE_IDS.FR, 
              MARKETPLACE_IDS.IT, MARKETPLACE_IDS.ES];
    case 'asia':
      return [MARKETPLACE_IDS.JP, MARKETPLACE_IDS.IN, MARKETPLACE_IDS.SG];
    case 'oceania':
      return [MARKETPLACE_IDS.AU];
    case 'latin-america':
      return [MARKETPLACE_IDS.BR, MARKETPLACE_IDS.MX];
    default:
      return [MARKETPLACE_IDS.US]; // Default to US
  }
}

/**
 * Build SP-API inventory summaries URL
 */
export function buildInventorySummariesUrl(
  endpoint: string,
  marketplaceIds: string[]
): string {
  const marketplaceParam = marketplaceIds.join(',');
  return `${endpoint}/fba/inventory/v1/summaries?granularityType=Marketplace&marketplaceIds=${marketplaceParam}`;
}

/**
 * Build SP-API catalog items URL
 */
export function buildCatalogItemUrl(
  endpoint: string,
  asin: string,
  marketplaceIds: string[]
): string {
  const marketplaceParam = marketplaceIds.join(',');
  return `${endpoint}/catalog/2022-04-01/items/${asin}?marketplaceIds=${marketplaceParam}&includedData=summaries,images,attributes`;
}

/**
 * Parse SP-API error response
 */
export interface SpApiError {
  code: string;
  message: string;
  details?: string;
}

export function parseSpApiError(error: any): SpApiError {
  if (error.errors && error.errors.length > 0) {
    const firstError = error.errors[0];
    return {
      code: firstError.code || 'UNKNOWN_ERROR',
      message: firstError.message || 'An unknown error occurred',
      details: firstError.details || undefined
    };
  }
  
  return {
    code: 'UNKNOWN_ERROR',
    message: error.message || 'Failed to process SP-API request',
    details: JSON.stringify(error)
  };
}

/**
 * Check if access token is expired (tokens last 1 hour)
 */
export function isTokenExpired(tokenTimestamp: number): boolean {
  const ONE_HOUR = 60 * 60 * 1000; // 1 hour in milliseconds
  const now = Date.now();
  return (now - tokenTimestamp) > ONE_HOUR;
}

/**
 * Retry helper for API calls with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on 4xx errors (client errors)
      if (error instanceof Response && error.status >= 400 && error.status < 500) {
        throw error;
      }
      
      // Wait before retrying (exponential backoff)
      const delay = initialDelay * Math.pow(2, i);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}
