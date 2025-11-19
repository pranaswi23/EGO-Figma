/**
 * API Key Management Routes
 * 
 * Endpoints for creating, listing, updating, and revoking API keys
 */

import { Hono } from "npm:hono";
import * as kv from "./kv_store.tsx";
import { generateAPIKey, APIKey, AuditLog } from "./apiKeyMiddleware.tsx";

const apiKeyRoutes = new Hono();

// ============================================================================
// CREATE API KEY
// ============================================================================

apiKeyRoutes.post("/create", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const userId = c.get("userId");
    
    console.log(`\n========================================`);
    console.log(`🔑 [CREATE] Starting API key creation...`);
    console.log(`🔑 [CREATE] Organization ID:`, organizationId);
    console.log(`🔑 [CREATE] User ID:`, userId);
    console.log(`========================================\n`);
    
    if (!organizationId) {
      console.error(`❌ [CREATE] No organization ID in context`);
      return c.json({ error: "Organization context not found" }, 500);
    }
    
    if (!userId) {
      console.error(`❌ [CREATE] No user ID in context`);
      return c.json({ error: "User context not found" }, 500);
    }
    
    // Verify organization exists
    console.log(`🔍 [CREATE] Verifying organization exists...`);
    const org = await kv.get(`organization_${organizationId}`);
    if (!org) {
      console.error(`❌ [CREATE] Organization not found: organization_${organizationId}`);
      return c.json({ 
        error: "Organization not found",
        hint: "Please ensure the organization is initialized"
      }, 404);
    }
    console.log(`✅ [CREATE] Organization verified:`, org.name);
    
    const body = await c.req.json();
    console.log(`🔑 [CREATE] Request body:`, JSON.stringify(body, null, 2));

    // Validate required fields
    if (!body.name) {
      return c.json({ error: "API key name is required" }, 400);
    }

    // Generate new API key
    const keyString = generateAPIKey("live");
    const keyId = `apikey_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`🔑 [CREATE] Generated key ID:`, keyId);
    console.log(`🔑 [CREATE] Generated key string (length):`, keyString.length);
    console.log(`🔑 [CREATE] Key preview:`, `${keyString.substring(0, 15)}...`);

    // Calculate expiration if provided
    let expiresAt: string | undefined;
    if (body.expiresInDays) {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + body.expiresInDays);
      expiresAt = expiryDate.toISOString();
    }

    // Determine rate limits based on tier
    let rateLimitPerMinute = 60;
    let rateLimitPerHour = 1000;

    switch (body.rateLimitTier) {
      case "free":
        rateLimitPerMinute = 10;
        rateLimitPerHour = 100;
        break;
      case "standard":
        rateLimitPerMinute = 60;
        rateLimitPerHour = 1000;
        break;
      case "premium":
        rateLimitPerMinute = 300;
        rateLimitPerHour = 5000;
        break;
      case "enterprise":
        rateLimitPerMinute = 1000;
        rateLimitPerHour = 20000;
        break;
    }

    // Create API key object
    const apiKey: APIKey = {
      id: keyId,
      key: keyString,
      organizationId,
      name: body.name,
      description: body.description || "",
      permissions: body.permissions || {
        products: { read: true, write: false, delete: false },
        inventory: { read: true, write: false, delete: false },
        brands: { read: true, write: false, delete: false },
      },
      allowedEndpoints: body.allowedEndpoints || [],
      rateLimitPerMinute,
      rateLimitPerHour,
      status: "active",
      createdAt: new Date().toISOString(),
      createdBy: userId,
      expiresAt,
      usageCount: 0,
      ipWhitelist: body.ipWhitelist || [],
      metadata: body.metadata || {},
    };

    // Store API key with PRIMARY key format
    const primaryKey = `apikey_${keyString}`;
    console.log(`\n💾 [CREATE] Saving API key...`);
    console.log(`💾 [CREATE] Primary key:`, primaryKey);
    
    await kv.set(primaryKey, apiKey);
    console.log(`✅ [CREATE] Primary key saved`);

    // IMMEDIATE VERIFICATION
    console.log(`\n🔍 [CREATE] IMMEDIATE VERIFICATION...`);
    const immediateCheck = await kv.get(primaryKey);
    if (!immediateCheck) {
      console.error(`❌ [CREATE] VERIFICATION FAILED! Key not found immediately after save!`);
      return c.json({
        error: "Failed to save API key to database",
        details: "Key was not found after save operation"
      }, 500);
    }
    console.log(`✅ [CREATE] VERIFICATION PASSED - Key exists in database`);
    console.log(`✅ [CREATE] Verified key name:`, immediateCheck.name);

    // Also store by ID for easy lookup
    const idKey = `apikey_id_${keyId}`;
    console.log(`💾 [CREATE] Saving ID lookup:`, idKey);
    await kv.set(idKey, { keyString });
    console.log(`✅ [CREATE] ID lookup saved`);

    // Store in organization's API key list
    const orgKeysKey = `org_apikeys_${organizationId}`;
    console.log(`💾 [CREATE] Adding to org list:`, orgKeysKey);
    const orgKeys = (await kv.get(orgKeysKey)) || [];
    orgKeys.push(keyId);
    await kv.set(orgKeysKey, orgKeys);
    console.log(`✅ [CREATE] Added to org list (total keys: ${orgKeys.length})`);

    console.log(`\n✅ [CREATE] API key created successfully: ${body.name}`);
    console.log(`✅ [CREATE] Key ID: ${keyId}`);
    console.log(`✅ [CREATE] Full key: ${keyString}`);
    console.log(`========================================\n`);

    return c.json({
      success: true,
      apiKey: {
        id: keyId,
        key: keyString,
        name: apiKey.name,
        description: apiKey.description,
        permissions: apiKey.permissions,
        createdAt: apiKey.createdAt,
        expiresAt: apiKey.expiresAt,
        rateLimitPerMinute: apiKey.rateLimitPerMinute,
        rateLimitPerHour: apiKey.rateLimitPerHour,
      },
      warning: "This key will only be shown once. Store it securely.",
      debug: {
        storageKey: primaryKey,
        verified: true,
      }
    });
  } catch (error) {
    console.error("❌ [CREATE] Error creating API key:", error);
    console.error("❌ [CREATE] Error stack:", error instanceof Error ? error.stack : "No stack");
    return c.json(
      {
        error: "Failed to create API key",
        message: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      500
    );
  }
});

// ============================================================================
// LIST API KEYS
// ============================================================================

apiKeyRoutes.get("/list", async (c) => {
  try {
    const organizationId = c.get("organizationId");

    // Get organization's API keys
    const orgKeysKey = `org_apikeys_${organizationId}`;
    const keyIds = (await kv.get(orgKeysKey)) || [];

    // Fetch each key's details
    const keys: any[] = [];
    for (const keyId of keyIds) {
      const keyStringData = await kv.get(`apikey_id_${keyId}`);
      if (keyStringData && keyStringData.keyString) {
        const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
        if (apiKey) {
          // Return sanitized version (without full key)
          keys.push({
            id: apiKey.id,
            name: apiKey.name,
            description: apiKey.description,
            keyPreview: `${apiKey.key.substring(0, 12)}...${apiKey.key.substring(apiKey.key.length - 4)}`,
            status: apiKey.status,
            permissions: apiKey.permissions,
            createdAt: apiKey.createdAt,
            expiresAt: apiKey.expiresAt,
            lastUsedAt: apiKey.lastUsedAt,
            usageCount: apiKey.usageCount,
            rateLimitPerMinute: apiKey.rateLimitPerMinute,
            rateLimitPerHour: apiKey.rateLimitPerHour,
            metadata: apiKey.metadata,
          });
        }
      }
    }

    // Sort by creation date (newest first)
    keys.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({
      success: true,
      keys,
      total: keys.length,
    });
  } catch (error) {
    console.error("❌ Error listing API keys:", error);
    return c.json(
      {
        error: "Failed to list API keys",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// GET API KEY DETAILS
// ============================================================================

apiKeyRoutes.get("/:keyId", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const keyId = c.req.param("keyId");

    // Get key string from ID
    const keyStringData = await kv.get(`apikey_id_${keyId}`);
    if (!keyStringData || !keyStringData.keyString) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Get full API key
    const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
    if (!apiKey || apiKey.organizationId !== organizationId) {
      return c.json({ error: "API key not found" }, 404);
    }

    return c.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        description: apiKey.description,
        keyPreview: `${apiKey.key.substring(0, 12)}...${apiKey.key.substring(apiKey.key.length - 4)}`,
        status: apiKey.status,
        permissions: apiKey.permissions,
        allowedEndpoints: apiKey.allowedEndpoints,
        createdAt: apiKey.createdAt,
        createdBy: apiKey.createdBy,
        expiresAt: apiKey.expiresAt,
        lastUsedAt: apiKey.lastUsedAt,
        usageCount: apiKey.usageCount,
        rateLimitPerMinute: apiKey.rateLimitPerMinute,
        rateLimitPerHour: apiKey.rateLimitPerHour,
        ipWhitelist: apiKey.ipWhitelist,
        metadata: apiKey.metadata,
      },
    });
  } catch (error) {
    console.error("❌ Error getting API key:", error);
    return c.json(
      {
        error: "Failed to get API key",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// UPDATE API KEY
// ============================================================================

apiKeyRoutes.put("/:keyId", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const keyId = c.req.param("keyId");
    const body = await c.req.json();

    // Get key string from ID
    const keyStringData = await kv.get(`apikey_id_${keyId}`);
    if (!keyStringData || !keyStringData.keyString) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Get full API key
    const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
    if (!apiKey || apiKey.organizationId !== organizationId) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Update allowed fields
    if (body.name) apiKey.name = body.name;
    if (body.description !== undefined) apiKey.description = body.description;
    if (body.permissions) apiKey.permissions = body.permissions;
    if (body.allowedEndpoints !== undefined) apiKey.allowedEndpoints = body.allowedEndpoints;
    if (body.ipWhitelist !== undefined) apiKey.ipWhitelist = body.ipWhitelist;
    if (body.metadata) apiKey.metadata = { ...apiKey.metadata, ...body.metadata };

    // Save updated key
    await kv.set(`apikey_${keyStringData.keyString}`, apiKey);

    console.log(`✅ API key updated: ${apiKey.name} (${keyId})`);

    return c.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        description: apiKey.description,
        permissions: apiKey.permissions,
        allowedEndpoints: apiKey.allowedEndpoints,
      },
    });
  } catch (error) {
    console.error("❌ Error updating API key:", error);
    return c.json(
      {
        error: "Failed to update API key",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// REVOKE API KEY
// ============================================================================

apiKeyRoutes.delete("/:keyId", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const keyId = c.req.param("keyId");

    // Get key string from ID
    const keyStringData = await kv.get(`apikey_id_${keyId}`);
    if (!keyStringData || !keyStringData.keyString) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Get full API key
    const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
    if (!apiKey || apiKey.organizationId !== organizationId) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Mark as revoked
    apiKey.status = "revoked";
    await kv.set(`apikey_${keyStringData.keyString}`, apiKey);

    console.log(`✅ API key revoked: ${apiKey.name} (${keyId})`);

    return c.json({
      success: true,
      message: "API key revoked successfully",
    });
  } catch (error) {
    console.error("❌ Error revoking API key:", error);
    return c.json(
      {
        error: "Failed to revoke API key",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// GET API KEY AUDIT LOGS
// ============================================================================

apiKeyRoutes.get("/:keyId/logs", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const keyId = c.req.param("keyId");
    const limit = parseInt(c.req.query("limit") || "100");
    const date = c.req.query("date") || new Date().toISOString().split("T")[0];

    // Get key to verify ownership
    const keyStringData = await kv.get(`apikey_id_${keyId}`);
    if (!keyStringData || !keyStringData.keyString) {
      return c.json({ error: "API key not found" }, 404);
    }

    const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
    if (!apiKey || apiKey.organizationId !== organizationId) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Get logs for this key
    const logPrefix = `apilog_${date}_${keyId}`;
    const logsData = await kv.getByPrefix(logPrefix);

    // Sort by timestamp (newest first) and limit
    const logs = logsData
      .map((item) => item.value)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

    return c.json({
      success: true,
      logs,
      total: logs.length,
      date,
    });
  } catch (error) {
    console.error("❌ Error getting API key logs:", error);
    return c.json(
      {
        error: "Failed to get API key logs",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// TEST API KEY (Quick validation endpoint for integrators)
// ============================================================================

/**
 * Test endpoint to verify API key is valid and working
 * GET /api-keys/test
 * Headers: X-API-Key: sk_live_xxx
 * 
 * This is the ONLY way to test API keys created by Epic Global's API key management.
 * External keys (from Stripe, other services, etc.) will NOT work.
 */
apiKeyRoutes.get("/test", async (c) => {
  try {
    console.log("\n========================================");
    console.log("🧪 [Test Endpoint] Request received");
    console.log("🧪 [Test Endpoint] Method:", c.req.method);
    console.log("🧪 [Test Endpoint] Path:", c.req.path);
    console.log("🧪 [Test Endpoint] URL:", c.req.url);
    console.log("========================================");
    
    // Check ALL headers
    const allHeaders: Record<string, string> = {};
    c.req.raw.headers.forEach((value, key) => {
      allHeaders[key] = value;
    });
    console.log("🧪 [Test Endpoint] All Headers:", JSON.stringify(allHeaders, null, 2));
    
    const apiKeyHeader = c.req.header("X-API-Key");
    console.log("🧪 [Test Endpoint] X-API-Key header extracted:", apiKeyHeader ? `${apiKeyHeader.substring(0, 15)}...${apiKeyHeader.substring(apiKeyHeader.length - 4)}` : 'NOT PROVIDED');
    
    const apiKey = c.get("apiKey");
    const isAPIKeyAuth = c.get("isAPIKeyAuth");
    const organizationId = c.get("organizationId");
    const userId = c.get("userId");
    
    console.log("🧪 [Test Endpoint] Context values:");
    console.log("  - isAPIKeyAuth:", isAPIKeyAuth);
    console.log("  - apiKey present:", !!apiKey);
    console.log("  - organizationId:", organizationId);
    console.log("  - userId:", userId);
    
    if (apiKey) {
      console.log("🧪 [Test Endpoint] API Key Details:");
      console.log("  - name:", apiKey.name);
      console.log("  - status:", apiKey.status);
      console.log("  - organizationId:", apiKey.organizationId);
    }
    
    // If we got here WITHOUT a valid API key, the middleware validation failed
    if (!isAPIKeyAuth || !apiKey) {
      console.log("❌ [Test Endpoint] No valid API key in context");
      console.log("❌ [Test Endpoint] This means middleware either didn't run or validation failed");
      console.log("========================================\n");
      
      // Provide helpful error message
      const helpMessage = apiKeyHeader 
        ? "The API key provided was not found in Epic Global's database. Only keys created through Epic Global's Admin Console → API Key Management can be used. External API keys (from Stripe, other services, etc.) are not accepted."
        : "No API key was provided in the X-API-Key header.";
      
      return c.json({
        success: false,
        error: "Unauthorized",
        message: helpMessage,
        instructions: {
          step1: "Go to Admin Console → API Key Management in Epic Global",
          step2: "Click 'Create API Key' and configure permissions",
          step3: "Copy the generated key (shown only once)",
          step4: "Use that key in the X-API-Key header for this test endpoint",
        },
        debug: {
          headerProvided: !!apiKeyHeader,
          headerFormat: apiKeyHeader ? apiKeyHeader.substring(0, 8) : null,
          middlewareRan: isAPIKeyAuth !== undefined,
          contextSet: !!apiKey,
          note: "Only keys generated by Epic Global's /api-keys/create endpoint will work",
        }
      }, 401);
    }

    console.log("✅ [Test Endpoint] Returning success for API key:", apiKey.name);
    console.log("========================================\n");

    // Return success with key info
    return c.json({
      success: true,
      message: "✅ API key is valid and working!",
      authentication: {
        keyId: apiKey.id,
        keyName: apiKey.name,
        organizationId: apiKey.organizationId,
        status: apiKey.status,
      },
      permissions: apiKey.permissions,
      rateLimits: {
        perMinute: apiKey.rateLimitPerMinute,
        perHour: apiKey.rateLimitPerHour,
      },
      usage: {
        totalRequests: apiKey.usageCount,
        lastUsedAt: apiKey.lastUsedAt,
      },
      expiresAt: apiKey.expiresAt,
    });
  } catch (error) {
    console.error("❌ [Test Endpoint] Error:", error);
    console.error("❌ [Test Endpoint] Stack:", error instanceof Error ? error.stack : "No stack");
    console.log("========================================\n");
    
    return c.json(
      {
        success: false,
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// DEBUG ENDPOINTS
// ============================================================================

/**
 * List ALL API keys in database (for debugging)
 */
apiKeyRoutes.get("/debug/all", async (c) => {
  try {
    console.log(`\n🔍 [DEBUG ALL] Fetching all API keys from database...`);
    
    // Get ALL keys with apikey_ prefix
    const allKeys = await kv.getByPrefix(`apikey_`);
    console.log(`🔍 [DEBUG ALL] Total entries found:`, allKeys.length);
    
    // Separate primary keys from ID lookups
    const primaryKeys = allKeys.filter(k => !k.key.includes('apikey_id_'));
    const idLookups = allKeys.filter(k => k.key.includes('apikey_id_'));
    
    console.log(`🔍 [DEBUG ALL] Primary keys:`, primaryKeys.length);
    console.log(`🔍 [DEBUG ALL] ID lookups:`, idLookups.length);
    
    // Get all org lists
    const orgLists = await kv.getByPrefix(`org_apikeys_`);
    console.log(`🔍 [DEBUG ALL] Organization lists:`, orgLists.length);
    
    return c.json({
      success: true,
      summary: {
        totalEntries: allKeys.length,
        primaryKeys: primaryKeys.length,
        idLookups: idLookups.length,
        orgLists: orgLists.length,
      },
      primaryKeys: primaryKeys.map(k => ({
        storageKey: k.key,
        id: k.value?.id,
        name: k.value?.name,
        organizationId: k.value?.organizationId,
        status: k.value?.status,
        createdAt: k.value?.createdAt,
        keyPreview: k.value?.key ? `${k.value.key.substring(0, 15)}...` : 'N/A',
      })),
      idLookups: idLookups.map(k => ({
        storageKey: k.key,
        keyString: k.value?.keyString,
      })),
      orgLists: orgLists.map(k => ({
        storageKey: k.key,
        keyIds: k.value,
      })),
    });
  } catch (error) {
    console.error("❌ [DEBUG ALL] Error:", error);
    return c.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

/**
 * Check if specific API key exists in database
 */
apiKeyRoutes.get("/debug/:keyString", async (c) => {
  try {
    const keyString = c.req.param("keyString");
    
    console.log(`\n🔍 [DEBUG] Checking for key: ${keyString}`);
    console.log(`🔍 [DEBUG] Storage key format: apikey_${keyString}`);
    
    // Try to get the API key
    const apiKey = await kv.get(`apikey_${keyString}`);
    
    if (!apiKey) {
      console.log(`❌ [DEBUG] Key not found: apikey_${keyString}`);
      
      // Try to find all keys with this prefix
      const allKeys = await kv.getByPrefix(`apikey_`);
      const primaryKeys = allKeys.filter(k => !k.key.includes('apikey_id_'));
      console.log(`🔍 [DEBUG] Total primary keys in database:`, primaryKeys.length);
      
      return c.json({
        found: false,
        message: "API key not found in database",
        searchedKey: `apikey_${keyString}`,
        totalPrimaryKeysInDatabase: primaryKeys.length,
        sampleKeys: primaryKeys.slice(0, 5).map(k => ({
          storageKey: k.key,
          name: k.value?.name,
          id: k.value?.id,
          keyPreview: k.value?.key ? `${k.value.key.substring(0, 15)}...` : 'N/A',
        })),
      });
    }
    
    console.log(`✅ [DEBUG] Key found:`, apiKey.name);
    
    return c.json({
      found: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        organizationId: apiKey.organizationId,
        status: apiKey.status,
        createdAt: apiKey.createdAt,
        expiresAt: apiKey.expiresAt,
        keyPreview: apiKey.key ? `${apiKey.key.substring(0, 15)}...` : 'N/A',
      },
    });
  } catch (error) {
    console.error("❌ [DEBUG] Error:", error);
    return c.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

// ============================================================================
// GET API KEY USAGE STATISTICS
// ============================================================================

apiKeyRoutes.get("/:keyId/stats", async (c) => {
  try {
    const organizationId = c.get("organizationId");
    const keyId = c.req.param("keyId");

    // Get key
    const keyStringData = await kv.get(`apikey_id_${keyId}`);
    if (!keyStringData || !keyStringData.keyString) {
      return c.json({ error: "API key not found" }, 404);
    }

    const apiKey = await kv.get(`apikey_${keyStringData.keyString}`);
    if (!apiKey || apiKey.organizationId !== organizationId) {
      return c.json({ error: "API key not found" }, 404);
    }

    // Get logs for the past 7 days
    const stats = {
      totalRequests: apiKey.usageCount || 0,
      lastUsed: apiKey.lastUsedAt,
      dailyStats: [] as any[],
    };

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const logPrefix = `apilog_${dateStr}_${keyId}`;
      const logsData = await kv.getByPrefix(logPrefix);

      const dayLogs = logsData.map((item) => item.value);
      const successCount = dayLogs.filter((log) => log.success).length;
      const errorCount = dayLogs.filter((log) => !log.success).length;

      stats.dailyStats.push({
        date: dateStr,
        totalRequests: dayLogs.length,
        successRequests: successCount,
        errorRequests: errorCount,
        avgResponseTime:
          dayLogs.length > 0
            ? Math.round(
                dayLogs.reduce((sum, log) => sum + (log.responseTime || 0), 0) /
                  dayLogs.length
              )
            : 0,
      });
    }

    return c.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("❌ Error getting API key stats:", error);
    return c.json(
      {
        error: "Failed to get API key statistics",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

export default apiKeyRoutes;
