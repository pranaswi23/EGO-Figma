/**
 * Inventory Service
 * Loads live products from backend with IndexedDB caching and prefetching
 */

import { projectId, publicAnonKey } from './supabase/info';
import { inventoryDB } from './inventoryIndexedDB';

export interface LiveProduct {
  id: string;
  sku: string;
  title: string;
  brand: string;
  brandId?: string;
  category: string;
  subcategory: string;
  description: string;
  images: string[];
  dimensions: any;
  weight: number;
  color?: string;
  size?: string;
  material?: string;
  costOfGoodsSold: number;
  averageCOGS: number;
  lastCOGSUpdate: string;
  msrp: number;
  totalInventory: number;
  inventoryByWarehouse: any[];
  inventoryValue: number;
  reorderPoint: number;
  reorderQuantity: number;
  marketplaceListings: any[];
  salesMetrics: any;
  certifications: string[];
  complianceStatus: any;
  qualityGrade: string;
  createdAt: string;
  updatedAt: string;
  mfrSku?: string;
  upc?: string;
}

/**
 * Load all live products from CENTRAL PRODUCT REPOSITORY
 * This ensures we're always reading from the single source of truth
 */
export async function loadLiveProducts(useCache: boolean = true): Promise<LiveProduct[]> {
  try {
    console.log('📦 [Inventory Service] Loading products from Central Repository...');
    
    // Use Central Product Service as single source of truth
    const { centralProductService } = await import('./centralProductService');
    await centralProductService.initialize();
    
    const products = centralProductService.getAllProducts();
    
    // ✅ Safety check: Ensure products is an array
    const productArray = Array.isArray(products) ? products : [];
    console.log(`✅ [Inventory Service] Loaded ${productArray.length} products from Central Repository`);
    return productArray as LiveProduct[];
  } catch (error) {
    console.error('❌ [Inventory Service] Error loading from Central Repository:', error);
    // Fallback to old method if central service fails
    return fetchAndCacheProducts();
  }
}

/**
 * Internal function to fetch and cache products (LEGACY FALLBACK)
 * @deprecated Use Central Product Service instead
 */
async function fetchAndCacheProducts(): Promise<LiveProduct[]> {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/products/all`,
      {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      }
    );

    if (response.ok) {
      const data = await response.json();
      const products = data.products || [];
      
      // Cache the results
      if (products.length > 0) {
        await inventoryDB.set('liveProducts', products);
      }
      
      return products;
    } else {
      return [];
    }
  } catch (error) {
    return [];
  }
}

/**
 * Load all live brands from backend with IndexedDB caching
 */
export async function loadLiveBrands(useCache: boolean = true): Promise<any[]> {
  // Try cache first for instant loading
  if (useCache) {
    const cached = await inventoryDB.get('liveBrands');
    if (cached) {
      // ✅ Safety check: Ensure cached data is an array
      if (!Array.isArray(cached)) {
        console.warn('⚠️ [Inventory Service] Cached brands is not an array, refetching...');
        return fetchAndCacheBrands();
      }
      // Return cached data immediately, fetch fresh data in background
      fetchAndCacheBrands();
      return cached;
    }
  }

  return fetchAndCacheBrands();
}

/**
 * Internal function to fetch and cache brands
 */
async function fetchAndCacheBrands(): Promise<any[]> {
  try {
    // Load live brands and onboarding brands in parallel
    const [liveBrandsResponse, onboardingBrandsResponse] = await Promise.all([
      fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/brands/all`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      ),
      fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brands/all`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      )
    ]);

    const liveBrands = liveBrandsResponse.ok ? (await liveBrandsResponse.json()).brands || [] : [];
    const onboardingBrands = onboardingBrandsResponse.ok ? (await onboardingBrandsResponse.json()).brands || [] : [];

    // Filter onboarding brands to include ALL brands in the onboarding process
    const availableOnboardingBrands = onboardingBrands
      .filter((brand: any) => 
        brand.status === 'draft' ||
        brand.status === 'submitted' || 
        brand.status === 'approved' || 
        brand.status === 'changes_requested'
      )
      .map((brand: any) => ({
        id: brand.id,
        name: brand.companyName,
        ein: brand.ein,
        status: brand.status === 'approved' ? 'Active' : 'Onboarding',
        contactEmail: brand.contactEmail,
        logo: brand.logo,
        onboardingStatus: brand.status,
        progress: brand.progress || 0,
        currentStep: brand.currentStep || 1,
        completedSteps: brand.completedSteps || []
      }));

    // Combine both, avoiding duplicates (live brands take precedence)
    const liveBrandIds = new Set(liveBrands.map((b: any) => b.id));
    const uniqueOnboardingBrands = availableOnboardingBrands.filter(
      (b: any) => !liveBrandIds.has(b.id)
    );

    const allBrands = [...liveBrands, ...uniqueOnboardingBrands];
    
    // Cache the results
    if (allBrands.length > 0) {
      await inventoryDB.set('liveBrands', allBrands);
    }
    
    return allBrands;
  } catch (error) {
    console.error('Error loading brands:', error);
    return [];
  }
}

/**
 * Transform live products to inventory table format
 * Optimized to only transform visible data
 */
export function transformLiveProductsToInventoryItems(products: LiveProduct[], limit?: number): any[] {
  // ✅ Safety check: Handle undefined/null/non-array products
  if (!Array.isArray(products)) {
    console.warn('⚠️ [Inventory Service] transformLiveProductsToInventoryItems received non-array:', products);
    return [];
  }
  
  const itemsToTransform = limit ? products.slice(0, limit) : products;
  
  return itemsToTransform.map(product => {
    // 🔥 CENTRAL REPOSITORY FIX: Use product.price (Selling Price) as primary, with smart fallbacks
    // Priority: price → msrp → listPrice → 0
    const displayPrice = product.price || product.msrp || product.listPrice || 0;
    const costOfGoods = product.costOfGoodsSold || product.cogs || 0;
    
    return {
      id: product.id,
      image: product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      title: product.title,
      sku: product.sku,
      condition: 'New',
      status: product.totalInventory > product.reorderPoint ? 'Available' : 'Low Stock',
      quantity: product.totalInventory,
      reorderPoint: product.reorderPoint,
      reorderQuantity: product.reorderQuantity,
      caseQuantity: 1,
      sales: 0,
      price: displayPrice, // ✅ Now uses Selling Price from Product Editor
      cogs: costOfGoods,
      shippingCost: 0,
      performance: product.totalInventory > product.reorderPoint * 2 ? 'good' : 
                   product.totalInventory > product.reorderPoint ? 'warning' : 'critical',
      marketplaces: ['Amazon'],
      regions: ['US'],
      marketplaceFees: { 'Amazon': displayPrice * 0.15 },
      grossMargin: displayPrice > 0 ? ((displayPrice - costOfGoods) / displayPrice * 100).toFixed(1) : '0.0',
      qualityScore: 85,
      brand: product.brand,
      category: product.category,
      sellerAccountId: 'sa-001',
      productFamily: product.brandId,
      hasVariations: false,
      globalSku: product.mfrSku,
      regionalSku: product.sku,
      mfnSku: product.mfrSku,
      dimensions: product.dimensions,
      weight: product.weight,
      color: product.color,
      size: product.size,
      material: product.material,
      productStatus: 'live',
      productSource: 'live'
    };
  });
}

/**
 * Prefetch inventory data in the background
 * Call this when the user logs in or navigates near inventory
 */
export async function prefetchInventoryData(): Promise<void> {
  try {
    // Load products and brands in parallel, in the background
    Promise.all([
      loadLiveProducts(false), // Force fresh data
      loadLiveBrands(false)
    ]).catch(() => {
      // Silently fail - this is just prefetching
    });
  } catch (error) {
    // Silently fail - this is just prefetching
  }
}
