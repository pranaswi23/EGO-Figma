import { Hono } from "npm:hono";
import * as kv from "./kv_store.tsx";

const listingRoutes = new Hono();

// ============================================================================
// LISTING MANAGEMENT ROUTES
// ============================================================================

/**
 * Get all listings for an organization
 * Fetches listings from products in brands
 */
listingRoutes.get('/listings', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    console.log('📋 [Listings] Fetching all listings for org:', organizationId);

    // Get all brands for this organization
    const brands = await kv.getByPrefix(`organization_${organizationId}_brand_`);
    console.log(`📦 [Listings] Found ${brands.length} brands`);
    
    // Collect all products from all brands
    const allProducts = [];
    
    for (const brand of brands) {
      if (brand.products && Array.isArray(brand.products)) {
        for (const product of brand.products) {
          allProducts.push({
            ...product,
            brandId: brand.id,
            brandName: brand.companyName || brand.name || 'Unknown'
          });
        }
      }
    }
    
    console.log(`📦 [Listings] Found ${allProducts.length} products across all brands`);
    
    // Transform products into listing format
    const listings = [];
    
    for (const product of allProducts) {
      // Get SKU hierarchy for this product
      const globalSKU = product.globalSKU || product.sku;
      const hierarchyKey = `sku_hierarchy_${organizationId}_${globalSKU}`;
      const hierarchy = await kv.get(hierarchyKey);
      
      if (hierarchy && hierarchy.marketplace && hierarchy.marketplace.length > 0) {
        // Create listings from marketplace level
        for (const marketplace of hierarchy.marketplace) {
          listings.push({
            id: `listing_${marketplace.marketplace}_${marketplace.marketplaceId || marketplace.sku}`,
            globalSKU: globalSKU,
            productName: product.name || product.productName,
            brand: product.brandName,
            brandId: product.brandId,
            marketplace: marketplace.marketplace,
            country: marketplace.country,
            language: marketplace.language || 'en',
            title: marketplace.title || product.name || product.productName,
            bulletPoints: marketplace.bulletPoints || [],
            description: marketplace.description || product.description || '',
            searchTerms: marketplace.searchTerms || [],
            price: marketplace.price || product.price || 0,
            status: marketplace.status || 'draft',
            lastModified: product.lastModified || new Date().toISOString()
          });
        }
      } else {
        // Create a default draft listing from product (no marketplace data yet)
        listings.push({
          id: `listing_draft_${globalSKU}`,
          globalSKU: globalSKU,
          productName: product.name || product.productName,
          brand: product.brandName,
          brandId: product.brandId,
          marketplace: 'Draft',
          country: 'US',
          language: 'en',
          title: product.name || product.productName,
          bulletPoints: [],
          description: product.description || '',
          searchTerms: [],
          price: product.price || 0,
          status: 'draft',
          lastModified: product.lastModified || new Date().toISOString()
        });
      }
    }

    console.log(`✅ [Listings] Found ${listings.length} listings from ${allProducts.length} products`);

    return c.json({
      success: true,
      listings: listings,
      stats: {
        total: listings.length,
        published: listings.filter(l => l.status === 'published').length,
        draft: listings.filter(l => l.status === 'draft').length,
        error: listings.filter(l => l.status === 'error').length,
        pending: listings.filter(l => l.status === 'pending').length
      }
    });
  } catch (error) {
    console.error('❌ [Listings] Error fetching listings:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Get listings for a specific product
 */
listingRoutes.get('/listings/:globalSKU', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const globalSKU = c.req.param('globalSKU');
    
    console.log('📋 [Listings] Fetching listings for SKU:', globalSKU);

    // Find product in brands
    const brands = await kv.getByPrefix(`organization_${organizationId}_brand_`);
    let product = null;
    let brandInfo = null;
    
    for (const brand of brands) {
      if (brand.products && Array.isArray(brand.products)) {
        const foundProduct = brand.products.find(p => 
          (p.globalSKU === globalSKU) || (p.sku === globalSKU)
        );
        
        if (foundProduct) {
          product = foundProduct;
          brandInfo = {
            id: brand.id,
            name: brand.companyName || brand.name
          };
          break;
        }
      }
    }
    
    if (!product) {
      console.log('❌ [Listings] Product not found with SKU:', globalSKU);
      return c.json({
        success: false,
        error: 'Product not found'
      }, 404);
    }

    // Get SKU hierarchy
    const hierarchyKey = `sku_hierarchy_${organizationId}_${globalSKU}`;
    const hierarchy = await kv.get(hierarchyKey);

    console.log(`✅ [Listings] Found product "${product.name}" from brand "${brandInfo.name}"`);

    return c.json({
      success: true,
      product: {
        ...product,
        brandId: brandInfo.id,
        brandName: brandInfo.name
      },
      hierarchy: hierarchy,
      globalData: hierarchy?.global || {},
      regionalData: hierarchy?.regional || [],
      marketplaceData: hierarchy?.marketplace || []
    });
  } catch (error) {
    console.error('❌ [Listings] Error fetching product listings:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Save/update listing data
 */
listingRoutes.post('/listings/:globalSKU', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const globalSKU = c.req.param('globalSKU');
    const body = await c.req.json();
    
    console.log('💾 [Listings] Saving listings for SKU:', globalSKU);

    const hierarchyKey = `sku_hierarchy_${organizationId}_${globalSKU}`;
    
    // Get existing hierarchy or create new
    let hierarchy = await kv.get(hierarchyKey) || {
      globalSKU: globalSKU,
      global: {},
      regional: [],
      marketplace: []
    };

    // Update hierarchy with new data
    if (body.global) {
      hierarchy.global = { ...hierarchy.global, ...body.global };
    }
    
    if (body.regional) {
      hierarchy.regional = body.regional;
    }
    
    if (body.marketplace) {
      hierarchy.marketplace = body.marketplace;
    }

    // Save updated hierarchy
    await kv.set(hierarchyKey, hierarchy);

    console.log('✅ [Listings] Saved listings for SKU:', globalSKU);

    return c.json({
      success: true,
      message: 'Listings saved successfully'
    });
  } catch (error) {
    console.error('❌ [Listings] Error saving listings:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Bulk update listings
 */
listingRoutes.post('/listings/bulk/update', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const body = await c.req.json();
    const { listingIds, operation, value } = body;
    
    console.log('🔄 [Listings] Bulk update:', operation, 'for', listingIds.length, 'listings');

    let updated = 0;

    // Process each listing
    for (const listingId of listingIds) {
      // Extract SKU from listing ID
      const parts = listingId.split('_');
      const globalSKU = parts[parts.length - 1];
      
      const hierarchyKey = `sku_hierarchy_${organizationId}_${globalSKU}`;
      const hierarchy = await kv.get(hierarchyKey);
      
      if (hierarchy && hierarchy.marketplace) {
        // Apply operation to marketplace listings
        hierarchy.marketplace = hierarchy.marketplace.map(listing => {
          if (listingId.includes(listing.marketplace)) {
            switch (operation) {
              case 'update_price':
                listing.price = value;
                break;
              case 'update_title':
                listing.title = value;
                break;
              case 'update_status':
                listing.status = value;
                break;
              case 'adjust_price':
                if (value.type === 'percent') {
                  listing.price *= (1 + value.amount / 100);
                } else {
                  listing.price += value.amount;
                }
                listing.price = Math.max(0.01, parseFloat(listing.price.toFixed(2)));
                break;
            }
            return listing;
          }
          return listing;
        });
        
        await kv.set(hierarchyKey, hierarchy);
        updated++;
      }
    }

    console.log(`✅ [Listings] Bulk updated ${updated} products`);

    return c.json({
      success: true,
      updated: updated
    });
  } catch (error) {
    console.error('❌ [Listings] Error in bulk update:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Get listing statistics
 */
listingRoutes.get('/listings/stats/overview', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    console.log('📊 [Listings] Fetching stats for org:', organizationId);

    // Get all brands for this organization
    const brands = await kv.getByPrefix(`organization_${organizationId}_brand_`);
    
    // Collect all products from all brands
    const allProducts = [];
    for (const brand of brands) {
      if (brand.products && Array.isArray(brand.products)) {
        allProducts.push(...brand.products);
      }
    }
    
    console.log(`📊 [Listings] Analyzing ${allProducts.length} products from ${brands.length} brands`);
    
    let totalListings = 0;
    let published = 0;
    let draft = 0;
    let error = 0;
    let pending = 0;
    const marketplaces = new Set();
    const languages = new Set();

    for (const product of allProducts) {
      const globalSKU = product.globalSKU || product.sku;
      const hierarchyKey = `sku_hierarchy_${organizationId}_${globalSKU}`;
      const hierarchy = await kv.get(hierarchyKey);
      
      if (hierarchy && hierarchy.marketplace && hierarchy.marketplace.length > 0) {
        for (const listing of hierarchy.marketplace) {
          totalListings++;
          marketplaces.add(listing.marketplace);
          languages.add(listing.language || 'en');
          
          switch (listing.status) {
            case 'published':
              published++;
              break;
            case 'draft':
              draft++;
              break;
            case 'error':
              error++;
              break;
            case 'pending':
              pending++;
              break;
          }
        }
      } else {
        // Count products without marketplace listings as draft
        totalListings++;
        draft++;
      }
    }

    console.log(`✅ [Listings] Stats: ${totalListings} total, ${published} published, ${draft} draft`);

    return c.json({
      success: true,
      stats: {
        totalListings,
        published,
        draft,
        error,
        pending,
        marketplaces: marketplaces.size,
        languages: languages.size
      }
    });
  } catch (error) {
    console.error('❌ [Listings] Error fetching stats:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

/**
 * Get products available for listing creation
 * Fetches from brand onboarding products
 */
listingRoutes.get('/products/available', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    console.log('📦 [Listings] Fetching available products for org:', organizationId);

    // Get all brands for this organization
    const brands = await kv.getByPrefix(`organization_${organizationId}_brand_`);
    console.log(`📦 [Listings] Found ${brands.length} brands`);
    
    // Collect all products from all brands
    const availableProducts = [];
    
    for (const brand of brands) {
      if (brand.products && Array.isArray(brand.products)) {
        for (const product of brand.products) {
          availableProducts.push({
            globalSKU: product.globalSKU || product.sku,
            productName: product.name || product.productName,
            brand: brand.companyName || brand.name || 'Unknown',
            brandId: brand.id,
            category: product.category || 'General',
            description: product.description || '',
            images: product.images || [],
            specifications: product.specifications || {},
            price: product.price || 0
          });
        }
      }
    }

    console.log(`✅ [Listings] Found ${availableProducts.length} available products across ${brands.length} brands`);

    return c.json({
      success: true,
      products: availableProducts,
      brandCount: brands.length
    });
  } catch (error) {
    console.error('❌ [Listings] Error fetching products:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

export default listingRoutes;
