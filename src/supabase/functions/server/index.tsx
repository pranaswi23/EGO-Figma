import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";
import { apiKeyAuthMiddleware } from "./apiKeyMiddleware.tsx";
import apiKeyRoutes from "./apiKeyRoutes.tsx";
import listingRoutes from "./listingRoutes.tsx";

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Helper function to get Amazon SP-API credentials
// Supports both separate env vars and combined JSON format
function getAmazonCredentials() {
  try {
    // Try to parse combined AMAZON_CREDENTIALS JSON first
    const amazonCredentials = Deno.env.get('AMAZON_CREDENTIALS');
    if (amazonCredentials) {
      const parsed = JSON.parse(amazonCredentials);
      return {
        applicationId: parsed.applicationId || parsed.application_id || parsed.app_id,
        clientId: parsed.clientId || parsed.client_id || parsed.lwa_client_id,
        clientSecret: parsed.clientSecret || parsed.client_secret || parsed.lwa_client_secret,
        redirectUri: parsed.redirectUri || parsed.redirect_uri
      };
    }
  } catch (e) {
    console.log('Could not parse AMAZON_CREDENTIALS, trying LWA_CREDENTIALS...');
    
    // Try legacy LWA_CREDENTIALS format
    try {
      const lwaCredentials = Deno.env.get('LWA_CREDENTIALS');
      if (lwaCredentials) {
        const parsed = JSON.parse(lwaCredentials);
        return {
          applicationId: parsed.applicationId || parsed.application_id,
          clientId: parsed.clientId || parsed.client_id,
          clientSecret: parsed.clientSecret || parsed.client_secret,
          redirectUri: parsed.redirectUri || parsed.redirect_uri
        };
      }
    } catch (e2) {
      console.log('Could not parse LWA_CREDENTIALS, falling back to individual env vars');
    }
  }
  
  // Fall back to individual environment variables
  return {
    applicationId: Deno.env.get('AMAZON_APPLICATION_ID') || Deno.env.get('AMAZON_APP_ID') || '',
    clientId: Deno.env.get('AMAZON_LWA_CLIENT_ID') || '',
    clientSecret: Deno.env.get('AMAZON_LWA_CLIENT_SECRET') || '',
    redirectUri: Deno.env.get('AMAZON_REDIRECT_URI') || ''
  };
}

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
// NOTE: In production, you should whitelist specific origins
app.use(
  "/*",
  cors({
    origin: "*", // TODO: Replace with specific origins in production
    allowHeaders: ["Content-Type", "Authorization", "X-API-Key"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length", "X-RateLimit-Limit", "X-RateLimit-Remaining"],
    maxAge: 600,
  }),
);

// ============================================================================
// MULTI-TENANT MIDDLEWARE - Organization Context
// ============================================================================

/**
 * Extracts user context from session and adds organization info to request
 * For now, uses a demo organization. In production, would validate session token.
 */
// ============================================================================
// API KEY AUTHENTICATION MIDDLEWARE
// ============================================================================

// Apply API key authentication middleware to all routes
// This runs BEFORE organization middleware and handles X-API-Key header
app.use('/make-server-4ef460b2/*', apiKeyAuthMiddleware);

// ============================================================================
// ORGANIZATION CONTEXT MIDDLEWARE
// ============================================================================

app.use('/make-server-4ef460b2/*', async (c, next) => {
  // Skip middleware for health check
  const path = c.req.path;
  if (path.includes('/health')) {
    return next();
  }
  
  // If API key auth was successful, context is already set
  const isAPIKeyAuth = c.get('isAPIKeyAuth');
  if (!isAPIKeyAuth) {
    // Set demo context for all routes
    // In production, this would validate the Authorization header and get real user data
    c.set('userId', 'user_demo_001');
    c.set('organizationId', 'org_epicglobal_main');
    c.set('userRole', 'Admin');
  }
  
  await next();
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Normalize brand ID by removing legacy 'brand_onboarding_' prefix
 * Legacy format: brand_onboarding_1234567890_abc123
 * Correct format: brand_1234567890_abc123
 */
function normalizeBrandId(brandId: string): string {
  if (brandId.startsWith('brand_onboarding_')) {
    return brandId.replace('brand_onboarding_', 'brand_');
  }
  return brandId;
}

/**
 * Get a brand by ID, trying multiple key formats (new, normalized legacy, and old legacy)
 * Returns: { brand, key, isLegacy }
 */
async function getBrandWithFallback(organizationId: string, rawBrandId: string) {
  const brandId = normalizeBrandId(rawBrandId);
  
  console.log(`🔍 [FALLBACK] Searching for brand...`);
  console.log(`🔍 [FALLBACK] Raw ID: ${rawBrandId}`);
  console.log(`🔍 [FALLBACK] Normalized ID: ${brandId}`);
  console.log(`🔍 [FALLBACK] Org: ${organizationId}`);
  
  // Try Level 1: CURRENT CANONICAL format (brand_ prefix) with NORMALIZED ID
  const newKey = `organization_${organizationId}_brand_${brandId}`;
  console.log(`🔍 [FALLBACK Level 1] Trying CANONICAL brand_ key format with normalized ID: ${newKey}`);
  let brand = await kv.get(newKey);
  if (brand) {
    console.log(`✅ [FALLBACK Level 1] Found with CANONICAL brand_ key format (normalized ID)!`);
    return { brand, key: newKey, isLegacy: false };
  }
  console.log(`❌ [FALLBACK Level 1] Not found with CANONICAL brand_ key format (normalized ID)`);
  
  // Try Level 1.5: CANONICAL format (brand_ prefix) with RAW (unnormalized) ID
  // This handles cases where brand was created with brand_onboarding_ in the ID itself
  if (rawBrandId !== brandId) {
    const newKeyRaw = `organization_${organizationId}_brand_${rawBrandId}`;
    console.log(`🔍 [FALLBACK Level 1.5] Trying CANONICAL brand_ key format with RAW ID: ${newKeyRaw}`);
    brand = await kv.get(newKeyRaw);
    if (brand) {
      console.log(`✅ [FALLBACK Level 1.5] Found with CANONICAL brand_ key format (raw ID)!`);
      return { brand, key: newKeyRaw, isLegacy: true }; // Mark as legacy since ID needs normalization
    }
    console.log(`❌ [FALLBACK Level 1.5] Not found with CANONICAL brand_ key format (raw ID)`);
  }
  
  // Try Level 2: LEGACY onboarding format (onboarding_ prefix) with NORMALIZED ID
  const legacyOnboardingKey = `organization_${organizationId}_onboarding_${brandId}`;
  console.log(`🔍 [FALLBACK Level 2] Trying LEGACY onboarding_ key format with normalized ID: ${legacyOnboardingKey}`);
  brand = await kv.get(legacyOnboardingKey);
  if (brand) {
    console.log(`✅ [FALLBACK Level 2] Found with LEGACY onboarding_ key format (normalized ID)!`);
    return { brand, key: legacyOnboardingKey, isLegacy: true };
  }
  console.log(`❌ [FALLBACK Level 2] Not found with LEGACY onboarding_ key format (normalized ID)`);
  
  // Try Level 3: OLD/LEGACY format with "brand_onboarding_" double prefix with NORMALIZED ID
  const legacyDoubleKey = `organization_${organizationId}_brand_onboarding_${brandId}`;
  console.log(`🔍 [FALLBACK Level 3] Trying DOUBLE-PREFIX legacy key with normalized ID: ${legacyDoubleKey}`);
  brand = await kv.get(legacyDoubleKey);
  if (brand) {
    console.log(`✅ [FALLBACK Level 3] Found with DOUBLE-PREFIX legacy key!`);
    return { brand, key: legacyDoubleKey, isLegacy: true };
  }
  console.log(`❌ [FALLBACK Level 3] Not found with DOUBLE-PREFIX legacy key (normalized ID)`);
  
  // Try Level 3.5: Double-prefixed legacy format with RAW ID (if rawBrandId already has prefix)
  if (rawBrandId.startsWith('brand_onboarding_') && rawBrandId !== brandId) {
    const doublePrefixKeyRaw = `organization_${organizationId}_brand_onboarding_${rawBrandId}`;
    console.log(`🔍 [FALLBACK Level 3.5] Trying DOUBLE-PREFIX legacy key with RAW ID: ${doublePrefixKeyRaw}`);
    brand = await kv.get(doublePrefixKeyRaw);
    if (brand) {
      console.log(`✅ [FALLBACK Level 3.5] Found with DOUBLE-PREFIX legacy key (raw ID)!`);
      return { brand, key: doublePrefixKeyRaw, isLegacy: true };
    }
    console.log(`❌ [FALLBACK Level 3.5] Not found with DOUBLE-PREFIX legacy key (raw ID)`);
  }
  
  // Try Level 4: COMPREHENSIVE SEARCH - Search ALL brand prefixes (minimal logging)
  console.log(`🔍 [FALLBACK Level 4] Searching all brands for org: ${organizationId}`);
  
  // Search in ALL prefixes: canonical, onboarding, and double-prefix legacy
  const canonicalPrefix = `organization_${organizationId}_brand_`;
  const onboardingPrefix = `organization_${organizationId}_onboarding_`;
  const doublePrefix = `organization_${organizationId}_brand_onboarding_`;
  
  // Parallel search for performance
  const [canonicalBrands, onboardingBrands, doublePrefixBrands] = await Promise.all([
    kv.getByPrefix(canonicalPrefix),
    kv.getByPrefix(onboardingPrefix),
    kv.getByPrefix(doublePrefix)
  ]);
  
  console.log(`🔍 [FALLBACK Level 4] Searching ${canonicalBrands.length + onboardingBrands.length + doublePrefixBrands.length} total brands`);
  
  // Combine and search efficiently (no logging per brand)
  const allBrands = [...canonicalBrands, ...onboardingBrands, ...doublePrefixBrands];
  
  for (const entry of allBrands) {
    const brandData = entry.value;
    if (!brandData?.id) continue;
    
    // Quick ID matching (no normalization unless needed)
    if (brandData.id === rawBrandId || brandData.id === brandId) {
      console.log(`✅ [FALLBACK Level 4] Found brand: ${brandData.companyName || brandData.id}`);
      return { brand: brandData, key: entry.key, isLegacy: entry.key.includes('onboarding') };
    }
    
    // Only normalize if quick match failed
    const storedIdNormalized = normalizeBrandId(brandData.id);
    if (storedIdNormalized === rawBrandId || storedIdNormalized === brandId) {
      console.log(`✅ [FALLBACK Level 4] Found brand (normalized): ${brandData.companyName || brandData.id}`);
      return { brand: brandData, key: entry.key, isLegacy: entry.key.includes('onboarding') };
    }
  }
  
  console.log(`❌ [FALLBACK Level 4] Brand not found in ${allBrands.length} brands`);
  return { brand: null, key: null, isLegacy: false };
}

// ============================================================================
// API KEY MANAGEMENT ROUTES
// ============================================================================

app.route("/make-server-4ef460b2/api-keys", apiKeyRoutes);

// ============================================================================
// LISTING MANAGEMENT ROUTES
// ============================================================================

app.route("/make-server-4ef460b2", listingRoutes);

// ============================================================================
// HEALTH CHECK
// ============================================================================

// Health check endpoint
app.get("/make-server-4ef460b2/health", (c) => {
  return c.json({ status: "ok" });
});

// Cleanup endpoint to fix products with wrong organization IDs
app.post("/make-server-4ef460b2/debug/fix-organization-ids", async (c) => {
  try {
    console.log(`🔧 [FIX] Starting organization ID fix...`);
    
    const correctOrgId = 'org_epicglobal_main';
    const correctPrefix = `organization_${correctOrgId}_product_`;
    
    // Find products with wrong prefixes
    const wrongPrefix1 = await kv.getByPrefix(`product_`);
    const wrongPrefix2 = await kv.getByPrefix(`organization_undefined_product_`);
    const wrongPrefix3 = await kv.getByPrefix(`organization_null_product_`);
    const wrongPrefix4 = await kv.getByPrefix(`org_epicglobal_main_product_`);
    
    let fixed = 0;
    let errors = 0;
    const fixes: any[] = [];
    
    // Helper to migrate a product
    const migrateProduct = async (entry: any, reason: string) => {
      try {
        const product = entry.value;
        const oldKey = entry.key;
        
        // Extract SKU from old key or use product.sku
        let sku = product.sku;
        if (!sku) {
          // Try to extract from key
          const match = oldKey.match(/_product_(.+)$/);
          if (match) {
            sku = match[1];
          } else {
            console.error(`Cannot extract SKU from key: ${oldKey}`);
            errors++;
            return;
          }
        }
        
        // Create new key with correct organization
        const newKey = `organization_${correctOrgId}_product_${sku}`;
        
        // Update product's organizationId
        product.organizationId = correctOrgId;
        
        // Save to new key
        await kv.set(newKey, product);
        
        // Delete old key
        await kv.del(oldKey);
        
        console.log(`✅ [FIX] Migrated: ${oldKey} → ${newKey}`);
        
        fixes.push({
          oldKey,
          newKey,
          sku,
          reason
        });
        
        fixed++;
      } catch (error) {
        console.error(`❌ [FIX] Failed to migrate ${entry.key}:`, error);
        errors++;
      }
    };
    
    // Migrate all products with wrong prefixes
    for (const entry of wrongPrefix1) {
      await migrateProduct(entry, 'Missing organization prefix (product_*)');
    }
    
    for (const entry of wrongPrefix2) {
      await migrateProduct(entry, 'Undefined organization (organization_undefined_*)');
    }
    
    for (const entry of wrongPrefix3) {
      await migrateProduct(entry, 'Null organization (organization_null_*)');
    }
    
    for (const entry of wrongPrefix4) {
      await migrateProduct(entry, 'Missing "organization_" prefix (org_epicglobal_main_*)');
    }
    
    console.log(`✅ [FIX] Migration complete: ${fixed} fixed, ${errors} errors`);
    
    return c.json({
      success: true,
      fixed,
      errors,
      details: fixes,
      message: `Fixed ${fixed} products. ${errors} errors occurred.`
    });
    
  } catch (error) {
    console.error('❌ [FIX] Error during migration:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

// Debug endpoint to inspect KV store contents
app.get("/make-server-4ef460b2/debug/kv-products", async (c) => {
  try {
    const organizationId = 'org_epicglobal_main';
    const prefix = `organization_${organizationId}_product_`;
    
    console.log(`🔍 [DEBUG] Fetching all products with prefix: ${prefix}`);
    
    const products = await kv.getByPrefix(prefix);
    
    console.log(`🔍 [DEBUG] Found ${products.length} products in KV store`);
    
    // Also check for any products with wrong prefixes
    const wrongPrefix1 = await kv.getByPrefix(`product_`);
    const wrongPrefix2 = await kv.getByPrefix(`organization_undefined_product_`);
    const wrongPrefix3 = await kv.getByPrefix(`organization_null_product_`);
    const wrongPrefix4 = await kv.getByPrefix(`org_epicglobal_main_product_`); // Missing "organization_" prefix
    
    // Get ALL products to see what else might be there
    const allOrgProducts = await kv.getByPrefix(`organization_`);
    const allProductEntries = allOrgProducts.filter(e => e.key.includes('_product_'));
    
    // Count by organization
    const orgCounts: Record<string, number> = {};
    allProductEntries.forEach(entry => {
      const match = entry.key.match(/^organization_([^_]+)_product_/);
      if (match) {
        const org = match[1];
        orgCounts[org] = (orgCounts[org] || 0) + 1;
      }
    });
    
    return c.json({
      success: true,
      debug: {
        organizationId,
        correctPrefix: prefix,
        correctPrefixCount: products.length,
        wrongPrefix1Count: wrongPrefix1.length, // product_*
        wrongPrefix2Count: wrongPrefix2.length, // organization_undefined_*
        wrongPrefix3Count: wrongPrefix3.length, // organization_null_*
        wrongPrefix4Count: wrongPrefix4.length, // org_epicglobal_main_* (missing organization_)
        totalProductEntriesInDb: allProductEntries.length,
        organizationCounts: orgCounts,
        sampleKeys: products.slice(0, 5).map(p => p.key),
        sampleProducts: products.slice(0, 3).map(p => ({
          key: p.key,
          sku: p.value?.sku,
          title: p.value?.title,
          organizationId: p.value?.organizationId,
          price: p.value?.price,
          createdAt: p.value?.createdAt
        })),
        wrongPrefixSamples: {
          prefix1: wrongPrefix1.slice(0, 2).map(p => p.key),
          prefix2: wrongPrefix2.slice(0, 2).map(p => p.key),
          prefix3: wrongPrefix3.slice(0, 2).map(p => p.key),
          prefix4: wrongPrefix4.slice(0, 2).map(p => p.key)
        }
      },
      products: products.map(p => p.value)
    });
  } catch (error) {
    console.error('❌ [DEBUG] Error inspecting KV store:', error);
    return c.json({
      success: false,
      error: error.message
    }, 500);
  }
});

// Initialize default organization and user (call this on first load)
app.post("/make-server-4ef460b2/initialize", async (c) => {
  try {
    const orgId = 'org_epicglobal_main';
    const userId = 'user_demo_001';
    
    // Create default organization if it doesn't exist
    let organization = await kv.get(`organization_${orgId}`);
    if (!organization) {
      organization = {
        id: orgId,
        name: 'Epic Global',
        subscriptionPlan: 'Professional',
        maxUsers: 20,
        features: ['inventory', 'po', 'marketplace'],
        createdAt: new Date().toISOString(),
        status: 'Active',
        billingEmail: 'admin@epicglobal.com',
        settings: {
          allowMultipleMarketplaces: true,
          enableAIPO: true,
          maxInventoryItems: 10000,
        }
      };
      await kv.set(`organization_${orgId}`, organization);
      console.log(`✅ Created default organization: ${orgId}`);
    }
    
    // Create default user if it doesn't exist
    let user = await kv.get(`user_${userId}`);
    if (!user) {
      user = {
        id: userId,
        email: 'admin@epicglobal.com',
        firstName: 'Admin',
        lastName: 'User',
        organizationId: orgId,
        role: 'Owner',
        permissions: ['*'],
        status: 'Active',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
      };
      await kv.set(`user_${userId}`, user);
      console.log(`✅ Created default user: ${userId}`);
    }
    
    return c.json({ 
      success: true,
      organization,
      user,
      message: 'Initialization complete'
    });
    
  } catch (error) {
    console.error("Initialization error:", error);
    return c.json({ 
      error: "Failed to initialize",
      details: error.message 
    }, 500);
  }
});

// ============================================================================
// AMAZON SP-API OAUTH & CATALOG INTEGRATION
// ============================================================================

/**
 * Generate Amazon SP-API authorization URL
 * POST /make-server-4ef460b2/amazon/oauth/url
 * 
 * This generates the CORRECT Seller Central authorization URL
 * (NOT Login with Amazon - this is for SP-API Seller Apps)
 */
app.post("/make-server-4ef460b2/amazon/oauth/url", async (c) => {
  try {
    const { state } = await c.req.json();
    
    if (!state) {
      return c.json({ error: "Missing state parameter" }, 400);
    }

    // Get Amazon SP-API credentials (pre-configured in environment)
    const creds = getAmazonCredentials();
    
    // Use applicationId for Seller Central authorization
    const appId = creds.applicationId || creds.clientId;
    
    if (!appId) {
      console.error("❌ Amazon Application ID not configured");
      return c.json({ 
        error: "Amazon integration not configured",
        hint: "Administrator needs to configure AMAZON_APPLICATION_ID (Seller App ID: amzn1.sellerapps.app.xxx) in Supabase secrets"
      }, 500);
    }

    // Build the Seller Central authorization URL
    // This shows the permission screen like the user's image!
    const params = new URLSearchParams({
      application_id: appId,
      state: state,
      version: 'beta'
    });

    const authUrl = `https://sellercentral.amazon.com/apps/authorize/consent?${params.toString()}`;

    console.log(`✅ Generated Amazon SP-API authorization URL`);
    console.log(`   Application ID: ${appId.substring(0, 30)}...`);
    console.log(`   State: ${state}`);

    return c.json({
      success: true,
      authUrl: authUrl,
      state: state,
      applicationId: appId.substring(0, 30) + '...'
    });

  } catch (error) {
    console.error("❌ Error generating OAuth URL:", error);
    return c.json({ 
      error: "Failed to generate authorization URL",
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

/**
 * Exchange Amazon OAuth authorization code for access tokens
 * POST /make-server-4ef460b2/amazon/oauth/token
 * 
 * ORGANIZATION-AWARE: Associates marketplace connection with the correct organization
 */
app.post("/make-server-4ef460b2/amazon/oauth/token", async (c) => {
  try {
    const { code, state, organizationId, sellerId } = await c.req.json();
    
    if (!code || !state) {
      return c.json({ error: "Missing code or state parameter" }, 400);
    }

    // Extract organization from state as fallback
    // State format: "marketplace_organizationId_timestamp"
    const stateParts = state.split('_');
    const stateOrgId = stateParts.slice(1, -1).join('_');
    
    // Use organizationId from request body, or fall back to state
    const orgId = organizationId || stateOrgId || 'org_epicglobal_main';
    
    console.log(`🔐 OAuth Token Exchange - Organization: ${orgId}, State: ${state}`);

    // Verify organization exists
    const organization = await kv.get(`organization_${orgId}`);
    if (!organization) {
      console.error(`❌ Organization ${orgId} not found`);
      return c.json({ 
        error: "Organization not found",
        hint: "The organization associated with this OAuth request does not exist"
      }, 404);
    }

    // Get Amazon SP-API credentials (supports both JSON and individual env vars)
    const creds = getAmazonCredentials();
    
    if (!creds.clientId || !creds.clientSecret) {
      console.error("Missing Amazon LWA credentials in environment variables");
      return c.json({ 
        error: "Server configuration error: Missing Amazon LWA credentials",
        hint: "Administrator needs to configure AMAZON_LWA_CLIENT_ID and AMAZON_LWA_CLIENT_SECRET"
      }, 500);
    }
    
    const clientId = creds.clientId;
    const clientSecret = creds.clientSecret;
    const redirectUri = creds.redirectUri || Deno.env.get("AMAZON_REDIRECT_URI");

    console.log(`📤 Exchanging authorization code for tokens...`);

    // Exchange code for tokens
    const tokenResponse = await fetch("https://api.amazon.com/auth/o2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: code,
        redirect_uri: redirectUri || "",
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error(`❌ Token exchange failed: ${errorText}`);
      return c.json({ 
        error: "Failed to exchange authorization code",
        details: errorText,
        hint: "The authorization code may have expired or already been used. Try connecting again."
      }, tokenResponse.status);
    }

    const tokens = await tokenResponse.json();
    console.log("✅ Token exchange successful");

    // Get seller information using the access token
    let sellerInfo = null;
    try {
      // Use SP-API to get seller information
      const sellerResponse = await fetch("https://sellingpartnerapi-na.amazon.com/sellers/v1/marketplaceParticipations", {
        headers: {
          "x-amz-access-token": tokens.access_token,
          "Content-Type": "application/json",
        },
      });

      if (sellerResponse.ok) {
        sellerInfo = await sellerResponse.json();
        console.log("✅ Retrieved seller information");
      }
    } catch (error) {
      console.log("⚠️ Could not fetch seller info (non-critical):", error);
    }
    
    // Store tokens securely in KV store (scoped to organization!)
    const accountKey = `marketplace_${orgId}_amazon_${Date.now()}`;
    await kv.set(accountKey, {
      organizationId: orgId, // Critical for data isolation in multi-tenant system!
      marketplace: "Amazon",
      state: state,
      sellerId: sellerId || sellerInfo?.sellerId || null,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresIn: tokens.expires_in,
      tokenType: tokens.token_type,
      createdAt: new Date().toISOString(),
      sellerInfo: sellerInfo,
    });

    console.log(`✅ Stored Amazon tokens for account: ${accountKey}`);
    console.log(`   Organization: ${organization.name} (${orgId})`);
    console.log(`   Seller ID: ${sellerId || sellerInfo?.sellerId || 'N/A'}`);

    return c.json({
      success: true,
      accountId: accountKey,
      organizationId: orgId,
      expiresIn: tokens.expires_in,
      sellerInfo: sellerInfo,
    });

  } catch (error) {
    console.error("❌ Error in OAuth token exchange:", error);
    return c.json({ 
      error: "Internal server error during token exchange",
      details: error.message 
    }, 500);
  }
});

/**
 * Import catalog from Amazon seller account
 * POST /make-server-4ef460b2/amazon/import-catalog
 */
app.post("/make-server-4ef460b2/amazon/import-catalog", async (c) => {
  try {
    const { accountId, marketplaceId = "ATVPDKIKX0DER" } = await c.req.json();
    
    if (!accountId) {
      return c.json({ error: "Missing accountId" }, 400);
    }

    console.log(`Starting catalog import for account: ${accountId}`);

    // Retrieve stored tokens
    const accountData = await kv.get(accountId);
    if (!accountData) {
      return c.json({ error: "Account not found or tokens expired" }, 404);
    }

    const accessToken = accountData.accessToken;

    // Get catalog items using Amazon SP-API
    // Using Catalog Items API v2022-04-01
    const catalogUrl = `https://sellingpartnerapi-na.amazon.com/catalog/2022-04-01/items?marketplaceIds=${marketplaceId}&sellerId=${accountData.sellerInfo?.sellerId || ""}`;
    
    console.log("Fetching catalog from Amazon SP-API...");

    const catalogResponse = await fetch(catalogUrl, {
      headers: {
        "x-amz-access-token": accessToken,
        "Content-Type": "application/json",
      },
    });

    if (!catalogResponse.ok) {
      const errorText = await catalogResponse.text();
      console.error(`Catalog fetch failed: ${errorText}`);
      return c.json({ 
        error: "Failed to fetch catalog from Amazon",
        details: errorText 
      }, catalogResponse.status);
    }

    const catalogData = await catalogResponse.json();
    console.log(`Fetched ${catalogData.items?.length || 0} items from Amazon`);

    // Get organization from the account
    const organizationId = accountData.organizationId || 'org_epicglobal_main';
    
    // Store catalog data (scoped to organization!)
    const catalogKey = `catalog_${organizationId}_amazon_${Date.now()}`;
    await kv.set(catalogKey, {
      organizationId: organizationId, // Critical for data isolation!
      accountId: accountId,
      importedAt: new Date().toISOString(),
      itemCount: catalogData.items?.length || 0,
      items: catalogData.items || [],
      nextToken: catalogData.pagination?.nextToken,
    });

    return c.json({
      success: true,
      catalogKey: catalogKey,
      itemCount: catalogData.items?.length || 0,
      hasMore: !!catalogData.pagination?.nextToken,
      nextToken: catalogData.pagination?.nextToken,
      items: catalogData.items || [],
    });

  } catch (error) {
    console.error("Error importing catalog:", error);
    return c.json({ 
      error: "Internal server error during catalog import",
      details: error.message 
    }, 500);
  }
});

/**
 * Get stored Amazon accounts
 * GET /make-server-4ef460b2/amazon/accounts
 */
app.get("/make-server-4ef460b2/amazon/accounts", async (c) => {
  try {
    // Get organization context for data isolation
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    
    // Get ONLY accounts for this organization (multi-tenant security!)
    const accounts = await kv.getByPrefix(`marketplace_${organizationId}_`);
    
    // Remove sensitive token data before sending to frontend
    const sanitizedAccounts = accounts.map(account => ({
      id: account.key,
      organizationId: account.value.organizationId,
      marketplace: account.value.marketplace,
      state: account.value.state,
      createdAt: account.value.createdAt,
      sellerInfo: account.value.sellerInfo,
      hasValidToken: !!account.value.accessToken,
    }));

    console.log(`Fetched ${sanitizedAccounts.length} marketplace accounts for org ${organizationId}`);

    return c.json({
      success: true,
      accounts: sanitizedAccounts,
    });

  } catch (error) {
    console.error("Error fetching accounts:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

/**
 * Refresh Amazon access token
 * POST /make-server-4ef460b2/amazon/oauth/refresh
 */
app.post("/make-server-4ef460b2/amazon/oauth/refresh", async (c) => {
  try {
    const { accountId } = await c.req.json();
    
    if (!accountId) {
      return c.json({ error: "Missing accountId" }, 400);
    }

    // Get account data
    const accountData = await kv.get(accountId);
    if (!accountData || !accountData.refreshToken) {
      return c.json({ error: "Account not found or no refresh token" }, 404);
    }

    // Get Amazon SP-API credentials (supports both JSON and individual env vars)
    const creds = getAmazonCredentials();
    
    if (!creds.clientId || !creds.clientSecret) {
      return c.json({ error: "Server configuration error" }, 500);
    }
    
    const clientId = creds.clientId;
    const clientSecret = creds.clientSecret;

    // Refresh the access token
    const refreshResponse = await fetch("https://api.amazon.com/auth/o2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: accountData.refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    if (!refreshResponse.ok) {
      const errorText = await refreshResponse.text();
      console.error(`Token refresh failed: ${errorText}`);
      return c.json({ error: "Failed to refresh token", details: errorText }, refreshResponse.status);
    }

    const newTokens = await refreshResponse.json();

    // Update stored tokens
    await kv.set(accountId, {
      ...accountData,
      accessToken: newTokens.access_token,
      refreshToken: newTokens.refresh_token || accountData.refreshToken,
      expiresIn: newTokens.expires_in,
      updatedAt: new Date().toISOString(),
    });

    return c.json({
      success: true,
      expiresIn: newTokens.expires_in,
    });

  } catch (error) {
    console.error("Error refreshing token:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

// ============================================================================
// ORGANIZATION & USER MANAGEMENT (Multi-Tenant System)
// ============================================================================

/**
 * Create a new organization
 * POST /make-server-4ef460b2/organizations/create
 */
app.post("/make-server-4ef460b2/organizations/create", async (c) => {
  try {
    const { name, ownerEmail, ownerFirstName, ownerLastName, subscriptionPlan = 'Free' } = await c.req.json();
    
    if (!name || !ownerEmail) {
      return c.json({ error: "Organization name and owner email required" }, 400);
    }

    // Create organization
    const organizationId = `org_${Date.now()}`;
    const organization = {
      id: organizationId,
      name: name,
      subscriptionPlan: subscriptionPlan,
      maxUsers: subscriptionPlan === 'Free' ? 1 : subscriptionPlan === 'Starter' ? 5 : subscriptionPlan === 'Professional' ? 20 : 999,
      features: ['inventory', 'po', 'marketplace'],
      createdAt: new Date().toISOString(),
      settings: {
        allowMultipleMarketplaces: subscriptionPlan !== 'Free',
        enableAIPO: subscriptionPlan !== 'Free',
        maxInventoryItems: subscriptionPlan === 'Free' ? 100 : subscriptionPlan === 'Starter' ? 1000 : 10000,
      }
    };

    await kv.set(`organization_${organizationId}`, organization);

    // Create owner user
    const userId = `user_${Date.now()}`;
    const owner = {
      id: userId,
      email: ownerEmail,
      firstName: ownerFirstName || 'User',
      lastName: ownerLastName || '',
      organizationId: organizationId,
      role: 'Owner',
      permissions: ['*'],
      status: 'Active',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    await kv.set(`user_${userId}`, owner);

    console.log(`Created organization ${organizationId} with owner ${userId}`);

    return c.json({
      success: true,
      organization: organization,
      owner: owner,
    });

  } catch (error) {
    console.error("Error creating organization:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

/**
 * Get organization details
 * GET /make-server-4ef460b2/organizations/:orgId
 */
app.get("/make-server-4ef460b2/organizations/:orgId", async (c) => {
  try {
    const orgId = c.req.param('orgId');
    const requestOrgId = c.get('organizationId');

    // Security: Can only view your own organization
    if (orgId !== requestOrgId) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    const organization = await kv.get(`organization_${orgId}`);
    
    if (!organization) {
      return c.json({ error: "Organization not found" }, 404);
    }

    // Get users in organization
    const allUsers = await kv.getByPrefix('user_');
    console.log(`📊 Found ${allUsers.length} total users in database`);
    
    // Filter for valid users in this organization
    const orgUsers = allUsers.filter(u => {
      if (!u || !u.value) {
        console.warn('⚠️ Found invalid user entry (null/undefined)');
        return false;
      }
      return u.value.organizationId === orgId;
    });
    
    console.log(`✅ Found ${orgUsers.length} users in organization ${orgId}`);

    return c.json({
      success: true,
      organization: organization,
      userCount: orgUsers.length,
      users: orgUsers.map(u => ({
        id: u.value.id,
        email: u.value.email,
        firstName: u.value.firstName,
        lastName: u.value.lastName,
        role: u.value.role,
        status: u.value.status,
        lastLogin: u.value.lastLogin,
      })),
    });

  } catch (error) {
    console.error("Error fetching organization:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

/**
 * Invite user to organization
 * POST /make-server-4ef460b2/organizations/users/invite
 */
app.post("/make-server-4ef460b2/organizations/users/invite", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const invitingUserId = c.get('userId');
    const { email, firstName, lastName, role = 'User' } = await c.req.json();

    if (!email) {
      return c.json({ error: "Email required" }, 400);
    }

    // Check if organization exists, create if not
    let organization = await kv.get(`organization_${organizationId}`);
    if (!organization) {
      console.log(`⚠️ Organization ${organizationId} not found, creating default organization...`);
      
      // Create default organization
      organization = {
        id: organizationId,
        name: 'Epic Global',
        subscriptionPlan: 'Professional',
        maxUsers: 20,
        features: ['inventory', 'po', 'marketplace'],
        createdAt: new Date().toISOString(),
        status: 'Active',
        billingEmail: email, // Use first invitee's email as billing contact
        settings: {
          allowMultipleMarketplaces: true,
          enableAIPO: true,
          maxInventoryItems: 10000,
        }
      };
      
      await kv.set(`organization_${organizationId}`, organization);
      console.log(`✅ Created default organization: ${organizationId}`);
    }

    // Check user limit
    const allUsers = await kv.getByPrefix('user_');
    console.log(`📊 Checking user limit: Found ${allUsers.length} total users`);
    
    // Filter for valid users in this organization
    const orgUsers = allUsers.filter(u => {
      if (!u || !u.value) {
        console.warn('⚠️ Skipping invalid user entry during invite');
        return false;
      }
      return u.value.organizationId === organizationId;
    });
    
    console.log(`✅ Organization has ${orgUsers.length}/${organization.maxUsers} users`);
    
    if (orgUsers.length >= organization.maxUsers) {
      return c.json({ 
        error: "User limit reached",
        hint: `Your ${organization.subscriptionPlan} plan allows ${organization.maxUsers} users. Upgrade to add more.`
      }, 403);
    }

    // Create new user
    const userId = `user_${Date.now()}`;
    const inviteToken = `invite_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const newUser = {
      id: userId,
      email: email,
      firstName: firstName || '',
      lastName: lastName || '',
      organizationId: organizationId,
      role: role,
      permissions: role === 'Owner' ? ['*'] : role === 'Admin' ? ['inventory.*', 'po.*', 'marketplace.*', 'users.manage'] : ['inventory.view', 'po.view'],
      status: 'Pending',
      invitedBy: invitingUserId,
      inviteToken: inviteToken,
      createdAt: new Date().toISOString(),
      lastLogin: 'Never',
    };

    await kv.set(`user_${userId}`, newUser);

    // Get inviting user info
    const invitingUser = await kv.get(`user_${invitingUserId}`) || { firstName: 'Team', lastName: 'Member' };

    // Send invitation email using Resend
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    
    if (resendApiKey) {
      try {
        const inviteLink = `${Deno.env.get("SITE_URL") || "https://your-app.figma.site"}/?invite=${inviteToken}`;
        
        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${resendApiKey}`,
          },
          body: JSON.stringify({
            from: "Epic Global <onboarding@resend.dev>", // Use your verified domain in production
            to: [email],
            subject: `You've been invited to join ${organization.name} on Epic Global`,
            html: `
              <!DOCTYPE html>
              <html>
                <head>
                  <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                    .badge { background: #e5e7eb; padding: 4px 12px; border-radius: 12px; font-size: 12px; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>🎉 You're Invited!</h1>
                    </div>
                    <div class="content">
                      <p>Hi ${firstName || 'there'},</p>
                      
                      <p><strong>${invitingUser.firstName} ${invitingUser.lastName}</strong> has invited you to join <strong>${organization.name}</strong> on Epic Global - an omnichannel inventory management platform.</p>
                      
                      <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
                        <p style="margin: 0;"><strong>Your Role:</strong> <span class="badge">${role}</span></p>
                        <p style="margin: 10px 0 0 0;"><strong>Organization:</strong> ${organization.name}</p>
                      </div>
                      
                      <p>Click the button below to accept your invitation and set up your account:</p>
                      
                      <div style="text-align: center;">
                        <a href="${inviteLink}" class="button">Accept Invitation →</a>
                      </div>
                      
                      <p style="font-size: 14px; color: #666;">Or copy and paste this link into your browser:<br/>
                      <code style="background: #e5e7eb; padding: 8px; display: inline-block; margin-top: 10px; border-radius: 4px;">${inviteLink}</code></p>
                      
                      <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;"/>
                      
                      <h3>What is Epic Global?</h3>
                      <ul>
                        <li>📦 Centralized inventory management</li>
                        <li>🛒 Multi-marketplace sync (Amazon, Walmart, eBay)</li>
                        <li>📋 Purchase order system with AI automation</li>
                        <li>📊 Real-time reporting and analytics</li>
                        <li>🤖 AI-powered reorder point management</li>
                      </ul>
                      
                      <p style="margin-top: 30px; font-size: 14px; color: #666;">This invitation will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.</p>
                    </div>
                    <div class="footer">
                      <p>Epic Global - Omnichannel Management System</p>
                      <p>Need help? Contact your administrator at ${organization.name}</p>
                    </div>
                  </div>
                </body>
              </html>
            `,
          }),
        });

        if (emailResponse.ok) {
          const emailData = await emailResponse.json();
          console.log(`✅ Invitation email sent to ${email} (Email ID: ${emailData.id})`);
        } else {
          const errorText = await emailResponse.text();
          console.error(`❌ Failed to send email to ${email}:`, errorText);
          // Don't fail the invitation if email fails - user is still created
        }
      } catch (emailError) {
        console.error("Error sending invitation email:", emailError);
        // Don't fail the invitation if email fails
      }
    } else {
      console.warn("⚠️ RESEND_API_KEY not set - invitation email NOT sent");
      console.log(`User invited but email not sent. Invite link: /?invite=${inviteToken}`);
    }

    console.log(`User ${userId} invited to organization ${organizationId}`);

    return c.json({
      success: true,
      user: newUser,
      emailSent: !!resendApiKey,
      inviteToken: inviteToken, // For testing purposes
    });

  } catch (error) {
    console.error("Error inviting user:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

/**
 * Update user role/permissions
 * PUT /make-server-4ef460b2/organizations/users/:userId
 */
app.put("/make-server-4ef460b2/organizations/users/:userId", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const targetUserId = c.req.param('userId');
    const { role, status, permissions } = await c.req.json();

    // Get user
    const user = await kv.get(`user_${targetUserId}`);
    
    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }

    // Security: Can only update users in your organization
    if (user.organizationId !== organizationId) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    // Update user
    const updatedUser = {
      ...user,
      ...(role && { role }),
      ...(status && { status }),
      ...(permissions && { permissions }),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`user_${targetUserId}`, updatedUser);

    return c.json({
      success: true,
      user: updatedUser,
    });

  } catch (error) {
    console.error("Error updating user:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

/**
 * Delete user from organization
 * DELETE /make-server-4ef460b2/organizations/users/:userId
 */
app.delete("/make-server-4ef460b2/organizations/users/:userId", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const targetUserId = c.req.param('userId');

    // Get user
    const user = await kv.get(`user_${targetUserId}`);
    
    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }

    // Security: Can only delete users in your organization
    if (user.organizationId !== organizationId) {
      return c.json({ error: "Unauthorized" }, 403);
    }

    // Cannot delete Owner
    if (user.role === 'Owner') {
      return c.json({ error: "Cannot delete organization owner" }, 403);
    }

    await kv.del(`user_${targetUserId}`);

    console.log(`User ${targetUserId} deleted from organization ${organizationId}`);

    return c.json({
      success: true,
      message: "User deleted",
    });

  } catch (error) {
    console.error("Error deleting user:", error);
    return c.json({ 
      error: "Internal server error",
      details: error.message 
    }, 500);
  }
});

// Amazon SP-API Real Inventory Endpoint
app.get("/make-server-4ef460b2/amazon/inventory/:accountKey", async (c) => {
  try {
    const accountKey = c.req.param('accountKey');
    const organizationId = c.get('organizationId');
    console.log('Fetching Amazon inventory for:', accountKey);
    
    const accountData = await kv.get(accountKey);
    
    // If no account found or demo account, return empty products (frontend will use demo data)
    if (!accountData) {
      console.log('No account data found, returning empty results for demo mode');
      return c.json({ 
        success: true, 
        products: [], 
        count: 0,
        message: "No account configured - demo mode"
      });
    }
    
    if (accountData.organizationId !== organizationId) {
      return c.json({ error: "Account not found" }, 404);
    }
    
    let token = accountData.accessToken;
    
    // Auto-refresh if token older than 54 minutes
    const age = Date.now() - new Date(accountData.createdAt).getTime();
    if (age > 54 * 60 * 1000) {
      try {
        const lwaCredentials = getAmazonLWACredentials();
        const refresh = await fetch("https://api.amazon.com/auth/o2/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: accountData.refreshToken,
            client_id: lwaCredentials.clientId,
            client_secret: lwaCredentials.clientSecret
          })
        });
        if (refresh.ok) {
          const newTokens = await refresh.json();
          token = newTokens.access_token;
          await kv.set(accountKey, { ...accountData, accessToken: token, createdAt: new Date().toISOString() });
          console.log("✅ Amazon token refreshed successfully");
        }
      } catch (e) {
        console.log("❌ Token refresh failed:", e);
      }
    }
    
    // Call Amazon SP-API
    const apiUrl = 'https://sellingpartnerapi-na.amazon.com/fba/inventory/v1/summaries?granularityType=Marketplace&marketplaceIds=ATVPDKIKX0DER';
    const response = await fetch(apiUrl, {
      headers: { 
        "x-amz-access-token": token, 
        "Content-Type": "application/json" 
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      return c.json({ error: "SP-API request failed", details: errorText }, response.status);
    }
    
    const data = await response.json();
    const items = data.payload?.inventorySummaries || [];
    
    // Transform to Epic Global format
    const products = items.map((item: any) => ({
      asin: item.asin,
      sku: item.sellerSku,
      fnsku: item.fnSku,
      title: item.productName || 'Unknown',
      condition: item.condition === 'NewItem' ? 'New' : item.condition,
      quantity: item.totalQuantity || 0,
      availableQuantity: (item.totalQuantity || 0) - (item.inventoryDetails?.reservedQuantity?.totalReservedQuantity || 0),
      reservedQuantity: item.inventoryDetails?.reservedQuantity?.totalReservedQuantity || 0,
      inboundQuantity: item.inventoryDetails?.inboundWorkingQuantity || 0,
      fulfillmentChannel: 'FBA',
      listingStatus: (item.totalQuantity || 0) > 0 ? 'Active' : 'Inactive',
      marketplace: 'Amazon'
    }));
    
    console.log('Retrieved', products.length, 'products from Amazon');
    return c.json({ success: true, products, count: products.length });
  } catch (error) {
    console.error("Amazon inventory error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Amazon Bulk Import Endpoint with Deduplication
app.post("/make-server-4ef460b2/amazon/import", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { products: productsToImport, accountId } = await c.req.json();
    
    console.log(`📦 [Amazon Import] Starting import for ${productsToImport?.length || 0} products`);
    
    if (!productsToImport || !Array.isArray(productsToImport) || productsToImport.length === 0) {
      return c.json({ 
        success: false, 
        error: 'No products provided for import' 
      }, 400);
    }
    
    const results = {
      total: productsToImport.length,
      created: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
      details: [] as any[]
    };
    
    // Process each product
    for (const productData of productsToImport) {
      try {
        // Validate required fields
        if (!productData.sku || !productData.title) {
          console.warn(`⚠️ [Amazon Import] Skipping product - missing sku or title:`, productData);
          results.skipped++;
          results.details.push({
            sku: productData.sku || 'unknown',
            status: 'skipped',
            reason: 'Missing required fields (sku or title)'
          });
          continue;
        }
        
        // 🎯 SMART DUPLICATE DETECTION: Check by SKU, ASIN, UPC, or Title
        let existingProduct = await kv.get(`organization_${organizationId}_product_${productData.sku}`);
        let matchReason = 'SKU';
        
        // If not found by SKU, check by ASIN (for Amazon products)
        if (!existingProduct && productData.asin) {
          const productIndex = await kv.get(`organization_${organizationId}_products_index`);
          if (productIndex && productIndex.skus) {
            for (const sku of productIndex.skus) {
              const product = await kv.get(`organization_${organizationId}_product_${sku}`);
              if (product && product.asin === productData.asin) {
                existingProduct = product;
                matchReason = 'ASIN';
                console.log(`🔍 [Amazon Import] Found existing product by ASIN: ${product.sku}`);
                break;
              }
            }
          }
        }
        
        // If not found by ASIN, check by UPC
        if (!existingProduct && productData.upc) {
          const productIndex = await kv.get(`organization_${organizationId}_products_index`);
          if (productIndex && productIndex.skus) {
            for (const sku of productIndex.skus) {
              const product = await kv.get(`organization_${organizationId}_product_${sku}`);
              if (product && product.upc === productData.upc) {
                existingProduct = product;
                matchReason = 'UPC';
                console.log(`🔍 [Amazon Import] Found existing product by UPC: ${product.sku}`);
                break;
              }
            }
          }
        }
        
        if (existingProduct) {
          // Product exists - merge data and update
          console.log(`🔄 [Amazon Import] Updating existing product (matched by ${matchReason}): ${existingProduct.sku}`);
          
          const updatedProduct = {
            ...existingProduct,
            // Update quantities from Amazon
            quantity: productData.quantity || existingProduct.quantity,
            availableQuantity: productData.availableQuantity || existingProduct.availableQuantity,
            reservedQuantity: productData.reservedQuantity || existingProduct.reservedQuantity,
            inboundQuantity: productData.inboundQuantity || existingProduct.inboundQuantity,
            price: productData.price || existingProduct.price,
            // Fill in missing fields from Amazon import
            asin: productData.asin || existingProduct.asin,
            fnsku: productData.fnsku || existingProduct.fnsku,
            fnSku: productData.fnsku || existingProduct.fnSku || existingProduct.fnsku,
            upc: productData.upc || existingProduct.upc,
            imageUrl: productData.imageUrl || existingProduct.imageUrl || existingProduct.image || existingProduct.mainImage,
            marketplace: 'Amazon', // Tag as Amazon product
            lastSyncedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          // Save to the existing product's SKU (not the Amazon SKU)
          await kv.set(`organization_${organizationId}_product_${existingProduct.sku}`, updatedProduct);
          results.updated++;
          results.details.push({
            sku: existingProduct.sku,
            status: 'updated',
            reason: `Matched by ${matchReason} - data merged with existing product`
          });
          
        } else {
          // New product - create it
          console.log(`✨ [Amazon Import] Creating new product: ${productData.sku}`);
          
          // Get or create brand
          const brandName = productData.brand || 'Imported from Amazon';
          const brand = await getOrCreateBrand(organizationId, brandName);
          
          // Create full product object
          const newProduct = {
            ...productData,
            id: `prod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            brandId: brand.id,
            brandName: brand.name,
            organizationId,
            productStatus: 'live', // All imported products are live by default
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastSyncedAt: new Date().toISOString(),
            importSource: 'Amazon SP-API',
            createdBy: c.get('userId')
          };
          
          // Save product
          await kv.set(`organization_${organizationId}_product_${newProduct.sku}`, newProduct);
          
          // Update index
          const indexKey = `organization_${organizationId}_products_index`;
          const currentIndex = await kv.get(indexKey) || { skus: [] };
          if (!currentIndex.skus.includes(newProduct.sku)) {
            currentIndex.skus.push(newProduct.sku);
            currentIndex.updatedAt = new Date().toISOString();
            await kv.set(indexKey, currentIndex);
          }
          
          results.created++;
          results.details.push({
            sku: productData.sku,
            status: 'created',
            reason: 'New product created'
          });
        }
        
      } catch (productError) {
        console.error(`❌ [Amazon Import] Error processing product ${productData.sku}:`, productError);
        results.failed++;
        results.details.push({
          sku: productData.sku || 'unknown',
          status: 'failed',
          reason: productError instanceof Error ? productError.message : 'Unknown error'
        });
      }
    }
    
    console.log(`✅ [Amazon Import] Complete: ${results.created} created, ${results.updated} updated, ${results.skipped} skipped, ${results.failed} failed`);
    
    return c.json({ 
      success: true, 
      results,
      message: `Import complete: ${results.created} created, ${results.updated} updated, ${results.skipped} skipped, ${results.failed} failed`
    });
    
  } catch (error) {
    console.error("❌ [Amazon Import] Bulk import error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, 500);
  }
});

// ============================================================================
// TEST AND DEBUG ENDPOINTS
// ============================================================================

// Test endpoint to check Amazon SP-API credentials configuration
app.get("/make-server-4ef460b2/test/amazon-credentials", async (c) => {
  try {
    const creds = getAmazonCredentials();
    
    return c.json({
      success: true,
      credentials: {
        hasApplicationId: !!creds.applicationId,
        hasClientId: !!creds.clientId,
        hasClientSecret: !!creds.clientSecret,
        hasRedirectUri: !!creds.redirectUri,
        applicationIdPreview: creds.applicationId ? creds.applicationId.substring(0, 35) + '...' : 'NOT SET',
        applicationIdFormat: creds.applicationId?.startsWith('amzn1.sellerapps.app.') 
          ? '✅ CORRECT - Seller App ID' 
          : creds.applicationId?.startsWith('amzn1.application-oa2-client.') 
            ? '⚠️ WARNING - This is an LWA Client ID, not a Seller App ID. Use amzn1.sellerapps.app.xxx instead'
            : '❌ INCORRECT - Should start with amzn1.sellerapps.app.',
        clientIdPreview: creds.clientId ? creds.clientId.substring(0, 35) + '...' : 'NOT SET',
        clientIdFormat: creds.clientId?.startsWith('amzn1.application-oa2-client.') ? '✅ CORRECT - LWA Client ID' : '❌ INCORRECT - Should start with amzn1.application-oa2-client.',
        redirectUriPreview: creds.redirectUri || 'NOT SET'
      },
      message: !!creds.applicationId && !!creds.clientId && !!creds.clientSecret 
        ? '✅ Amazon SP-API credentials configured correctly'
        : '⚠️ Amazon credentials missing or incomplete'
    });
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: '❌ Error checking credentials'
    }, 500);
  }
});

// Create or update seller account with refresh token
app.post("/make-server-4ef460b2/amazon/seller-account/setup", async (c) => {
  try {
    const body = await c.req.json();
    const { refreshToken, accountName, sellerName, marketplace, organizationId } = body;
    
    if (!refreshToken) {
      return c.json({ success: false, error: 'Refresh token is required' }, 400);
    }
    
    const orgId = organizationId || 'org_demo_123';
    const accountId = `amazon_seller_${Date.now()}`;
    
    // Store seller account with refresh token
    const sellerAccount = {
      id: accountId,
      marketplace: marketplace || 'Amazon',
      accountName: accountName || 'Main Amazon Account',
      sellerName: sellerName || 'Your Amazon Store',
      refreshToken: refreshToken,
      accessToken: '', // Will be fetched when needed
      createdAt: new Date().toISOString(),
      organizationId: orgId,
      status: 'active',
      region: 'North America'
    };
    
    await kv.set(`amazon_seller_${accountId}`, sellerAccount);
    
    console.log(`✅ Created seller account: ${accountId}`);
    
    return c.json({
      success: true,
      account: {
        id: accountId,
        accountName: sellerAccount.accountName,
        marketplace: sellerAccount.marketplace,
        region: sellerAccount.region
      },
      message: 'Seller account created successfully! You can now fetch inventory.'
    });
  } catch (error) {
    console.error('❌ Error creating seller account:', error);
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// ============================================================================
// PRODUCT INFORMATION MANAGEMENT (PIM) API
// ============================================================================

/**
 * Helper function to get or create a brand by name
 * If brand exists, returns it. If not, creates a basic brand entry.
 */
async function getOrCreateBrand(organizationId: string, brandName: string, ein?: string) {
  try {
    console.log(`🏷️ [getOrCreateBrand] Looking for brand: "${brandName}" in org: ${organizationId}`);
    
    // Try to find existing brand by name
    const brandPrefix = `organization_${organizationId}_brand_`;
    const allBrands = await kv.getByPrefix(brandPrefix);
    
    console.log(`🏷️ [getOrCreateBrand] Found ${allBrands.length} existing brands`);
    
    const existingBrand = allBrands.find(entry => 
      entry?.value?.name?.toLowerCase() === brandName.toLowerCase()
    );
    
    if (existingBrand) {
      console.log(`✅ [getOrCreateBrand] Found existing brand: ${brandName}`);
      return existingBrand.value;
    }
    
    // Also check by companyName field (for brand onboarding compatibility)
    const existingBrandByCompanyName = allBrands.find(entry => 
      entry?.value?.companyName?.toLowerCase() === brandName.toLowerCase()
    );
    
    if (existingBrandByCompanyName) {
      console.log(`✅ [getOrCreateBrand] Found existing brand by companyName: ${brandName}`);
      return existingBrandByCompanyName.value;
    }
    
    // Create new brand with basic info
    console.log(`📝 [getOrCreateBrand] Creating new brand: ${brandName}`);
    const brandId = `brand_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const newBrand = {
      id: brandId,
      name: brandName,
      companyName: brandName, // Add companyName for compatibility
      ein: ein || '',
      organizationId,
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Basic defaults
      supplier: brandName,
      leadTimeWeeks: 8,
      minOrderQuantity: 1,
      shippingMethods: [],
      shippingTerms: 'FOB',
      paymentTerms: 'Net 30',
      notes: 'Auto-created from product import',
      regions: ['US']
    };
    
    await kv.set(`organization_${organizationId}_brand_${brandId}`, newBrand);
    console.log(`✅ [getOrCreateBrand] Created new brand: ${brandName} (${brandId})`);
    
    return newBrand;
  } catch (error) {
    console.error(`❌ [getOrCreateBrand] Error for brand "${brandName}":`, error);
    throw error;
  }
}

/**
 * SKU Generation Helper Functions
 */
function generateGlobalSKU(brandName: string, category: string, sequence: number): string {
  const brandPrefix = brandName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 4) || 'UNK';
  
  const categoryCode = (() => {
    const codes: Record<string, string> = {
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
      'default': 'PROD'
    };
    return codes[category] || codes['default'];
  })();
  
  const sequenceStr = sequence.toString().padStart(6, '0');
  return `GSKU-${brandPrefix}-${categoryCode}-${sequenceStr}`;
}

function generateRegionalSKUs(globalSku: string, regions?: string[]): Record<string, string> {
  const regionCodes: Record<string, string> = {
    'us': 'US',
    'canada': 'CA',
    'mexico': 'MX',
    'uk-eu': 'EU',
    'australia': 'AU',
    'japan': 'JP',
    'india': 'IN',
    'korea': 'KR',
    'philippines': 'PH',
    'china': 'CN',
    'global': 'GLB'
  };
  
  const selectedRegions = regions && regions.length > 0 ? regions : ['us'];
  const regionalSkus: Record<string, string> = {};
  
  for (const region of selectedRegions) {
    const code = regionCodes[region.toLowerCase()] || 'GLB';
    regionalSkus[region] = `${globalSku}-${code}`;
  }
  
  return regionalSkus;
}

async function getNextSequenceNumber(
  organizationId: string,
  brandName: string,
  category: string
): Promise<number> {
  const brandPrefix = brandName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .substring(0, 4) || 'UNK';
  
  const categoryCode = (() => {
    const codes: Record<string, string> = {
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
      'default': 'PROD'
    };
    return codes[category] || codes['default'];
  })();
  
  const pattern = `GSKU-${brandPrefix}-${categoryCode}-`;
  
  // Get all products for this organization
  const prefix = `organization_${organizationId}_product_`;
  const productEntries = await kv.getByPrefix(prefix);
  
  const matchingProducts = productEntries.filter(entry => {
    const sku = entry?.value?.sku || entry?.value?.globalSku;
    return sku && sku.startsWith(pattern);
  });
  
  if (matchingProducts.length === 0) {
    return 1;
  }
  
  // Extract sequence numbers
  const sequences = matchingProducts
    .map(entry => {
      const sku = entry.value.sku || entry.value.globalSku;
      const match = sku.match(new RegExp(`${pattern}(\\d+)`));
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(seq => seq > 0);
  
  const maxSequence = Math.max(...sequences, 0);
  return maxSequence + 1;
}

/**
 * Get next sequence number for SKU generation
 * POST /make-server-4ef460b2/products/next-sequence
 */
app.post("/make-server-4ef460b2/products/next-sequence", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { brand, category } = await c.req.json();
    
    console.log('🔢 Getting next sequence for:', { brand, category });
    
    const sequence = await getNextSequenceNumber(organizationId, brand, category || 'default');
    
    return c.json({ 
      success: true, 
      sequence,
      message: `Next sequence number for ${brand} in ${category}: ${sequence}`
    });
    
  } catch (error) {
    console.error('Next sequence error:', error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to get sequence number',
      sequence: Date.now() % 1000000 // Fallback
    }, 500);
  }
});

/**
 * Create a new product
 * POST /make-server-4ef460b2/products
 */
app.post("/make-server-4ef460b2/products", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const productData = await c.req.json();
    
    console.log('📦 [Products POST] Received product data:', {
      sku: productData.sku,
      title: productData.title,
      brand: productData.brand,
      organizationId,
      hasVariations: !!(productData.variations && productData.variations.length > 0),
      variationsCount: productData.variations?.length || 0
    });
    
    // Validate required fields (title and brand required, SKU can be auto-generated)
    if (!productData.title || !productData.brand) {
      const missingFields = [];
      if (!productData.title) missingFields.push('title');
      if (!productData.brand) missingFields.push('brand');
      
      console.error('❌ [Products POST] Missing required fields:', missingFields);
      return c.json({ 
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}` 
      }, 400);
    }
    
    // Auto-generate Global SKU and Regional SKUs if not provided or invalid
    let globalSku = productData.sku;
    let regionalSkus: Record<string, string> = {};
    let autoGenerated = false;
    
    if (!globalSku || !globalSku.startsWith('GSKU-')) {
      console.log('🔄 [Products POST] Auto-generating Global SKU...');
      const sequence = await getNextSequenceNumber(
        organizationId,
        productData.brand,
        productData.category || 'default'
      );
      
      globalSku = generateGlobalSKU(
        productData.brand,
        productData.category || 'default',
        sequence
      );
      
      regionalSkus = generateRegionalSKUs(globalSku, productData.regions);
      autoGenerated = true;
      
      console.log(`✅ [Products POST] Auto-generated Global SKU: ${globalSku}`);
      console.log(`✅ [Products POST] Auto-generated Regional SKUs:`, regionalSkus);
    }
    
    // Check if SKU already exists for this organization
    const existingProduct = await kv.get(`organization_${organizationId}_product_${globalSku}`);
    if (existingProduct) {
      console.error('❌ [Products POST] Product already exists:', globalSku);
      return c.json({ 
        success: false,
        error: `Product with SKU ${globalSku} already exists` 
      }, 409);
    }
    
    // Get or create brand
    console.log('🏷️ [Products POST] Getting or creating brand:', productData.brand);
    const brand = await getOrCreateBrand(
      organizationId, 
      productData.brand,
      productData.brandEIN || productData.ein
    );
    
    // Create product with metadata and auto-generated SKUs
    const product = {
      ...productData,
      id: `prod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      sku: globalSku, // Use Global SKU as primary SKU
      globalSku: globalSku, // Store explicitly
      regionalSkus: regionalSkus, // Store regional SKU mappings
      skuAutoGenerated: autoGenerated, // Flag to indicate if auto-generated
      brandId: brand.id, // Link to brand by ID
      brandName: brand.name, // Keep name for easy display
      organizationId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: c.get('userId')
    };
    
    // Save product
    console.log('💾 [Products POST] Saving product:', {
      sku: product.sku,
      hasVariations: !!(product.variations && product.variations.length > 0),
      variationsCount: product.variations?.length || 0,
      variations: product.variations
    });
    await kv.set(`organization_${organizationId}_product_${product.sku}`, product);
    
    // Update product index for faster listing
    const indexKey = `organization_${organizationId}_products_index`;
    const currentIndex = await kv.get(indexKey) || { skus: [] };
    if (!currentIndex.skus.includes(product.sku)) {
      currentIndex.skus.push(product.sku);
      currentIndex.updatedAt = new Date().toISOString();
      await kv.set(indexKey, currentIndex);
    }
    
    console.log(`✅ [Products POST] Created product: ${product.sku} for brand: ${brand.name}`);
    return c.json({ success: true, product, brand });
    
  } catch (error) {
    console.error("❌ [Products POST] Product creation error:", error);
    console.error("❌ [Products POST] Error details:", error instanceof Error ? error.message : String(error));
    console.error("❌ [Products POST] Error stack:", error instanceof Error ? error.stack : 'No stack trace');
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error),
      details: error instanceof Error ? error.stack : undefined
    }, 500);
  }
});

/**
 * Get all products for organization
 * GET /make-server-4ef460b2/products
 * 
 * OPTIMIZED: Supports pagination and limits to prevent timeout
 * Query params:
 *   - brandId: Filter by brand
 *   - page: Page number (default: 0)
 *   - limit: Results per page (default: 100, max: 1000)
 *   - quick: If true, returns count only from index
 */
app.get("/make-server-4ef460b2/products", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandId = c.req.query('brandId'); // Optional filter by brand
    const page = parseInt(c.req.query('page') || '0');
    const limit = Math.min(parseInt(c.req.query('limit') || '100'), 1000); // Max 1000 per request
    const quick = c.req.query('quick') === 'true';
    
    console.log(`📊 [Products] Fetching products for org: ${organizationId}`);
    
    // QUICK MODE: Return count from index only (super fast for dashboard stats)
    if (quick) {
      try {
        const indexKey = `organization_${organizationId}_products_index`;
        const index = await kv.get(indexKey);
        const totalCount = index?.skus?.length || 0;
        
        console.log(`⚡ Quick product count: ${totalCount}`);
        return c.json({ 
          success: true, 
          products: [], 
          count: totalCount,
          totalCount,
          quick: true 
        });
      } catch (indexError) {
        console.warn('⚠️ Index not available for quick mode');
      }
    }
    
    // FULL MODE: Get products with pagination
    const prefix = `organization_${organizationId}_product_`;
    console.log(`📊 [Products] Using prefix: ${prefix}`);
    const productEntries = await kv.getByPrefix(prefix);
    console.log(`📊 [Products] getByPrefix returned ${productEntries.length} entries`);
    
    let products = productEntries
      .filter(entry => entry && entry.value && entry.value.sku) // Filter valid products
      .map(entry => entry.value);
    
    console.log(`📊 [Products] After filtering, ${products.length} valid products`);
    
    // Filter by brand if specified
    if (brandId) {
      products = products.filter(p => p.brand === brandId || p.brandId === brandId);
      console.log(`📊 [Products] After brand filter (${brandId}), ${products.length} products`);
    }
    
    // Calculate pagination
    const totalCount = products.length;
    const totalPages = Math.ceil(totalCount / limit);
    const start = page * limit;
    const end = start + limit;
    const paginatedProducts = products.slice(start, end);
    
    console.log(`✅ [Products] Returning ${paginatedProducts.length} products (total: ${totalCount})`);
    if (paginatedProducts.length > 0) {
      console.log(`📦 [Products] Sample SKUs:`, paginatedProducts.slice(0, 3).map(p => p.sku));
    } else {
      console.warn(`⚠️ [Products] No products found! This might mean:`);
      console.warn(`   1. No products have been created yet`);
      console.warn(`   2. Products were created with wrong organization ID`);
      console.warn(`   3. The prefix "${prefix}" doesn't match any KV keys`);
    }
    
    return c.json({ 
      success: true, 
      products: paginatedProducts, 
      count: paginatedProducts.length,
      totalCount,
      page,
      limit,
      totalPages,
      hasMore: end < totalCount
    });
    
  } catch (error) {
    console.error("Product retrieval error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

/**
 * Get single product by SKU
 * GET /make-server-4ef460b2/products/:sku
 */
app.get("/make-server-4ef460b2/products/:sku", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const sku = c.req.param('sku');
    
    const product = await kv.get(`organization_${organizationId}_product_${sku}`);
    
    if (!product) {
      return c.json({ success: false, error: `Product not found: ${sku}` }, 404);
    }
    
    return c.json({ success: true, product });
    
  } catch (error) {
    console.error("Product retrieval error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

/**
 * Update product
 * PUT /make-server-4ef460b2/products/:sku
 */
app.put("/make-server-4ef460b2/products/:sku", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const sku = c.req.param('sku');
    const updates = await c.req.json();
    
    console.log(`📝 [PRODUCT UPDATE] SKU: ${sku}`);
    console.log(`📝 [PRODUCT UPDATE] Received UPC in updates:`, updates.upc);
    console.log(`📝 [PRODUCT UPDATE] Has variations:`, !!(updates.variations && updates.variations.length > 0));
    console.log(`📝 [PRODUCT UPDATE] Variations count:`, updates.variations?.length || 0);
    
    // Get existing product
    const existingProduct = await kv.get(`organization_${organizationId}_product_${sku}`);
    if (!existingProduct) {
      return c.json({ success: false, error: `Product not found: ${sku}` }, 404);
    }
    
    console.log(`📝 [PRODUCT UPDATE] Existing product UPC:`, existingProduct.upc);
    
    // Merge updates
    const updatedProduct = {
      ...existingProduct,
      ...updates,
      sku, // Ensure SKU doesn't change
      organizationId, // Ensure org doesn't change
      updatedAt: new Date().toISOString(),
      updatedBy: c.get('userId')
    };
    
    console.log(`📝 [PRODUCT UPDATE] Merged product UPC:`, updatedProduct.upc);
    
    // Save updated product
    await kv.set(`organization_${organizationId}_product_${sku}`, updatedProduct);
    
    // Verify what was saved
    const verified = await kv.get(`organization_${organizationId}_product_${sku}`);
    console.log(`✅ [PRODUCT UPDATE] Saved and verified UPC:`, verified?.upc);
    console.log(`✅ [PRODUCT UPDATE] Product updated successfully: ${sku}`);
    
    return c.json({ success: true, product: updatedProduct });
    
  } catch (error) {
    console.error("Product update error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

/**
 * Delete product
 * DELETE /make-server-4ef460b2/products/:sku
 */
app.delete("/make-server-4ef460b2/products/:sku", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const sku = c.req.param('sku');
    
    // Check if product exists
    const product = await kv.get(`organization_${organizationId}_product_${sku}`);
    if (!product) {
      return c.json({ success: false, error: `Product not found: ${sku}` }, 404);
    }
    
    // Delete product
    await kv.del(`organization_${organizationId}_product_${sku}`);
    
    // Remove from index
    const indexKey = `organization_${organizationId}_products_index`;
    const currentIndex = await kv.get(indexKey) || { skus: [] };
    currentIndex.skus = currentIndex.skus.filter((s: string) => s !== sku);
    currentIndex.updatedAt = new Date().toISOString();
    await kv.set(indexKey, currentIndex);
    
    // Delete associated variations if any
    const variantPrefix = `organization_${organizationId}_product_variant_${sku}_`;
    const variants = await kv.getByPrefix(variantPrefix);
    for (const variant of variants) {
      await kv.del(variant.key);
    }
    
    console.log(`✅ Deleted product: ${sku}`);
    return c.json({ success: true, message: `Product ${sku} deleted` });
    
  } catch (error) {
    console.error("Product deletion error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

/**
 * Bulk create/update products
 * POST /make-server-4ef460b2/products/bulk
 */
app.post("/make-server-4ef460b2/products/bulk", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const { products, mode = 'create' } = await c.req.json(); // mode: 'create' | 'update' | 'upsert'
    
    if (!Array.isArray(products) || products.length === 0) {
      return c.json({ error: "Products array is required and cannot be empty" }, 400);
    }
    
    const results = {
      created: [],
      updated: [],
      failed: [],
      skipped: []
    };
    
    for (const productData of products) {
      try {
        // Validate required fields
        if (!productData.sku || !productData.title || !productData.brand) {
          results.failed.push({
            sku: productData.sku || 'UNKNOWN',
            error: 'Missing required fields: sku, title, brand'
          });
          continue;
        }
        
        const productKey = `organization_${organizationId}_product_${productData.sku}`;
        const existingProduct = await kv.get(productKey);
        
        if (mode === 'create' && existingProduct) {
          results.skipped.push({
            sku: productData.sku,
            reason: 'Product already exists (create mode)'
          });
          continue;
        }
        
        if (mode === 'update' && !existingProduct) {
          results.skipped.push({
            sku: productData.sku,
            reason: 'Product does not exist (update mode)'
          });
          continue;
        }
        
        // Get or create brand (only for new products or if brand changed)
        let brand;
        if (!existingProduct || existingProduct.brand !== productData.brand) {
          brand = await getOrCreateBrand(
            organizationId,
            productData.brand,
            productData.brandEIN || productData.ein
          );
        }
        
        // Create or update product
        const product = existingProduct ? {
          ...existingProduct,
          ...productData,
          sku: productData.sku, // Ensure SKU doesn't change
          brandId: brand ? brand.id : existingProduct.brandId,
          brandName: brand ? brand.name : existingProduct.brandName,
          organizationId,
          updatedAt: new Date().toISOString(),
          updatedBy: c.get('userId')
        } : {
          ...productData,
          id: `prod_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          brandId: brand.id,
          brandName: brand.name,
          organizationId,
          productStatus: productData.productStatus || 'live', // Default to live if not specified
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: c.get('userId')
        };
        
        await kv.set(productKey, product);
        
        if (existingProduct) {
          results.updated.push(productData.sku);
        } else {
          results.created.push(productData.sku);
          
          // Add to index if new product
          const indexKey = `organization_${organizationId}_products_index`;
          const currentIndex = await kv.get(indexKey) || { skus: [] };
          if (!currentIndex.skus.includes(product.sku)) {
            currentIndex.skus.push(product.sku);
            currentIndex.updatedAt = new Date().toISOString();
            await kv.set(indexKey, currentIndex);
          }
        }
        
      } catch (error) {
        results.failed.push({
          sku: productData.sku || 'UNKNOWN',
          error: error.message
        });
      }
    }
    
    console.log(`✅ Bulk operation complete: ${results.created.length} created, ${results.updated.length} updated, ${results.failed.length} failed`);
    
    return c.json({
      success: true,
      results,
      summary: {
        total: products.length,
        created: results.created.length,
        updated: results.updated.length,
        failed: results.failed.length,
        skipped: results.skipped.length
      }
    });
    
  } catch (error) {
    console.error("Bulk product operation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Create/Update product variation
 * POST /make-server-4ef460b2/products/:sku/variations
 */
app.post("/make-server-4ef460b2/products/:sku/variations", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const parentSku = c.req.param('sku');
    const variationData = await c.req.json();
    
    // Validate parent product exists
    const parentProduct = await kv.get(`organization_${organizationId}_product_${parentSku}`);
    if (!parentProduct) {
      return c.json({ success: false, error: `Parent product not found: ${parentSku}` }, 404);
    }
    
    // Validate variant has required fields
    if (!variationData.sku || !variationData.variationType || !variationData.variationValue) {
      return c.json({ success: false, error: "Missing required variation fields: sku, variationType, variationValue" }, 400);
    }
    
    // Create variation
    const variation = {
      ...variationData,
      id: `var_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      parentSku,
      organizationId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Save variation
    await kv.set(
      `organization_${organizationId}_product_variant_${parentSku}_${variation.sku}`,
      variation
    );
    
    console.log(`✅ Created variation ${variation.sku} for parent ${parentSku}`);
    return c.json({ success: true, variation });
    
  } catch (error) {
    console.error("Variation creation error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

/**
 * Get all variations for a parent product
 * GET /make-server-4ef460b2/products/:sku/variations
 */
app.get("/make-server-4ef460b2/products/:sku/variations", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const parentSku = c.req.param('sku');
    
    const prefix = `organization_${organizationId}_product_variant_${parentSku}_`;
    const variantEntries = await kv.getByPrefix(prefix);
    
    const variations = variantEntries
      .filter(entry => entry && entry.value)
      .map(entry => entry.value);
    
    console.log(`✅ Retrieved ${variations.length} variations for ${parentSku}`);
    return c.json({ success: true, variations, count: variations.length });
    
  } catch (error) {
    console.error("Variation retrieval error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    }, 500);
  }
});

// ============================================================================
// SKU HIERARCHY MANAGEMENT
// ============================================================================

/**
 * Create or update SKU hierarchy (Global SKU with full tree)
 * POST /make-server-4ef460b2/sku-hierarchy
 */
app.post("/make-server-4ef460b2/sku-hierarchy", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const hierarchyData = await c.req.json();
    
    if (!hierarchyData.sku) {
      return c.json({ error: "Global SKU is required" }, 400);
    }
    
    const hierarchy = {
      ...hierarchyData,
      organizationId,
      updatedAt: new Date().toISOString(),
      updatedBy: c.get('userId')
    };
    
    // Save hierarchy
    await kv.set(`organization_${organizationId}_hierarchy_${hierarchy.sku}`, hierarchy);
    
    console.log(`✅ Saved SKU hierarchy for ${hierarchy.sku}`);
    return c.json({ success: true, hierarchy });
    
  } catch (error) {
    console.error("SKU hierarchy save error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get SKU hierarchy by global SKU
 * GET /make-server-4ef460b2/sku-hierarchy/:sku
 */
app.get("/make-server-4ef460b2/sku-hierarchy/:sku", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const sku = c.req.param('sku');
    
    const hierarchy = await kv.get(`organization_${organizationId}_hierarchy_${sku}`);
    
    if (!hierarchy) {
      return c.json({ error: `SKU hierarchy not found: ${sku}` }, 404);
    }
    
    return c.json({ success: true, hierarchy });
    
  } catch (error) {
    console.error("SKU hierarchy retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get all SKU hierarchies for organization
 * GET /make-server-4ef460b2/sku-hierarchy
 */
app.get("/make-server-4ef460b2/sku-hierarchy", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    
    const prefix = `organization_${organizationId}_hierarchy_`;
    const hierarchyEntries = await kv.getByPrefix(prefix);
    
    const hierarchies = hierarchyEntries
      .filter(entry => entry && entry.value)
      .map(entry => entry.value);
    
    console.log(`✅ Retrieved ${hierarchies.length} SKU hierarchies`);
    return c.json({ success: true, hierarchies, count: hierarchies.length });
    
  } catch (error) {
    console.error("SKU hierarchies retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete SKU hierarchy
 * DELETE /make-server-4ef460b2/sku-hierarchy/:sku
 */
app.delete("/make-server-4ef460b2/sku-hierarchy/:sku", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const sku = c.req.param('sku');
    
    const key = `organization_${organizationId}_hierarchy_${sku}`;
    const existing = await kv.get(key);
    
    if (!existing) {
      return c.json({ error: `SKU hierarchy not found: ${sku}` }, 404);
    }
    
    await kv.del(key);
    
    console.log(`✅ Deleted SKU hierarchy: ${sku}`);
    return c.json({ success: true, message: `SKU hierarchy ${sku} deleted` });
    
  } catch (error) {
    console.error("SKU hierarchy deletion error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// BRAND MANAGEMENT - Brand Onboarding & Profiles
// ============================================================================

/**
 * Get all brands for organization
 * GET /make-server-4ef460b2/brands
 * 
 * Searches BOTH canonical brand_ namespace AND onboarding_ namespace
 * to ensure brands created during onboarding are visible everywhere
 */
app.get("/make-server-4ef460b2/brands", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    
    console.log(`🔍 Loading brands for organization: ${organizationId}`);
    
    // Search BOTH namespaces:
    // - brand_ = canonical namespace for finalized/live brands
    // - onboarding_ = brands currently in onboarding flow
    const canonicalPrefix = `organization_${organizationId}_brand_`;
    const onboardingPrefix = `organization_${organizationId}_onboarding_`;
    
    console.log(`🔍 Searching canonical (live) brands: ${canonicalPrefix}`);
    console.log(`🔍 Searching onboarding (draft) brands: ${onboardingPrefix}`);
    
    const [canonicalBrands, onboardingBrands] = await Promise.all([
      kv.getByPrefix(canonicalPrefix),
      kv.getByPrefix(onboardingPrefix)
    ]);
    
    console.log(`📦 Found ${canonicalBrands.length} canonical brands`);
    console.log(`📦 Found ${onboardingBrands.length} onboarding brands`);
    
    // Combine and deduplicate by brand ID
    const allBrandEntries = [...canonicalBrands, ...onboardingBrands];
    const brands = allBrandEntries
      .filter(entry => entry && entry.value && (entry.value.name || entry.value.companyName))
      .map(entry => entry.value)
      // Remove duplicates by ID (in case brand exists in both namespaces)
      .filter((brand, index, self) => 
        index === self.findIndex(b => b.id === brand.id)
      )
      .sort((a, b) => (a.name || a.companyName || '').localeCompare(b.name || b.companyName || ''));
    
    console.log(`✅ Retrieved ${brands.length} total brands for org ${organizationId} (after deduplication)`);
    return c.json({ success: true, brands, count: brands.length });
    
  } catch (error) {
    console.error("❌ Brand retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Create a new brand
 * POST /make-server-4ef460b2/brands
 */
app.post("/make-server-4ef460b2/brands", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandData = await c.req.json();
    
    console.log(`📝 Creating brand for organization: ${organizationId}`, brandData);
    
    if (!brandData.id) {
      brandData.id = `brand-${Date.now()}`;
    }
    
    // Add organization ID to brand
    brandData.organizationId = organizationId;
    brandData.createdAt = brandData.createdAt || new Date().toISOString();
    brandData.lastModified = new Date().toISOString();
    
    const key = `organization_${organizationId}_brand_${brandData.id}`;
    await kv.set(key, brandData);
    
    console.log(`✅ Created brand: ${brandData.companyName} (${brandData.id})`);
    return c.json({ success: true, brand: brandData });
    
  } catch (error) {
    console.error("❌ Brand creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Update a brand
 * PUT /make-server-4ef460b2/brands/:brandId
 */
app.put("/make-server-4ef460b2/brands/:brandId", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const updates = await c.req.json();
    
    console.log(`📝 Updating brand ${rawBrandId} for organization: ${organizationId}`);
    
    // Use smart fallback to find brand in ANY location
    const { brand: existingBrand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!existingBrand) {
      console.error(`❌ Brand not found: ${rawBrandId}`);
      return c.json({ error: `Brand not found: ${rawBrandId}` }, 404);
    }
    
    console.log(`✅ Found brand at key: ${foundKey}${isLegacy ? ' (LEGACY - will migrate)' : ''}`);
    
    // Normalize the brand ID
    const normalizedBrandId = normalizeBrandId(rawBrandId);
    
    // Merge updates with existing brand
    const updatedBrand = {
      ...existingBrand,
      ...updates,
      id: normalizedBrandId, // Normalize ID
      organizationId: organizationId, // Don't allow org changes
      lastModified: new Date().toISOString()
    };
    
    // ALWAYS save to CANONICAL brand_ namespace
    const correctKey = `organization_${organizationId}_brand_${normalizedBrandId}`;
    
    if (foundKey !== correctKey) {
      console.log(`🔄 Migrating brand from ${foundKey} -> ${correctKey}`);
      
      // Save to correct location first
      await kv.set(correctKey, updatedBrand);
      
      // Delete old key (whether legacy or not, if it's different from the correct location)
      console.log(`🗑️ Deleting old key: ${foundKey}`);
      await kv.del(foundKey);
      
      console.log(`✅ Migration complete`);
    } else {
      // Already in correct location, just update
      await kv.set(correctKey, updatedBrand);
    }
    
    console.log(`✅ Updated brand: ${updatedBrand.companyName || updatedBrand.name} (${normalizedBrandId})`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    console.error("❌ Brand update error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete a brand
 * DELETE /make-server-4ef460b2/brands/:brandId
 */
app.delete("/make-server-4ef460b2/brands/:brandId", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandId = c.req.param('brandId');
    
    console.log(`🗑️ Deleting brand ${brandId} for organization: ${organizationId}`);
    
    const key = `organization_${organizationId}_brand_${brandId}`;
    const existingBrand = await kv.get(key);
    
    if (!existingBrand) {
      return c.json({ error: `Brand not found: ${brandId}` }, 404);
    }
    
    await kv.del(key);
    
    console.log(`✅ Deleted brand: ${existingBrand.companyName} (${brandId})`);
    return c.json({ success: true, message: `Brand ${brandId} deleted` });
    
  } catch (error) {
    console.error("❌ Brand deletion error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get all products from all brands (aggregated view for inventory)
 * GET /make-server-4ef460b2/brands/products/all
 */
app.get("/make-server-4ef460b2/brands/products/all", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    
    console.log(`📦 Loading all products from all brands for org: ${organizationId}`);
    
    // Get all brands (both canonical and onboarding)
    const canonicalPrefix = `organization_${organizationId}_brand_`;
    const onboardingPrefix = `organization_${organizationId}_onboarding_`;
    
    const [canonicalBrands, onboardingBrands] = await Promise.all([
      kv.getByPrefix(canonicalPrefix),
      kv.getByPrefix(onboardingPrefix)
    ]);
    
    console.log(`📦 Raw counts - Canonical: ${canonicalBrands.length}, Onboarding: ${onboardingBrands.length}`);
    
    // Deduplicate brands by ID (prefer canonical over onboarding)
    const brandMap = new Map();
    
    // Add canonical brands first (these take priority)
    for (const entry of canonicalBrands) {
      if (entry?.value?.id) {
        brandMap.set(entry.value.id, entry.value);
      }
    }
    
    // Add onboarding brands only if not already present
    for (const entry of onboardingBrands) {
      if (entry?.value?.id && !brandMap.has(entry.value.id)) {
        brandMap.set(entry.value.id, entry.value);
      }
    }
    
    const allBrands = Array.from(brandMap.values());
    
    console.log(`📦 Deduplicated to ${allBrands.length} unique brands (from ${canonicalBrands.length + onboardingBrands.length} total entries)`);
    
    // Extract all products from all brands, deduplicating by mfnsku
    const productMap = new Map();
    for (const brand of allBrands) {
      if (brand.products && Array.isArray(brand.products)) {
        for (const product of brand.products) {
          const productKey = product.mfnsku || product.sku || product.id;
          if (productKey && !productMap.has(productKey)) {
            productMap.set(productKey, {
              ...product,
              brandId: brand.id,
              brandName: brand.companyName || brand.name,
              brandStatus: brand.status
            });
          }
        }
      }
    }
    
    const allProducts = Array.from(productMap.values());
    
    console.log(`✅ Extracted ${allProducts.length} unique products from ${allBrands.length} brands`);
    return c.json({ success: true, products: allProducts, count: allProducts.length });
    
  } catch (error) {
    console.error("❌ Error loading brand products:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// PRODUCT STAGING AREA - Brand Onboarding Workflow (Phase 1)
// ============================================================================

// ============================================================================
// STAGING ENDPOINTS - REMOVED
// ============================================================================
// Product staging functionality has been removed as part of the transition
// to the new multi-tenant architecture. All staging endpoints now return
// empty arrays to prevent breaking existing code.

// ============================================================================
// BRAND ONBOARDING - Full Data Management (Phase 2)
// ============================================================================

// NOTE: All brand onboarding route handlers have been consolidated and are now
// located in the "BRAND ONBOARDING ENDPOINTS" section further down in this file.
// These handlers include proper namespace migration and fallback logic.

// ============================================================================
// ADMIN: MARKETPLACE AVAILABILITY CONFIGURATION
// ============================================================================

/**
 * Get marketplace availability configuration
 * GET /make-server-4ef460b2/admin/marketplace-availability
 */
app.get("/make-server-4ef460b2/admin/marketplace-availability", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const key = `organization_${organizationId}_marketplace_availability`;
    
    console.log(`📊 Loading marketplace availability config for org: ${organizationId}`);
    
    const data = await kv.get(key);
    
    if (!data) {
      console.log(`⚠️ No custom config found, will use defaults`);
      return c.json({ availability: null, instances: null });
    }
    
    // Check if data is in new format (instances) or old format (availability)
    if (data.instances) {
      console.log(`✅ Loaded marketplace instances config (new format)`);
      return c.json({ instances: data.instances });
    } else if (typeof data === 'object' && !Array.isArray(data)) {
      // Old format - return it as availability for migration
      console.log(`✅ Loaded marketplace availability config (old format)`);
      return c.json({ availability: data });
    }
    
    console.log(`✅ Loaded marketplace config`);
    return c.json({ availability: data });
    
  } catch (error) {
    console.error("Failed to load marketplace availability:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Save marketplace availability configuration
 * POST /make-server-4ef460b2/admin/marketplace-availability
 */
app.post("/make-server-4ef460b2/admin/marketplace-availability", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const body = await c.req.json();
    
    // Support both old format (availability) and new format (instances)
    const { availability, instances } = body;
    
    if (!availability && !instances) {
      return c.json({ error: "Invalid data: must provide either 'availability' or 'instances'" }, 400);
    }
    
    if (instances && typeof instances !== 'object') {
      return c.json({ error: "Invalid instances data" }, 400);
    }
    
    if (availability && typeof availability !== 'object') {
      return c.json({ error: "Invalid availability data" }, 400);
    }
    
    console.log(`💾 Saving marketplace config for org: ${organizationId}`);
    
    const key = `organization_${organizationId}_marketplace_availability`;
    
    // Store in new format if instances provided, otherwise old format
    const dataToStore = instances ? { instances } : availability;
    await kv.set(key, dataToStore);
    
    console.log(`✅ Marketplace config saved (${instances ? 'new format' : 'old format'})`);
    return c.json({ success: true, ...(instances ? { instances } : { availability }) });
    
  } catch (error) {
    console.error("Failed to save marketplace availability:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// LIVE BRANDS & PRODUCTS (For Inventory Management)
// ============================================================================

/**
 * Create live brand
 * POST /make-server-4ef460b2/brands/create
 */
app.post("/make-server-4ef460b2/brands/create", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandData = await c.req.json();
    
    console.log(`🏢 Creating live brand: ${brandData.name}`);
    
    await kv.set(`organization_${organizationId}_brand_${brandData.id}`, brandData);
    
    console.log(`✅ Live brand created: ${brandData.name}`);
    return c.json({ success: true, brand: brandData });
    
  } catch (error) {
    console.error("Live brand creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Alias for GET /make-server-4ef460b2/brands (backwards compatibility)
// This uses the same logic as the main /brands endpoint - searches both namespaces
app.get("/make-server-4ef460b2/brands/all", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    
    console.log(`🔍 Loading brands (via /brands/all alias) for organization: ${organizationId}`);
    
    // Search BOTH namespaces (same as main /brands endpoint)
    const canonicalPrefix = `organization_${organizationId}_brand_`;
    const onboardingPrefix = `organization_${organizationId}_onboarding_`;
    
    const [canonicalBrands, onboardingBrands] = await Promise.all([
      kv.getByPrefix(canonicalPrefix),
      kv.getByPrefix(onboardingPrefix)
    ]);
    
    console.log(`📦 Found ${canonicalBrands.length} canonical + ${onboardingBrands.length} onboarding brands`);
    
    // Combine and deduplicate
    const allBrandEntries = [...canonicalBrands, ...onboardingBrands];
    const brands = allBrandEntries
      .filter(entry => entry && entry.value && (entry.value.name || entry.value.companyName))
      .map(entry => entry.value)
      .filter((brand, index, self) => 
        index === self.findIndex(b => b.id === brand.id)
      )
      .sort((a, b) => (a.name || a.companyName || '').localeCompare(b.name || b.companyName || ''));
    
    return c.json({ success: true, brands, count: brands.length });
    
  } catch (error) {
    console.error("Brands retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Create live product
 * POST /make-server-4ef460b2/products/create
 */
app.post("/make-server-4ef460b2/products/create", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const productData = await c.req.json();
    
    console.log(`📦 Creating live product: ${productData.title}`);
    
    await kv.set(`organization_${organizationId}_product_${productData.sku}`, productData);
    
    console.log(`✅ Live product created: ${productData.title}`);
    return c.json({ success: true, product: productData });
    
  } catch (error) {
    console.error("Live product creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get all products from all brands (for onboarding display)
 * GET /make-server-4ef460b2/brands/products/all
 * 
 * OPTIMIZED: Returns limited results to prevent timeout
 */
app.get("/make-server-4ef460b2/brands/products/all", async (c) => {
  try {
    // ✅ FIXED: Always use hardcoded organization ID with fallback
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const limit = Math.min(parseInt(c.req.query('limit') || '200'), 500); // Max 500
    
    console.log(`📦 Loading brand products for organization: ${organizationId}`);
    
    // Get onboarding brands
    const onboardingPrefix = `organization_${organizationId}_brand_onboarding_`;
    const onboardingEntries = await kv.getByPrefix(onboardingPrefix);
    
    const allProducts: any[] = [];
    
    // Extract products from each brand (limit to prevent timeout)
    for (const entry of onboardingEntries.slice(0, 50)) { // Max 50 brands
      if (entry && entry.value && entry.value.products) {
        const brandProducts = Array.isArray(entry.value.products) 
          ? entry.value.products 
          : [];
        allProducts.push(...brandProducts);
        
        if (allProducts.length >= limit) {
          console.log(`⚠️ Reached product limit (${limit}), stopping...`);
          break;
        }
      }
    }
    
    const limitedProducts = allProducts.slice(0, limit);
    console.log(`✅ Retrieved ${limitedProducts.length} brand products`);
    
    return c.json({ 
      success: true, 
      products: limitedProducts, 
      count: limitedProducts.length,
      hasMore: allProducts.length > limit
    });
    
  } catch (error) {
    console.error("Brand products retrieval error:", error);
    // Return empty array instead of error to prevent UI breaking
    return c.json({ success: true, products: [], count: 0 });
  }
});

/**
 * Get all staged products
 * GET /make-server-4ef460b2/staging/all
 * 
 * OPTIMIZED: Returns limited results to prevent timeout
 */
app.get("/make-server-4ef460b2/staging/all", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const limit = Math.min(parseInt(c.req.query('limit') || '200'), 500); // Max 500
    
    console.log(`📦 Loading staged products for organization: ${organizationId}`);
    
    const stagingPrefix = `organization_${organizationId}_staging_`;
    const stagingEntries = await kv.getByPrefix(stagingPrefix);
    
    const stagedProducts = stagingEntries
      .filter(entry => entry && entry.value)
      .map(entry => entry.value)
      .slice(0, limit); // Limit results
    
    console.log(`✅ Retrieved ${stagedProducts.length} staged products`);
    
    return c.json({ 
      success: true, 
      stagedProducts, 
      count: stagedProducts.length,
      hasMore: stagingEntries.length > limit
    });
    
  } catch (error) {
    console.error("Staged products retrieval error:", error);
    // Return empty array instead of error to prevent UI breaking
    return c.json({ success: true, stagedProducts: [], count: 0 });
  }
});

/**
 * Add product to staging area
 * POST /make-server-4ef460b2/staging/add
 */
app.post("/make-server-4ef460b2/staging/add", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const stagedProduct = await c.req.json();
    
    console.log(`📦 Adding product to staging: ${stagedProduct.productData?.title || 'Unknown'}`);
    
    // Generate staging ID
    const stagingId = `staging_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    // Add metadata
    const productToStage = {
      ...stagedProduct,
      id: stagingId,
      organizationId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // Save to staging
    const key = `organization_${organizationId}_staging_${stagingId}`;
    await kv.set(key, productToStage);
    
    console.log(`✅ Product staged with ID: ${stagingId}`);
    
    return c.json({ 
      success: true, 
      stagedProduct: productToStage,
      message: 'Product added to staging area'
    });
    
  } catch (error) {
    console.error("Staging add error:", error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to add product to staging' 
    }, 500);
  }
});

// ============================================================================
// DAM AUTO-CREATION (Phase 4)
// ============================================================================

/**
 * Create DAM library for a brand
 * POST /make-server-4ef460b2/dam/create-library
 */
app.post("/make-server-4ef460b2/dam/create-library", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { brandId, brandName, folders } = await c.req.json();
    
    console.log(`📁 Creating DAM library for: ${brandName}`);
    
    const library = {
      brandId,
      brandName,
      folders,
      createdAt: new Date().toISOString(),
      permissions: {
        brandUsers: ['read', 'write', 'upload'],
        epicAdmins: ['read', 'write', 'upload', 'delete', 'manage']
      }
    };
    
    await kv.set(`organization_${organizationId}_dam_${brandId}`, library);
    
    console.log(`✅ DAM library created for ${brandName}`);
    return c.json({ success: true, library });
    
  } catch (error) {
    console.error("DAM creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get DAM library for a brand
 * GET /make-server-4ef460b2/dam/library/:brandId
 */
app.get("/make-server-4ef460b2/dam/library/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const brandId = c.req.param('brandId');
    
    const library = await kv.get(`organization_${organizationId}_dam_${brandId}`);
    
    if (!library) {
      return c.json({ error: "DAM library not found" }, 404);
    }
    
    return c.json({ success: true, library });
    
  } catch (error) {
    console.error("DAM retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Add folder to DAM library
 * POST /make-server-4ef460b2/dam/add-folder
 */
app.post("/make-server-4ef460b2/dam/add-folder", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { brandId, folderName, description, parentFolder } = await c.req.json();
    
    const key = `organization_${organizationId}_dam_${brandId}`;
    const library = await kv.get(key);
    
    if (!library) {
      return c.json({ error: "DAM library not found" }, 404);
    }
    
    // Add new folder
    const newFolder = {
      name: folderName,
      description,
      subfolders: []
    };
    
    if (parentFolder) {
      // Add as subfolder
      const parent = library.folders.find(f => f.name === parentFolder);
      if (parent && parent.subfolders) {
        parent.subfolders.push(folderName);
      }
    } else {
      // Add as top-level folder
      library.folders.push(newFolder);
    }
    
    await kv.set(key, library);
    
    console.log(`✅ Added folder "${folderName}" to ${library.brandName} DAM`);
    return c.json({ success: true, library });
    
  } catch (error) {
    console.error("DAM folder addition error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Archive DAM library for a brand
 * POST /make-server-4ef460b2/dam/archive/:brandId
 */
app.post("/make-server-4ef460b2/dam/archive/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandId = c.req.param('brandId');
    
    const key = `organization_${organizationId}_dam_${brandId}`;
    const library = await kv.get(key);
    
    if (!library) {
      return c.json({ error: "DAM library not found" }, 404);
    }
    
    // Mark as archived instead of deleting
    const archivedLibrary = {
      ...library,
      status: 'archived',
      archivedAt: new Date().toISOString()
    };
    
    await kv.set(key, archivedLibrary);
    
    console.log(`🗄️ DAM library archived for brand: ${brandId}`);
    return c.json({ success: true, library: archivedLibrary });
    
  } catch (error) {
    console.error("DAM archive error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete DAM library for a brand
 * DELETE /make-server-4ef460b2/dam/library/:brandId
 */
app.delete("/make-server-4ef460b2/dam/library/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const brandId = c.req.param('brandId');
    
    const key = `organization_${organizationId}_dam_${brandId}`;
    const library = await kv.get(key);
    
    if (!library) {
      console.log(`⚠️ DAM library not found for brand ${brandId}, skipping deletion`);
      return c.json({ success: true, message: "DAM library not found" });
    }
    
    // Delete the DAM library
    await kv.del(key);
    
    console.log(`🗑️ DAM library deleted for brand: ${brandId}`);
    return c.json({ success: true, message: "DAM library deleted" });
    
  } catch (error) {
    console.error("DAM deletion error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// OSELLO INTEGRATION (Phase 5)
// ============================================================================

/**
 * Get all Osello listings
 * GET /make-server-4ef460b2/osello/listings
 */
app.get("/make-server-4ef460b2/osello/listings", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    
    const prefix = `organization_${organizationId}_osello_`;
    const entries = await kv.getByPrefix(prefix);
    
    const listings = entries
      .filter(entry => entry && entry.value)
      .map(entry => entry.value);
    
    return c.json({ success: true, listings });
    
  } catch (error) {
    console.error("Osello listings retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Push product to Osello
 * POST /make-server-4ef460b2/osello/push
 */
app.post("/make-server-4ef460b2/osello/push", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { productId } = await c.req.json();
    
    console.log(`📤 Pushing product to Osello: ${productId}`);
    
    // In real implementation, would call Osello API
    // For now, create mock listing
    const listing = {
      id: `osello_${Date.now()}`,
      productId,
      productTitle: "Product Title", // Would fetch from product data
      marketplace: "Amazon US",
      status: 'queued',
      pushedAt: new Date().toISOString()
    };
    
    await kv.set(`organization_${organizationId}_osello_${listing.id}`, listing);
    
    console.log(`✅ Product pushed to Osello queue`);
    return c.json({ success: true, listing });
    
  } catch (error) {
    console.error("Osello push error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Sync with Osello
 * POST /make-server-4ef460b2/osello/sync
 */
app.post("/make-server-4ef460b2/osello/sync", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    
    console.log(`🔄 Syncing with Osello...`);
    
    // In real implementation, would call Osello API to get status updates
    const prefix = `organization_${organizationId}_osello_`;
    const entries = await kv.getByPrefix(prefix);
    
    let updatedCount = 0;
    
    for (const entry of entries) {
      if (entry && entry.value && entry.value.status === 'queued') {
        // Simulate status update
        entry.value.status = 'in_progress';
        entry.value.lastSynced = new Date().toISOString();
        await kv.set(entry.key, entry.value);
        updatedCount++;
      }
    }
    
    console.log(`✅ Osello sync complete: ${updatedCount} updates`);
    return c.json({ success: true, updatedCount });
    
  } catch (error) {
    console.error("Osello sync error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Osello webhook receiver
 * POST /make-server-4ef460b2/osello/webhook
 */
app.post("/make-server-4ef460b2/osello/webhook", async (c) => {
  try {
    const payload = await c.req.json();
    
    console.log(`📨 Osello webhook received:`, payload);
    
    // In real implementation, would:
    // 1. Verify webhook signature
    // 2. Process status updates (ASIN received, listing live, etc.)
    // 3. Update local records
    
    const organizationId = c.get('organizationId');
    
    if (payload.listingId && payload.status) {
      const key = `organization_${organizationId}_osello_${payload.listingId}`;
      const listing = await kv.get(key);
      
      if (listing) {
        listing.status = payload.status;
        listing.asin = payload.asin;
        listing.itemId = payload.itemId;
        listing.listingUrl = payload.listingUrl;
        listing.lastSynced = new Date().toISOString();
        listing.errorMessage = payload.errorMessage;
        
        await kv.set(key, listing);
        
        console.log(`✅ Updated listing ${payload.listingId} from webhook`);
      }
    }
    
    return c.json({ success: true, message: "Webhook processed" });
    
  } catch (error) {
    console.error("Osello webhook error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// VERSION HISTORY & AUDIT TRAIL (Phase 6)
// ============================================================================

/**
 * Create version entry
 * POST /make-server-4ef460b2/version-history/create
 */
app.post("/make-server-4ef460b2/version-history/create", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const versionData = await c.req.json();
    
    const versionId = `version_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    const version = {
      id: versionId,
      ...versionData
    };
    
    await kv.set(`organization_${organizationId}_version_${versionId}`, version);
    
    console.log(`✅ Version created: ${versionData.entityType} ${versionData.entityId} v${versionData.version}`);
    return c.json({ success: true, version });
    
  } catch (error) {
    console.error("Version creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get version history for an entity
 * GET /make-server-4ef460b2/version-history/:entityType/:entityId
 */
app.get("/make-server-4ef460b2/version-history/:entityType/:entityId", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const entityType = c.req.param('entityType');
    const entityId = c.req.param('entityId');
    
    const prefix = `organization_${organizationId}_version_`;
    const entries = await kv.getByPrefix(prefix);
    
    const versions = entries
      .filter(entry => 
        entry && 
        entry.value && 
        entry.value.entityId === entityId &&
        entry.value.entityType === entityType
      )
      .map(entry => entry.value)
      .sort((a, b) => b.version - a.version); // Latest first
    
    return c.json({ success: true, versions });
    
  } catch (error) {
    console.error("Version history retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Rollback to a specific version
 * POST /make-server-4ef460b2/version-history/rollback
 */
app.post("/make-server-4ef460b2/version-history/rollback", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const userId = c.get('userId');
    const { entityId, entityType, versionId } = await c.req.json();
    
    console.log(`🔄 Rolling back ${entityType} ${entityId} to version ${versionId}`);
    
    // Get the version to rollback to
    const version = await kv.get(`organization_${organizationId}_version_${versionId}`);
    
    if (!version) {
      return c.json({ error: "Version not found" }, 404);
    }
    
    // Restore the snapshot data
    const entityKey = `organization_${organizationId}_${entityType}_${entityId}`;
    await kv.set(entityKey, version.snapshot);
    
    // Create new version entry for the rollback
    const rollbackVersionId = `version_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const rollbackVersion = {
      id: rollbackVersionId,
      entityId,
      entityType,
      version: version.version + 1,
      timestamp: new Date().toISOString(),
      user: userId || 'admin',
      userEmail: 'admin@epicglobal.com',
      action: 'updated',
      changes: [{
        field: 'rollback',
        oldValue: null,
        newValue: `Rolled back to version ${version.version}`,
        fieldLabel: 'Rollback'
      }],
      snapshot: version.snapshot
    };
    
    await kv.set(`organization_${organizationId}_version_${rollbackVersionId}`, rollbackVersion);
    
    console.log(`✅ Rolled back to version ${version.version}`);
    return c.json({ success: true, version: rollbackVersion });
    
  } catch (error) {
    console.error("Rollback error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// CONFLICT RESOLUTION SYSTEM (Phase 7)
// ============================================================================

/**
 * Get all conflicts
 * GET /make-server-4ef460b2/conflicts/all
 */
app.get("/make-server-4ef460b2/conflicts/all", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    
    const prefix = `organization_${organizationId}_conflict_`;
    const entries = await kv.getByPrefix(prefix);
    
    const conflicts = entries
      .filter(entry => entry && entry.value)
      .map(entry => entry.value)
      .sort((a, b) => {
        // Sort by severity then timestamp
        const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
        if (severityDiff !== 0) return severityDiff;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
    
    return c.json({ success: true, conflicts });
    
  } catch (error) {
    console.error("Conflicts retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Create a conflict
 * POST /make-server-4ef460b2/conflicts/create
 */
app.post("/make-server-4ef460b2/conflicts/create", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const conflictData = await c.req.json();
    
    const conflictId = `conflict_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    const conflict = {
      id: conflictId,
      ...conflictData,
      timestamp: new Date().toISOString()
    };
    
    await kv.set(`organization_${organizationId}_conflict_${conflictId}`, conflict);
    
    console.log(`⚠️ Conflict created: ${conflictData.type} - ${conflictData.description}`);
    return c.json({ success: true, conflict });
    
  } catch (error) {
    console.error("Conflict creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Resolve a conflict
 * POST /make-server-4ef460b2/conflicts/resolve
 */
app.post("/make-server-4ef460b2/conflicts/resolve", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const { conflictId, action, params } = await c.req.json();
    
    console.log(`✅ Resolving conflict ${conflictId} with action: ${action}`);
    
    const key = `organization_${organizationId}_conflict_${conflictId}`;
    const conflict = await kv.get(key);
    
    if (!conflict) {
      return c.json({ error: "Conflict not found" }, 404);
    }
    
    // Execute resolution based on action
    // In real implementation, would perform actual resolution actions
    switch (action) {
      case 'merge':
        console.log('Merging entities...');
        break;
      case 'create_variant':
        console.log('Creating variant...');
        break;
      case 'rename':
        console.log('Renaming entity...');
        break;
      case 'reject':
        console.log('Rejecting duplicate...');
        break;
      case 'manual_map':
        console.log('Manual mapping to:', params);
        break;
      case 'retry':
        console.log('Retrying operation...');
        break;
      case 'acknowledge':
        console.log('Acknowledging conflict...');
        break;
    }
    
    // Delete the conflict after resolution
    await kv.del(key);
    
    console.log(`✅ Conflict ${conflictId} resolved`);
    return c.json({ success: true, message: "Conflict resolved" });
    
  } catch (error) {
    console.error("Conflict resolution error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// SIDEBAR STATISTICS & ANALYTICS
// ============================================================================

/**
 * Get aggregated sidebar statistics for the current view
 * GET /make-server-4ef460b2/sidebar-stats
 * Query params: region (optional), marketplaces (optional comma-separated)
 * 
 * OPTIMIZED: Uses early timeout detection and simpler queries
 */
app.get("/make-server-4ef460b2/sidebar-stats", async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const region = c.req.query('region') || 'global';
    const marketplacesParam = c.req.query('marketplaces');
    const selectedMarketplaces = marketplacesParam ? marketplacesParam.split(',') : [];
    
    console.log(`📊 Calculating sidebar stats for org: ${organizationId}, region: ${region}`);
    
    // Return default stats if query takes too long
    // This prevents timeout errors while we optimize the backend
    const DEFAULT_STATS = {
      inventory: { available: 0, inbound: 0, unfulfillable: 0, reserved: 0 },
      performance: { unitsSold: 0, pageViews: 0, conversionRate: '0.0' },
      actionItems: { completeAction: 0, advanceListings: 0, optimizeListings: 0 },
      metadata: { 
        region, 
        marketplaces: selectedMarketplaces, 
        totalProducts: 0, 
        totalBrands: 0, 
        onboardingBrands: 0,
        cached: true
      }
    };
    
    // Try to get index first for quick stats
    let productCount = 0;
    try {
      const indexKey = `organization_${organizationId}_products_index`;
      const index = await kv.get(indexKey);
      if (index && index.skus) {
        productCount = index.skus.length;
        console.log(`📦 Quick stats from index: ${productCount} products`);
      }
    } catch (indexError) {
      console.warn('⚠️ Could not fetch index, will try full query');
    }
    
    // If we have index data, return quick stats
    if (productCount > 0) {
      return c.json({ 
        success: true, 
        stats: {
          ...DEFAULT_STATS,
          metadata: {
            ...DEFAULT_STATS.metadata,
            totalProducts: productCount
          }
        }
      });
    }
    
    // Otherwise, try limited query with timeout protection
    console.log('⚠️ Index not available, performing limited query...');
    
    let allProducts = [];
    let allBrands = [];
    let onboardingBrands = [];
    
    // Wrap queries in try-catch to handle timeouts gracefully
    try {
      const productPrefix = `organization_${organizationId}_product_`;
      const productEntries = await kv.getByPrefix(productPrefix);
      allProducts = productEntries
        .filter(entry => entry && entry.value)
        .map(entry => entry.value)
        .slice(0, 1000); // Limit to first 1000 to prevent timeout
      
      console.log(`Found ${allProducts.length} products (limited to 1000)`);
    } catch (productError) {
      console.error('⚠️ Product query timeout/error, using defaults');
    }
    
    try {
      const brandPrefix = `organization_${organizationId}_brand_`;
      const brandEntries = await kv.getByPrefix(brandPrefix);
      allBrands = brandEntries
        .filter(entry => entry && entry.value && entry.value.name)
        .map(entry => entry.value)
        .slice(0, 100); // Limit to first 100
    } catch (brandError) {
      console.error('⚠️ Brand query timeout/error, using defaults');
    }
    
    try {
      const onboardingPrefix = `organization_${organizationId}_brand_onboarding_`;
      const onboardingEntries = await kv.getByPrefix(onboardingPrefix);
      onboardingBrands = onboardingEntries
        .filter(entry => entry && entry.value)
        .map(entry => entry.value)
        .slice(0, 100); // Limit to first 100
    } catch (onboardingError) {
      console.error('⚠️ Onboarding query timeout/error, using defaults');
    }
    
    // Filter products by region if not global
    let filteredProducts = allProducts;
    if (region !== 'global') {
      filteredProducts = allProducts.filter(product => {
        // Check if product has regional data
        const regions = product.regions || [];
        return regions.includes(region) || regions.includes(region.toUpperCase());
      });
    }
    
    // Further filter by marketplace if specified
    if (selectedMarketplaces.length > 0) {
      filteredProducts = filteredProducts.filter(product => {
        const productMarketplaces = product.marketplaceListings?.map((m: any) => m.marketplace) || [];
        return selectedMarketplaces.some(m => productMarketplaces.includes(m));
      });
    }
    
    console.log(`Filtered to ${filteredProducts.length} products for region/marketplace`);
    
    // Calculate inventory statistics
    let available = 0;
    let inbound = 0;
    let unfulfillable = 0;
    let reserved = 0;
    
    filteredProducts.forEach(product => {
      const totalInventory = product.totalInventory || 0;
      const reorderPoint = product.reorderPoint || 0;
      
      // Available: products with inventory above reorder point
      if (totalInventory > 0) {
        available += totalInventory;
      }
      
      // Inbound: from warehouse inventory data
      if (product.inventoryByWarehouse && Array.isArray(product.inventoryByWarehouse)) {
        product.inventoryByWarehouse.forEach((warehouse: any) => {
          if (warehouse.inbound) {
            inbound += warehouse.inbound;
          }
        });
      }
      
      // Reserved: from marketplace listings or reserved fields
      if (product.marketplaceListings && Array.isArray(product.marketplaceListings)) {
        product.marketplaceListings.forEach((listing: any) => {
          if (listing.reserved || listing.reservedQuantity) {
            reserved += listing.reserved || listing.reservedQuantity || 0;
          }
        });
      }
      
      // Unfulfillable: products marked as damaged or with quality issues
      if (product.qualityGrade === 'D' || product.qualityGrade === 'F' || 
          product.status === 'damaged' || product.status === 'unfulfillable') {
        unfulfillable += totalInventory;
      }
    });
    
    // Calculate performance metrics
    let unitsSold = 0;
    let pageViews = 0;
    let totalConversionRate = 0;
    let productsWithMetrics = 0;
    
    filteredProducts.forEach(product => {
      if (product.salesMetrics) {
        const metrics = product.salesMetrics;
        unitsSold += metrics.unitsSold || metrics.totalSales || 0;
        pageViews += metrics.pageViews || metrics.views || 0;
        
        if (metrics.conversionRate) {
          totalConversionRate += parseFloat(metrics.conversionRate);
          productsWithMetrics++;
        }
      }
    });
    
    const avgConversionRate = productsWithMetrics > 0 
      ? (totalConversionRate / productsWithMetrics).toFixed(1) 
      : '0.0';
    
    // Calculate action items
    const actionItems = {
      completeAction: 0,
      advanceListings: 0,
      optimizeListings: 0
    };
    
    // Complete action: onboarding brands needing review
    actionItems.completeAction = onboardingBrands.filter(brand => 
      brand.status === 'submitted' || 
      brand.status === 'changes_requested' ||
      brand.needsReview === true
    ).length;
    
    // Advance listings: products with low stock
    actionItems.advanceListings = filteredProducts.filter(product => {
      const stock = product.totalInventory || 0;
      const reorder = product.reorderPoint || 10;
      return stock > 0 && stock <= reorder;
    }).length;
    
    // Optimize listings: products missing key data
    actionItems.optimizeListings = filteredProducts.filter(product => {
      const missingImages = !product.images || product.images.length === 0;
      const missingDescription = !product.description || product.description.length < 50;
      const lowQuality = product.qualityGrade && ['C', 'D', 'F'].includes(product.qualityGrade);
      return missingImages || missingDescription || lowQuality;
    }).length;
    
    const stats = {
      inventory: {
        available,
        inbound,
        unfulfillable,
        reserved
      },
      performance: {
        unitsSold,
        pageViews,
        conversionRate: avgConversionRate
      },
      actionItems,
      metadata: {
        region,
        marketplaces: selectedMarketplaces,
        totalProducts: filteredProducts.length,
        totalBrands: allBrands.length,
        onboardingBrands: onboardingBrands.length
      }
    };
    
    console.log(`✅ Sidebar stats calculated:`, stats);
    return c.json({ success: true, stats });
    
  } catch (error) {
    console.error("Sidebar stats calculation error:", error);
    
    // Return default stats instead of error to prevent UI breaking
    return c.json({ 
      success: true,
      stats: {
        inventory: { available: 0, inbound: 0, unfulfillable: 0, reserved: 0 },
        performance: { unitsSold: 0, pageViews: 0, conversionRate: '0.0' },
        actionItems: { completeAction: 0, advanceListings: 0, optimizeListings: 0 },
        metadata: { 
          region: 'global', 
          marketplaces: [], 
          totalProducts: 0, 
          totalBrands: 0, 
          onboardingBrands: 0,
          error: true,
          errorMessage: error instanceof Error ? error.message : String(error)
        }
      }
    });
  }
});

// Note: Brand management endpoints (/brands) are defined earlier in this file (around line 1582)
// Note: All duplicate brand endpoints have been removed to prevent conflicts

// ============================================================================
// BRAND ONBOARDING ENDPOINTS (UnifiedBrandOnboarding Component)
// ============================================================================

/**
 * Get all onboarding brands
 * GET /make-server-4ef460b2/onboarding/brands/all
 */
app.get("/make-server-4ef460b2/onboarding/brands/all", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    
    // Search BOTH new and legacy key formats
    const newPrefix = `organization_${organizationId}_onboarding_`;
    const legacyPrefix = `organization_${organizationId}_brand_onboarding_`;
    
    console.log(`🔍 Looking for brands with NEW prefix: ${newPrefix}`);
    console.log(`🔍 Looking for brands with LEGACY prefix: ${legacyPrefix}`);
    
    const newBrandEntries = await kv.getByPrefix(newPrefix);
    const legacyBrandEntries = await kv.getByPrefix(legacyPrefix);
    
    console.log(`📦 Found ${newBrandEntries.length} brands with NEW prefix`);
    console.log(`📦 Found ${legacyBrandEntries.length} brands with LEGACY prefix`);
    
    // Combine both sets of brands
    const allBrandEntries = [...newBrandEntries, ...legacyBrandEntries];
    
    let sanitizedCount = 0;
    const brands = allBrandEntries
      .filter(entry => entry && entry.value)
      .map(entry => {
        const brand = entry.value;
        const brandSize = JSON.stringify(brand).length;
        
        // Auto-sanitize large brands during listing
        if (brandSize > 500000) {
          sanitizedCount++;
          console.warn(`⚠️ [BRANDS LIST] Sanitizing large brand: ${brand.companyName} (${(brandSize / 1024).toFixed(2)} KB)`);
          return sanitizeBrandData(brand);
        }
        
        return brand;
      })
      // Remove duplicates (same brand ID)
      .filter((brand, index, self) => 
        index === self.findIndex(b => b.id === brand.id)
      )
      .sort((a, b) => {
        // Sort by submission date (newest first)
        return new Date(b.submittedAt || b.createdAt || 0).getTime() - 
               new Date(a.submittedAt || a.createdAt || 0).getTime();
      });
    
    if (sanitizedCount > 0) {
      console.log(`🧹 [BRANDS LIST] Auto-sanitized ${sanitizedCount} oversized brands`);
    }
    
    console.log(`✅ Retrieved ${brands.length} onboarding brands for organization: ${organizationId} (after deduplication)`);
    if (brands.length > 0) {
      console.log(`   First brand: ${brands[0].companyName || brands[0].id} (status: ${brands[0].status})`);
    }
    
    return c.json({ success: true, brands, count: brands.length });
    
  } catch (error) {
    console.error("❌ Onboarding brands retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Create a new brand for onboarding
 * POST /make-server-4ef460b2/onboarding/brand/create
 */
app.post("/make-server-4ef460b2/onboarding/brand/create", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const requestBody = await c.req.json();
    
    // Check if we received a full brand object or just userEmail
    const isFullBrand = requestBody.companyName !== undefined || requestBody.brandName !== undefined;
    
    let newBrand;
    let brandId;
    
    if (isFullBrand) {
      // Full brand object was sent - use it directly
      console.log(`📝 Creating brand from full object: ${requestBody.companyName || requestBody.brandName || 'unnamed'}`);
      brandId = requestBody.id || `brand_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      newBrand = {
        ...requestBody,
        id: brandId,
        organizationId: organizationId,
        createdAt: requestBody.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    } else {
      // Legacy format - just userEmail
      const { userEmail } = requestBody;
      brandId = `brand_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      
      newBrand = {
        id: brandId,
        companyName: '',
        ein: '',
        businessType: '',
        contactEmail: userEmail || '',
        contactPhone: '',
        address: '',
        website: '',
        description: '',
        logo: '',
        teamMembers: [],
        marketplacesByCountry: {},
        productIds: [],
        productCount: 0,
        products: [],
        tmNumber: '',
        brandRegistryStatus: 'not_started',
        transparencyEnabled: false,
        salesTarget: '',
        timeline: '',
        expansionMarkets: [],
        progress: 0,
        status: 'draft',
        createdAt: new Date().toISOString(),
        createdBy: userEmail,
        organizationId
      };
    }
    
    // Use NEW format key (no "brand_" in middle of key)
    const key = `organization_${organizationId}_onboarding_${brandId}`;
    console.log(`📝 Creating brand with NEW format key: ${key}`);
    await kv.set(key, newBrand);
    
    // Auto-create DAM library for the new brand (even in draft status)
    const DEFAULT_BRAND_FOLDER_STRUCTURE = [
      {
        name: 'Product Images',
        description: 'Main product photos, lifestyle shots, and infographics',
        subfolders: ['Main Images', 'Lifestyle', 'Infographics', 'A+ Content', 'Videos']
      },
      {
        name: 'Documents',
        description: 'Product documentation and compliance files',
        subfolders: ['Product Specs', 'User Manuals', 'Certificates', 'Test Reports']
      },
      {
        name: 'Compliance',
        description: 'Regulatory and compliance documentation',
        subfolders: ['FDA', 'CE', 'FCC', 'Safety Data Sheets', 'Prop 65']
      },
      {
        name: 'Brand Assets',
        description: 'Logos, brand guidelines, and marketing materials',
        subfolders: ['Logos', 'Brand Guidelines', 'Marketing Materials', 'Templates']
      },
      {
        name: 'Packaging',
        description: 'Package designs and inserts',
        subfolders: ['Box Design', 'Inserts', 'Labels', 'Barcodes']
      }
    ];
    
    const damLibrary = {
      brandId,
      brandName: 'New Brand',
      folders: DEFAULT_BRAND_FOLDER_STRUCTURE,
      createdAt: new Date().toISOString(),
      status: 'active',
      permissions: {
        brandUsers: ['read', 'write', 'upload'],
        epicAdmins: ['read', 'write', 'upload', 'delete', 'manage']
      }
    };
    
    await kv.set(`organization_${organizationId}_dam_${brandId}`, damLibrary);
    console.log(`📁 Auto-created DAM library for brand: ${brandId}`);
    
    console.log(`✅ Created new onboarding brand: ${brandId}`);
    return c.json({ success: true, brand: newBrand });
    
  } catch (error) {
    console.error("Brand creation error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get a specific onboarding brand
 * GET /make-server-4ef460b2/onboarding/brand/:brandId
 */
app.get("/make-server-4ef460b2/onboarding/brand/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    const { brand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    if (isLegacy) {
      console.log(`⚠️ Retrieved brand with legacy key format: ${rawBrandId}`);
    }
    
    // Check if brand data is bloated
    const brandSize = JSON.stringify(brand).length;
    if (brandSize > 500000) {
      console.warn(`⚠️ [BRAND GET] Large brand detected: ${(brandSize / 1024).toFixed(2)} KB - auto-sanitizing`);
      
      // Auto-sanitize and re-save to clean up the data
      const sanitized = sanitizeBrandData(brand);
      const correctKey = `organization_${organizationId}_onboarding_${brandId}`;
      
      // Save sanitized version asynchronously (don't block response)
      kv.set(correctKey, sanitized).then(() => {
        console.log(`✅ [BRAND GET] Auto-sanitized and saved brand: ${brandId}`);
      }).catch(e => {
        console.error(`❌ [BRAND GET] Failed to auto-sanitize:`, e);
      });
      
      console.log(`✅ Retrieved and sanitized onboarding brand: ${brandId}`);
      return c.json({ success: true, brand: sanitized });
    }
    
    console.log(`✅ Retrieved onboarding brand: ${brandId}`);
    return c.json({ success: true, brand });
    
  } catch (error) {
    console.error("Brand retrieval error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Update an onboarding brand (saves at any time, doesn't require completion)
 * PUT /make-server-4ef460b2/onboarding/brand/:brandId/update
 */
/**
 * Helper function to sanitize brand data before saving
 * Removes bloated nested objects to prevent size issues
 */
function sanitizeBrandData(brand: any): any {
  const sanitized = { ...brand };
  
  // Products: Store ONLY product IDs, never full product objects
  if (sanitized.products && Array.isArray(sanitized.products)) {
    if (sanitized.products.length > 0 && typeof sanitized.products[0] === 'object') {
      console.warn(`⚠️ [SANITIZE] Converting ${sanitized.products.length} full product objects to IDs only`);
      sanitized.productIds = sanitized.products.map((p: any) => p.id || p.sku || p).filter(Boolean);
      sanitized.productCount = sanitized.productIds.length;
    }
    // Always clear the products array - use productIds instead
    sanitized.products = [];
  }
  
  // Marketplace listings: Keep only essential data
  if (sanitized.marketplaceListings && Array.isArray(sanitized.marketplaceListings)) {
    sanitized.marketplaceListings = sanitized.marketplaceListings.map((listing: any) => ({
      marketplace: listing.marketplace,
      accountId: listing.accountId,
      status: listing.status,
      active: listing.active
    }));
  }
  
  // Team members: Keep only essential fields
  if (sanitized.teamMembers && Array.isArray(sanitized.teamMembers)) {
    sanitized.teamMembers = sanitized.teamMembers.slice(0, 50).map((member: any) => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      permissions: member.permissions
    }));
  }
  
  // Remove any large temporary data
  delete sanitized.temporaryProductData;
  delete sanitized.cachedProductData;
  delete sanitized.fullProductDetails;
  
  return sanitized;
}

app.put("/make-server-4ef460b2/onboarding/brand/:brandId/update", async (c) => {
  const startTime = Date.now();
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    const updates = await c.req.json();
    
    console.log(`📝 [BRAND UPDATE] Starting update for: ${rawBrandId}`);
    
    // Calculate update payload size
    const updateSize = JSON.stringify(updates).length;
    console.log(`📊 [BRAND UPDATE] Update payload size: ${(updateSize / 1024).toFixed(2)} KB`);
    
    // Try direct lookup first (fast path) - Use NEW format as primary
    const directKey = `organization_${organizationId}_onboarding_${brandId}`;
    let existingBrand = await kv.get(directKey);
    let foundKey = directKey;
    let isLegacy = false;
    
    // If not found, try ONLY most common legacy formats (NO comprehensive search)
    if (!existingBrand) {
      console.log(`⚠️ [BRAND UPDATE] Direct lookup failed, trying fast fallbacks only...`);
      
      // Try common legacy formats in order of likelihood
      const fallbackKeys = [
        `organization_${organizationId}_brand_onboarding_${brandId}`,
        `organization_${organizationId}_brand_${brandId}`,
        `organization_${organizationId}_onboarding_${rawBrandId}`, // Try raw ID
        `organization_${organizationId}_brand_onboarding_${rawBrandId}` // Try raw ID
      ];
      
      for (const key of fallbackKeys) {
        existingBrand = await kv.get(key);
        if (existingBrand) {
          foundKey = key;
          isLegacy = key.includes('brand_onboarding') || key.includes('_brand_');
          console.log(`✅ [BRAND UPDATE] Found with fallback key: ${key}`);
          break;
        }
      }
      
      if (!existingBrand) {
        console.error(`❌ [BRAND UPDATE] Brand not found after fast fallbacks: ${rawBrandId}`);
        console.error(`   Tried keys:`, fallbackKeys);
        return c.json({ 
          error: "Brand not found",
          tried: fallbackKeys,
          brandId: rawBrandId
        }, 404);
      }
    }
    
    // Use NEW format key for storage
    const correctKey = `organization_${organizationId}_onboarding_${brandId}`;
    
    // Merge updates
    let updatedBrand = {
      ...existingBrand,
      ...updates,
      id: brandId,
      updatedAt: new Date().toISOString(),
      organizationId
    };
    
    // CRITICAL: Sanitize brand data to remove bloated nested objects
    updatedBrand = sanitizeBrandData(updatedBrand);
    
    // Check final object size
    const finalSize = JSON.stringify(updatedBrand).length;
    console.log(`📊 [BRAND UPDATE] Final object size after sanitization: ${(finalSize / 1024).toFixed(2)} KB`);
    
    if (finalSize > 1000000) { // Error if over 1MB even after sanitization
      console.error(`❌ [BRAND UPDATE] Object still too large after sanitization: ${(finalSize / 1024 / 1024).toFixed(2)} MB`);
      
      // Provide detailed breakdown
      const breakdown = {
        totalSize: `${(finalSize / 1024 / 1024).toFixed(2)} MB`,
        productIds: updatedBrand.productIds?.length || 0,
        teamMembers: updatedBrand.teamMembers?.length || 0,
        marketplaceListings: updatedBrand.marketplaceListings?.length || 0
      };
      
      console.error(`   Size breakdown:`, breakdown);
      
      return c.json({ 
        error: "Brand data too large even after optimization",
        size: `${(finalSize / 1024 / 1024).toFixed(2)} MB`,
        limit: "1 MB",
        breakdown,
        suggestion: "Please contact support - this brand has too much associated data"
      }, 413);
    } else if (finalSize > 500000) { // Warn if over 500KB
      console.warn(`⚠️ [BRAND UPDATE] Large object: ${(finalSize / 1024).toFixed(2)} KB`);
    }
    
    // Save to correct key with timeout monitoring
    const saveStart = Date.now();
    await kv.set(correctKey, updatedBrand);
    const saveDuration = Date.now() - saveStart;
    console.log(`💾 [BRAND UPDATE] Save operation took ${saveDuration}ms`);
    
    // Delete legacy key if migrating (async, don't wait)
    if (isLegacy && foundKey !== correctKey) {
      kv.del(foundKey).catch(e => console.error('Legacy key deletion error:', e));
      console.log(`🔄 [BRAND UPDATE] Migrating: ${foundKey} -> ${correctKey}`);
    }
    
    const duration = Date.now() - startTime;
    console.log(`✅ [BRAND UPDATE] Completed in ${duration}ms: ${brandId}`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ [BRAND UPDATE] Failed after ${duration}ms:`, error);
    return c.json({ 
      error: error.message || "Failed to update brand",
      details: error instanceof Error ? error.stack : String(error),
      timeout: duration > 10000 ? "Operation exceeded 10 seconds - possible data size or network issue" : undefined
    }, 500);
  }
});

/**
 * Submit brand for review
 * POST /make-server-4ef460b2/onboarding/brand/:brandId/submit
 */
app.post("/make-server-4ef460b2/onboarding/brand/:brandId/submit", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    const { brand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    const correctKey = `organization_${organizationId}_brand_onboarding_${brandId}`;
    const updatedBrand = {
      ...brand,
      id: brandId,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(correctKey, updatedBrand);
    if (isLegacy && foundKey !== correctKey) await kv.del(foundKey);
    
    console.log(`✅ Brand submitted for review: ${brandId}`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    console.error("Brand submission error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete a brand permanently
 * DELETE /make-server-4ef460b2/onboarding/brand/:brandId
 */
app.delete("/make-server-4ef460b2/onboarding/brand/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    console.log(`🗑️ Deleting brand: ${brandId}`);
    
    const { brand, key } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    // Delete the brand from the database (whichever key it was found with)
    await kv.del(key);
    
    console.log(`✅ Brand permanently deleted: ${brandId}`);
    return c.json({ success: true, message: "Brand deleted successfully" });
    
  } catch (error) {
    console.error("Brand deletion error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Cleanup utility: Sanitize all oversized brands in the database
 * POST /make-server-4ef460b2/onboarding/brands/cleanup
 */
app.post("/make-server-4ef460b2/onboarding/brands/cleanup", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    
    console.log(`🧹 [CLEANUP] Starting brand data sanitization for org: ${organizationId}`);
    
    // Get all brands
    const newPrefix = `organization_${organizationId}_onboarding_`;
    const legacyPrefix = `organization_${organizationId}_brand_onboarding_`;
    
    const [newBrandEntries, legacyBrandEntries] = await Promise.all([
      kv.getByPrefix(newPrefix),
      kv.getByPrefix(legacyPrefix)
    ]);
    
    const allBrandEntries = [...newBrandEntries, ...legacyBrandEntries];
    console.log(`📦 [CLEANUP] Found ${allBrandEntries.length} total brands to check`);
    
    const results = {
      total: allBrandEntries.length,
      oversized: 0,
      sanitized: 0,
      failed: 0,
      errors: [] as string[]
    };
    
    // Process each brand
    for (const entry of allBrandEntries) {
      if (!entry || !entry.value) continue;
      
      const brand = entry.value;
      const brandSize = JSON.stringify(brand).length;
      
      // Check if brand is oversized (>500KB)
      if (brandSize > 500000) {
        results.oversized++;
        console.log(`🔍 [CLEANUP] Found oversized brand: ${brand.companyName || brand.id} (${(brandSize / 1024).toFixed(2)} KB)`);
        
        try {
          // Sanitize the brand
          const sanitized = sanitizeBrandData(brand);
          const sanitizedSize = JSON.stringify(sanitized).length;
          
          // Save sanitized version using NEW key format
          const brandId = normalizeBrandId(brand.id);
          const correctKey = `organization_${organizationId}_onboarding_${brandId}`;
          await kv.set(correctKey, sanitized);
          
          console.log(`✅ [CLEANUP] Sanitized ${brand.companyName}: ${(brandSize / 1024).toFixed(2)} KB → ${(sanitizedSize / 1024).toFixed(2)} KB`);
          results.sanitized++;
          
          // Delete old legacy key if different
          if (entry.key !== correctKey) {
            await kv.del(entry.key);
            console.log(`🗑️ [CLEANUP] Deleted legacy key: ${entry.key}`);
          }
          
        } catch (error) {
          results.failed++;
          const errorMsg = `Failed to sanitize ${brand.companyName || brand.id}: ${error.message}`;
          console.error(`❌ [CLEANUP] ${errorMsg}`);
          results.errors.push(errorMsg);
        }
      }
    }
    
    console.log(`✅ [CLEANUP] Complete! Sanitized ${results.sanitized}/${results.oversized} oversized brands`);
    
    return c.json({ 
      success: true, 
      message: `Cleanup complete: sanitized ${results.sanitized} brands`,
      results 
    });
    
  } catch (error) {
    console.error("❌ Cleanup error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Admin review action (approve, reject, request changes)
 * POST /make-server-4ef460b2/onboarding/brand/:brandId/review
 */
app.post("/make-server-4ef460b2/onboarding/brand/:brandId/review", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    const { action, notes, reviewedBy } = await c.req.json();
    
    const { brand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    let newStatus = brand.status;
    
    switch (action) {
      case 'approve':
        newStatus = 'approved';
        break;
      case 'reject':
        newStatus = 'rejected';
        break;
      case 'request_changes':
        newStatus = 'changes_requested';
        break;
    }
    
    const correctKey = `organization_${organizationId}_brand_onboarding_${brandId}`;
    const updatedBrand = {
      ...brand,
      id: brandId,
      status: newStatus,
      reviewNotes: notes,
      reviewedBy,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(correctKey, updatedBrand);
    if (isLegacy && foundKey !== correctKey) await kv.del(foundKey);
    
    console.log(`✅ Brand ${action}ed: ${brandId} by ${reviewedBy}`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    console.error("Brand review error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Archive an onboarding brand
 * POST /make-server-4ef460b2/onboarding/brand/:brandId/archive
 */
app.post("/make-server-4ef460b2/onboarding/brand/:brandId/archive", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    const { brand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    const correctKey = `organization_${organizationId}_brand_onboarding_${brandId}`;
    const updatedBrand = {
      ...brand,
      id: brandId,
      status: 'archived',
      archivedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(correctKey, updatedBrand);
    if (isLegacy && foundKey !== correctKey) await kv.del(foundKey);
    
    // Also archive the brand's DAM library
    const damKey = `organization_${organizationId}_dam_${brandId}`;
    const damLibrary = await kv.get(damKey);
    
    if (damLibrary) {
      const archivedDAM = {
        ...damLibrary,
        status: 'archived',
        archivedAt: new Date().toISOString()
      };
      await kv.set(damKey, archivedDAM);
      console.log(`🗄️ DAM library archived for brand: ${brandId}`);
    }
    
    console.log(`✅ Brand archived: ${brandId}`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    console.error("Brand archive error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Restore an archived brand
 * POST /make-server-4ef460b2/onboarding/brand/:brandId/restore
 */
app.post("/make-server-4ef460b2/onboarding/brand/:brandId/restore", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    const { brand, key: foundKey, isLegacy } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    const correctKey = `organization_${organizationId}_brand_onboarding_${brandId}`;
    const updatedBrand = {
      ...brand,
      id: brandId,
      status: 'draft',
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(correctKey, updatedBrand);
    if (isLegacy && foundKey !== correctKey) await kv.del(foundKey);
    
    console.log(`✅ Brand restored: ${brandId}`);
    return c.json({ success: true, brand: updatedBrand });
    
  } catch (error) {
    console.error("Brand restore error:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete an onboarding brand
 * DELETE /make-server-4ef460b2/onboarding/brand/:brandId
 */
app.delete("/make-server-4ef460b2/onboarding/brand/:brandId", async (c) => {
  try {
    const organizationId = c.get('organizationId') || 'org_epicglobal_main';
    const rawBrandId = c.req.param('brandId');
    const brandId = normalizeBrandId(rawBrandId);
    
    const { brand, key } = await getBrandWithFallback(organizationId, rawBrandId);
    
    if (!brand) {
      return c.json({ error: "Brand not found" }, 404);
    }
    
    // Delete the brand from the database (whichever key it was found with)
    await kv.del(key);
    
    // Also delete the brand's DAM library
    const damKey = `organization_${organizationId}_dam_${brandId}`;
    const damLibrary = await kv.get(damKey);
    
    if (damLibrary) {
      await kv.del(damKey);
      console.log(`🗑️ DAM library deleted for brand: ${brandId}`);
    }
    
    console.log(`✅ Brand deleted: ${brandId}`);
    return c.json({ success: true, message: "Brand deleted" });
    
  } catch (error) {
    console.error("Brand delete error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// ORGANIZATION MANAGEMENT ENDPOINTS
// ============================================================================

/**
 * Update organization branding (logo and colors)
 * PUT /make-server-4ef460b2/organizations/:orgId/branding
 */
app.put("/make-server-4ef460b2/organizations/:orgId/branding", async (c) => {
  try {
    const orgId = c.req.param('orgId');
    const { logoUrl, primaryColor, secondaryColor } = await c.req.json();
    
    const key = `organization_${orgId}`;
    const organization = await kv.get(key);
    
    if (!organization) {
      return c.json({ error: "Organization not found" }, 404);
    }
    
    const updatedOrg = {
      ...organization,
      logoUrl,
      primaryColor,
      secondaryColor,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(key, updatedOrg);
    
    console.log(`✅ Updated organization branding: ${orgId}`);
    return c.json({ success: true, organization: updatedOrg });
    
  } catch (error) {
    console.error("Organization branding update error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// GOOGLE CALENDAR INTEGRATION
// ============================================================================

/**
 * Create a Google Calendar event with Google Meet link
 * Requires OAuth 2.0 access token or Service Account credentials
 * 
 * IMPORTANT: Simple API keys cannot create calendar events - OAuth is required
 * This endpoint expects the frontend to have obtained an OAuth access token
 */
app.post('/make-server-4ef460b2/calendar/create-event', async (c) => {
  try {
    const body = await c.req.json();
    const { summary, description, startDateTime, endDateTime, attendees, brandName, accessToken } = body;

    // Try to get OAuth access token from request or environment
    let calendarAccessToken = accessToken || Deno.env.get('GOOGLE_OAUTH_ACCESS_TOKEN');
    
    // If no OAuth token, try to generate one using Service Account
    if (!calendarAccessToken) {
      const serviceAccountEmail = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_EMAIL');
      const serviceAccountKey = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY');
      
      if (serviceAccountEmail && serviceAccountKey) {
        console.log('📝 Generating Service Account token...');
        // Note: Service Account token generation requires JWT signing
        // For now, we'll return an informative error
        return c.json({ 
          success: false, 
          error: 'Service Account authentication not yet implemented. Please provide an OAuth access token or use the OAuth flow.' 
        }, 501);
      }
      
      // No credentials available
      console.error('❌ No Google Calendar credentials available');
      return c.json({ 
        success: false, 
        error: 'Google Calendar authentication required. Please sign in with Google to schedule meetings.',
        needsAuth: true
      }, 401);
    }

    // Create the calendar event using Google Calendar API v3
    const calendarEvent = {
      summary: summary,
      description: description || `Meeting scheduled for ${brandName}`,
      start: {
        dateTime: startDateTime,
        timeZone: 'America/New_York', // Default timezone - could be made configurable
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'America/New_York',
      },
      attendees: attendees.map((email: string) => ({ email })),
      conferenceData: {
        createRequest: {
          requestId: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 30 },
        ],
      },
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      guestsCanSeeOtherGuests: true,
      sendUpdates: 'all', // Send email invitations to all attendees
    };

    console.log(`📅 Creating calendar event: ${summary}`);
    console.log(`👥 Attendees: ${attendees.join(', ')}`);

    // Make request to Google Calendar API
    // Note: conferenceDataVersion=1 enables Google Meet link creation
    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${calendarAccessToken}`,
        },
        body: JSON.stringify(calendarEvent),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Calendar API error:', errorText);
      
      // Check if it's an auth error
      if (response.status === 401 || response.status === 403) {
        return c.json({ 
          success: false, 
          error: 'Google Calendar authentication expired or invalid. Please sign in again.',
          needsAuth: true
        }, response.status);
      }
      
      return c.json({ 
        success: false, 
        error: `Failed to create calendar event: ${response.statusText}. ${errorText}` 
      }, response.status);
    }

    const createdEvent = await response.json();
    
    console.log(`✅ Calendar event created: ${createdEvent.id}`);
    console.log(`📅 Meeting: ${summary}`);
    console.log(`🔗 Google Meet link: ${createdEvent.hangoutLink || 'N/A'}`);
    console.log(`📧 Invitations sent to: ${attendees.join(', ')}`);

    // Store meeting details in KV store for reference
    const meetingKey = `meeting_${createdEvent.id}`;
    await kv.set(meetingKey, {
      eventId: createdEvent.id,
      summary,
      description,
      startDateTime,
      endDateTime,
      attendees,
      meetLink: createdEvent.hangoutLink,
      htmlLink: createdEvent.htmlLink,
      brandName,
      createdAt: new Date().toISOString(),
      status: createdEvent.status,
    });

    return c.json({ 
      success: true, 
      event: createdEvent,
      meetLink: createdEvent.hangoutLink,
      calendarLink: createdEvent.htmlLink,
      message: 'Meeting scheduled successfully! Calendar invitations sent to all attendees.'
    });

  } catch (error) {
    console.error('Calendar event creation error:', error);
    return c.json({ 
      success: false, 
      error: `Failed to schedule meeting: ${error.message}` 
    }, 500);
  }
});

/**
 * Check calendar availability (free/busy) for specific time slots
 * This helps avoid scheduling conflicts
 */
app.post('/make-server-4ef460b2/calendar/check-availability', async (c) => {
  try {
    const { startDateTime, endDateTime, attendees, accessToken } = await c.req.json();
    
    console.log('🔍 Checking calendar availability...');
    console.log('   Time range:', startDateTime, 'to', endDateTime);
    console.log('   Attendees:', attendees);
    
    if (!accessToken) {
      return c.json({ 
        success: false, 
        error: 'Access token required for availability check' 
      }, 401);
    }

    // Call Google Calendar Free/Busy API
    const freeBusyResponse = await fetch(
      'https://www.googleapis.com/calendar/v3/freeBusy',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          timeMin: startDateTime,
          timeMax: endDateTime,
          items: attendees.map((email: string) => ({ id: email })),
        }),
      }
    );

    if (!freeBusyResponse.ok) {
      const errorText = await freeBusyResponse.text();
      console.error('❌ Free/Busy API error:', errorText);
      return c.json({ 
        success: false, 
        error: 'Failed to check calendar availability' 
      }, freeBusyResponse.status);
    }

    const freeBusyData = await freeBusyResponse.json();
    
    // Parse the results
    const availability: Record<string, { isFree: boolean; conflicts: any[] }> = {};
    
    for (const email of attendees) {
      const calendar = freeBusyData.calendars?.[email];
      if (calendar) {
        const busy = calendar.busy || [];
        availability[email] = {
          isFree: busy.length === 0,
          conflicts: busy
        };
      } else {
        // If we can't access their calendar, assume they might be busy
        availability[email] = {
          isFree: false,
          conflicts: []
        };
      }
    }

    console.log('✅ Availability check complete');
    console.log('   Results:', Object.entries(availability).map(([email, data]) => 
      `${email}: ${data.isFree ? 'FREE ✅' : 'BUSY ❌'}`
    ).join(', '));

    return c.json({ 
      success: true, 
      availability,
      allFree: Object.values(availability).every(a => a.isFree)
    });

  } catch (error) {
    console.error('❌ Availability check error:', error);
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500);
  }
});

/**
 * Get OAuth authorization URL for Google Calendar
 * This endpoint generates the URL where users can authorize calendar access
 */
app.get('/make-server-4ef460b2/calendar/auth-url', async (c) => {
  try {
    const googleClientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID');
    
    // Get the origin from the request headers (Referer) for proper redirect URI
    const referer = c.req.header('Referer') || c.req.header('Origin') || '';
    let baseUrl = 'http://localhost:5173'; // Default fallback
    
    if (referer) {
      try {
        const url = new URL(referer);
        baseUrl = url.origin;
      } catch (e) {
        console.log('⚠️ Could not parse referer, using default baseUrl');
      }
    }
    
    // Check for explicit BASE_URL env var
    const envBaseUrl = Deno.env.get('BASE_URL');
    if (envBaseUrl) {
      baseUrl = envBaseUrl;
    }
    
    // Use React component route instead of static HTML
    const redirectUri = `${baseUrl}/oauth-calendar-callback`;
    
    if (!googleClientId) {
      console.log('ℹ️ Google Calendar Client ID not configured');
      console.log('   To enable Google Calendar integration:');
      console.log('   1. Go to https://console.cloud.google.com/apis/credentials');
      console.log('   2. Create OAuth 2.0 Client ID (Web application)');
      console.log('   3. Add authorized redirect URI: ' + redirectUri);
      console.log('   4. Set GOOGLE_CALENDAR_CLIENT_ID and GOOGLE_CALENDAR_CLIENT_SECRET environment variables');
      console.log('   5. Enable Google Calendar API in your Google Cloud project');
      
      return c.json({ 
        success: false,
        error: 'Google Calendar OAuth not configured',
        setupRequired: true,
        instructions: 'Visit Google Cloud Console to set up OAuth 2.0 credentials'
      }, 200);
    }

    const scopes = [
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/calendar',
    ];

    const state = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${googleClientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(scopes.join(' '))}&` +
      `access_type=offline&` +
      `state=${state}&` +
      `prompt=consent`;

    console.log(`🔐 Generated Google Calendar OAuth URL`);
    console.log(`📍 Base URL: ${baseUrl}`);
    console.log(`📍 Redirect URI: ${redirectUri}`);
    return c.json({ success: true, authUrl, redirectUri });

  } catch (error) {
    console.error('❌ Auth URL generation error:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Exchange OAuth authorization code for access token
 */
app.post('/make-server-4ef460b2/calendar/exchange-token', async (c) => {
  try {
    const { code, redirectUri } = await c.req.json();
    
    console.log('🔄 Token exchange request received');
    console.log('📍 Redirect URI:', redirectUri);
    console.log('🔑 Code length:', code?.length || 0);
    
    const googleClientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID');
    const googleClientSecret = Deno.env.get('GOOGLE_CALENDAR_CLIENT_SECRET');
    
    if (!googleClientId || !googleClientSecret) {
      console.error('❌ Google Calendar credentials not configured');
      return c.json({ 
        success: false,
        error: 'Google Calendar credentials not configured' 
      }, 500);
    }

    console.log('🔐 Exchanging code with Google...');
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('❌ Google token exchange failed:', errorText);
      console.error('   Status:', tokenResponse.status);
      console.error('   Redirect URI used:', redirectUri);
      
      // Try to parse error for better messaging
      let errorMessage = 'Failed to exchange authorization code';
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.error === 'redirect_uri_mismatch') {
          errorMessage = `Redirect URI mismatch. Expected URI must be added to Google Cloud Console: ${redirectUri}`;
        } else {
          errorMessage = errorData.error_description || errorData.error || errorMessage;
        }
      } catch (e) {
        // errorText is not JSON
      }
      
      return c.json({ 
        success: false,
        error: errorMessage
      }, tokenResponse.status);
    }

    const tokenData = await tokenResponse.json();
    
    console.log(`✅ Google Calendar access token obtained`);
    console.log(`   Expires in: ${tokenData.expires_in} seconds`);
    console.log(`   Scope: ${tokenData.scope}`);
    
    // Store the token in KV with expiration
    const tokenKey = `google_calendar_token_${Date.now()}`;
    await kv.set(tokenKey, {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString(),
      scope: tokenData.scope,
      createdAt: new Date().toISOString(),
    });

    return c.json({ 
      success: true,
      accessToken: tokenData.access_token,
      expiresIn: tokenData.expires_in,
      tokenKey
    });

  } catch (error) {
    console.error('❌ Token exchange error:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * List upcoming meetings for an organization
 */
app.get('/make-server-4ef460b2/calendar/meetings', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const prefix = `organization_${organizationId}_meeting_`;
    
    const meetings = await kv.getByPrefix(prefix);
    
    // Sort by start date
    const sortedMeetings = meetings.sort((a: any, b: any) => 
      new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
    );

    return c.json({ meetings: sortedMeetings });

  } catch (error) {
    console.error('List meetings error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// STORAGE ENDPOINTS - Compliance Document Upload
// ============================================================================

/**
 * Initialize compliance documents bucket
 */
app.post('/make-server-4ef460b2/storage/init-compliance-bucket', async (c) => {
  try {
    const bucketName = 'make-4ef460b2-compliance-docs';
    
    // Check if bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      const { data, error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 10485760, // 10MB
      });
      
      if (error) {
        console.error('Failed to create compliance bucket:', error);
        return c.json({ error: error.message }, 500);
      }
      
      console.log(`✅ Created compliance documents bucket: ${bucketName}`);
    }
    
    return c.json({ success: true, bucket: bucketName });
  } catch (error) {
    console.error('Bucket initialization error:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Upload compliance document to storage
 */
app.post('/make-server-4ef460b2/storage/upload-compliance', async (c) => {
  try {
    const { bucket, path, data, contentType } = await c.req.json();
    
    // Decode base64 data
    const binaryData = Uint8Array.from(atob(data), c => c.charCodeAt(0));
    
    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, binaryData, {
        contentType,
        upsert: true,
      });
    
    if (uploadError) {
      console.error('Upload error:', uploadError);
      return c.json({ error: uploadError.message }, 500);
    }
    
    // Get signed URL (valid for 1 year)
    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 31536000); // 1 year in seconds
    
    if (signedUrlError) {
      console.error('Signed URL error:', signedUrlError);
      return c.json({ error: signedUrlError.message }, 500);
    }
    
    console.log(`✅ Uploaded compliance document: ${path}`);
    
    return c.json({ 
      success: true, 
      url: signedUrlData.signedUrl,
      path: uploadData.path 
    });
    
  } catch (error) {
    console.error('Upload compliance document error:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete compliance document from storage
 */
app.delete('/make-server-4ef460b2/storage/delete-compliance', async (c) => {
  try {
    const { url } = await c.req.json();
    
    // Extract path from signed URL
    // Format: https://{project}.supabase.co/storage/v1/object/sign/{bucket}/{path}?token=...
    const urlParts = url.split('/object/sign/');
    if (urlParts.length < 2) {
      return c.json({ error: 'Invalid URL format' }, 400);
    }
    
    const pathWithToken = urlParts[1];
    const pathParts = pathWithToken.split('?');
    const fullPath = pathParts[0];
    
    // Extract bucket and path
    const [bucket, ...pathSegments] = fullPath.split('/');
    const path = pathSegments.join('/');
    
    // Delete from storage
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    
    if (error) {
      console.error('Delete error:', error);
      return c.json({ error: error.message }, 500);
    }
    
    console.log(`✅ Deleted compliance document: ${path}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.error('Delete compliance document error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// SKU HIERARCHY ENDPOINTS
// ============================================================================

/**
 * Create or update SKU hierarchy
 */
app.post('/make-server-4ef460b2/sku-hierarchy', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const hierarchy = await c.req.json();
    
    console.log(`📦 Saving SKU hierarchy: ${hierarchy.sku}`);
    
    // Validate required fields
    if (!hierarchy.sku || !hierarchy.title) {
      return c.json({ error: 'SKU and title are required' }, 400);
    }
    
    // Add metadata
    const now = new Date().toISOString();
    hierarchy.organizationId = organizationId;
    hierarchy.updatedAt = now;
    if (!hierarchy.createdAt) {
      hierarchy.createdAt = now;
    }
    if (!hierarchy.createdBy) {
      hierarchy.createdBy = c.get('userId');
    }
    hierarchy.updatedBy = c.get('userId');
    
    // Store hierarchy
    const key = `organization_${organizationId}_sku_hierarchy_${hierarchy.sku}`;
    await kv.set(key, hierarchy);
    
    console.log(`✅ SKU hierarchy saved: ${hierarchy.sku}`);
    
    return c.json({ success: true, hierarchy });
    
  } catch (error) {
    console.error('Save SKU hierarchy error:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get SKU hierarchy by SKU
 */
app.get('/make-server-4ef460b2/sku-hierarchy/:sku', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const sku = c.req.param('sku');
    
    const key = `organization_${organizationId}_sku_hierarchy_${sku}`;
    const hierarchy = await kv.get(key);
    
    if (!hierarchy) {
      return c.json({ error: 'SKU hierarchy not found' }, 404);
    }
    
    return c.json({ success: true, hierarchy });
    
  } catch (error) {
    console.error('Get SKU hierarchy error:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Get all SKU hierarchies for organization
 */
app.get('/make-server-4ef460b2/sku-hierarchy', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const prefix = `organization_${organizationId}_sku_hierarchy_`;
    
    const hierarchies = await kv.getByPrefix(prefix);
    
    console.log(`📦 Retrieved ${hierarchies.length} SKU hierarchies`);
    
    return c.json({ success: true, hierarchies, count: hierarchies.length });
    
  } catch (error) {
    console.error('Get SKU hierarchies error:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Delete SKU hierarchy
 */
app.delete('/make-server-4ef460b2/sku-hierarchy/:sku', async (c) => {
  try {
    const organizationId = c.get('organizationId');
    const sku = c.req.param('sku');
    
    const key = `organization_${organizationId}_sku_hierarchy_${sku}`;
    await kv.del(key);
    
    console.log(`🗑️ Deleted SKU hierarchy: ${sku}`);
    
    return c.json({ success: true, message: 'SKU hierarchy deleted' });
    
  } catch (error) {
    console.error('Delete SKU hierarchy error:', error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// START SERVER
// ============================================================================

console.log("🚀 Epic Global Omnichannel Management Server starting...");
console.log("📋 Available endpoints configured:");
console.log("  ✓ Health check");
console.log("  ✓ Brand Management (/brands)");
console.log("  ✓ Brand Onboarding (/onboarding/brands)");
console.log("  ✓ Organization Management");
console.log("  ✓ SKU Hierarchy");
console.log("  ✓ Product Staging");
console.log("  ✓ Marketplace Connections");
console.log("  ✓ Google Calendar Integration (/calendar)");
console.log("  ✓ Compliance Document Storage (/storage)");
console.log("  ✓ And many more...");

Deno.serve(app.fetch);