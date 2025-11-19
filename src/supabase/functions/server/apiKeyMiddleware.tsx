/**
 * API Key Security Middleware
 * 
 * Provides secure API key authentication for third-party integrations
 * Features:
 * - API key validation
 * - Scoped permissions
 * - Rate limiting
 * - Audit logging
 * - Organization isolation
 */

import { Context } from "npm:hono";
import * as kv from "./kv_store.tsx";

// ============================================================================
// TYPES
// ============================================================================

export interface APIKey {
  id: string;
  key: string;
  organizationId: string;
  name: string;
  description: string;
  permissions: {
    products?: { read: boolean; write: boolean; delete: boolean };
    inventory?: { read: boolean; write: boolean; delete: boolean };
    orders?: { read: boolean; write: boolean; delete: boolean };
    brands?: { read: boolean; write: boolean; delete: boolean };
    purchaseOrders?: { read: boolean; write: boolean; delete: boolean };
    reports?: { read: boolean; write: boolean; delete: boolean };
  };
  allowedEndpoints?: string[];
  rateLimitPerMinute: number;
  rateLimitPerHour: number;
  status: "active" | "revoked" | "expired";
  createdAt: string;
  createdBy: string;
  expiresAt?: string;
  lastUsedAt?: string;
  usageCount: number;
  ipWhitelist?: string[];
  metadata?: {
    companyName?: string;
    contactEmail?: string;
    webhookUrl?: string;
  };
}

export interface AuditLog {
  id: string;
  apiKeyId: string;
  apiKeyName: string;
  organizationId: string;
  method: string;
  endpoint: string;
  requestBody?: any;
  statusCode: number;
  responseTime: number;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  resourcesAccessed?: string[];
  success: boolean;
  error?: string;
}

interface RateLimitInfo {
  count: number;
  windowStart: number;
}

// ============================================================================
// API KEY GENERATION
// ============================================================================

/**
 * Generates a secure random API key
 * Format: sk_{environment}_{random}
 */
export function generateAPIKey(environment: "live" | "test" = "live"): string {
  const randomBytes = new Uint8Array(24);
  crypto.getRandomValues(randomBytes);
  const randomString = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `sk_${environment}_${randomString}`;
}

// ============================================================================
// API KEY VALIDATION
// ============================================================================

/**
 * Validates an API key and returns the associated key data
 */
export async function validateAPIKey(
  apiKeyString: string
): Promise<{ valid: boolean; apiKey?: APIKey; error?: string }> {
  console.log(`\n🔐 [VALIDATE] Validating API key...`);
  console.log(`🔐 [VALIDATE] Key format: ${apiKeyString.substring(0, 15)}...`);
  
  if (!apiKeyString || !apiKeyString.startsWith("sk_")) {
    console.log(`❌ [VALIDATE] Invalid format - must start with sk_`);
    return { valid: false, error: "Invalid API key format" };
  }

  // Get API key from KV store
  const storageKey = `apikey_${apiKeyString}`;
  console.log(`🔐 [VALIDATE] Looking up key:`, storageKey);
  
  const apiKey = await kv.get(storageKey);

  if (!apiKey) {
    console.log(`❌ [VALIDATE] Key not found in database`);
    
    // Debug: Check what keys exist
    const allKeys = await kv.getByPrefix(`apikey_`);
    const primaryKeys = allKeys.filter(k => !k.key.includes('apikey_id_'));
    console.log(`🔍 [VALIDATE] Total primary keys in DB:`, primaryKeys.length);
    if (primaryKeys.length > 0) {
      console.log(`🔍 [VALIDATE] Sample keys:`, primaryKeys.slice(0, 3).map(k => k.key));
    }
    
    return { valid: false, error: "API key not found" };
  }

  console.log(`✅ [VALIDATE] Key found:`, apiKey.name);

  // Check if key is active
  if (apiKey.status !== "active") {
    console.log(`❌ [VALIDATE] Key status is ${apiKey.status}`);
    return { valid: false, error: `API key is ${apiKey.status}` };
  }

  // Check if key has expired
  if (apiKey.expiresAt) {
    const expiryDate = new Date(apiKey.expiresAt);
    if (expiryDate < new Date()) {
      console.log(`❌ [VALIDATE] Key has expired`);
      // Auto-expire the key
      apiKey.status = "expired";
      await kv.set(`apikey_${apiKeyString}`, apiKey);
      return { valid: false, error: "API key has expired" };
    }
  }

  console.log(`✅ [VALIDATE] Key is valid and active`);
  return { valid: true, apiKey };
}

// ============================================================================
// PERMISSION CHECKING
// ============================================================================

/**
 * Checks if an API key has permission to access a specific resource
 */
export function hasPermission(
  apiKey: APIKey,
  resource: string,
  action: "read" | "write" | "delete"
): boolean {
  const resourcePermissions = apiKey.permissions[resource as keyof typeof apiKey.permissions];
  
  if (!resourcePermissions) {
    return false;
  }

  return resourcePermissions[action] === true;
}

/**
 * Checks if an API key can access a specific endpoint
 */
export function canAccessEndpoint(apiKey: APIKey, endpoint: string): boolean {
  // If no endpoint restrictions, allow all
  if (!apiKey.allowedEndpoints || apiKey.allowedEndpoints.length === 0) {
    return true;
  }

  // Check if endpoint matches any allowed pattern
  return apiKey.allowedEndpoints.some((pattern) => {
    // Convert pattern to regex (simple wildcard support)
    const regexPattern = pattern
      .replace(/\*/g, ".*")
      .replace(/\//g, "\\/");
    const regex = new RegExp(`^${regexPattern}$`);
    return regex.test(endpoint);
  });
}

// ============================================================================
// RATE LIMITING
// ============================================================================

/**
 * Checks if an API key has exceeded its rate limit
 */
export async function checkRateLimit(
  apiKey: APIKey
): Promise<{ allowed: boolean; retryAfter?: number; remaining?: number }> {
  const now = Date.now();
  const minuteWindow = 60 * 1000; // 1 minute in ms
  const hourWindow = 60 * 60 * 1000; // 1 hour in ms

  // Get rate limit counters
  const minuteKey = `ratelimit_minute_${apiKey.id}_${Math.floor(now / minuteWindow)}`;
  const hourKey = `ratelimit_hour_${apiKey.id}_${Math.floor(now / hourWindow)}`;

  const minuteData: RateLimitInfo = (await kv.get(minuteKey)) || {
    count: 0,
    windowStart: now,
  };
  const hourData: RateLimitInfo = (await kv.get(hourKey)) || {
    count: 0,
    windowStart: now,
  };

  // Check minute limit
  if (minuteData.count >= apiKey.rateLimitPerMinute) {
    const retryAfter = Math.ceil(
      (minuteData.windowStart + minuteWindow - now) / 1000
    );
    return { allowed: false, retryAfter, remaining: 0 };
  }

  // Check hour limit
  if (hourData.count >= apiKey.rateLimitPerHour) {
    const retryAfter = Math.ceil(
      (hourData.windowStart + hourWindow - now) / 1000
    );
    return { allowed: false, retryAfter, remaining: 0 };
  }

  // Increment counters
  minuteData.count++;
  hourData.count++;

  await kv.set(minuteKey, minuteData);
  await kv.set(hourKey, hourData);

  // Return remaining requests in current minute
  const remaining = apiKey.rateLimitPerMinute - minuteData.count;

  return { allowed: true, remaining };
}

// ============================================================================
// AUDIT LOGGING
// ============================================================================

/**
 * Logs an API request for audit purposes
 */
export async function logAPIRequest(
  apiKey: APIKey,
  c: Context,
  statusCode: number,
  responseTime: number,
  success: boolean,
  error?: string
): Promise<void> {
  const timestamp = new Date().toISOString();
  const logId = `log_${Date.now()}_${apiKey.id}`;

  const log: AuditLog = {
    id: logId,
    apiKeyId: apiKey.id,
    apiKeyName: apiKey.name,
    organizationId: apiKey.organizationId,
    method: c.req.method,
    endpoint: c.req.path,
    statusCode,
    responseTime,
    ipAddress: c.req.header("x-forwarded-for") || c.req.header("x-real-ip"),
    userAgent: c.req.header("user-agent"),
    timestamp,
    success,
    error,
  };

  // Store audit log
  const auditKey = `apilog_${timestamp.split("T")[0]}_${apiKey.id}_${Date.now()}`;
  await kv.set(auditKey, log);

  // Update API key last used
  apiKey.lastUsedAt = timestamp;
  apiKey.usageCount = (apiKey.usageCount || 0) + 1;
  await kv.set(`apikey_${apiKey.key}`, apiKey);
}

// ============================================================================
// MIDDLEWARE
// ============================================================================

/**
 * Middleware to validate API key authentication
 * Use this middleware on routes that should accept API key auth
 */
export async function apiKeyAuthMiddleware(c: Context, next: () => Promise<void>) {
  const startTime = Date.now();

  // Check for API key in X-API-Key header
  const apiKeyString = c.req.header("X-API-Key");

  console.log(`\n🔐 [API Key Middleware] ========================`);
  console.log(`🔐 [API Key Middleware] Path: ${c.req.path}`);
  console.log(`🔐 [API Key Middleware] Method: ${c.req.method}`);
  console.log(`🔐 [API Key Middleware] API Key provided: ${apiKeyString ? 'Yes' : 'No'}`);
  if (apiKeyString) {
    console.log(`🔐 [API Key Middleware] Key preview: ${apiKeyString.substring(0, 15)}...`);
  }

  // If no API key, skip this middleware (allow other auth methods)
  if (!apiKeyString) {
    console.log(`🔐 [API Key Middleware] No API key provided, skipping to next middleware`);
    console.log(`🔐 [API Key Middleware] ========================\n`);
    return next();
  }

  console.log(`🔐 [API Key Middleware] Starting validation...`);

  // Validate API key
  const { valid, apiKey, error } = await validateAPIKey(apiKeyString);

  if (!valid || !apiKey) {
    const responseTime = Date.now() - startTime;
    console.error(`❌ [API Key Middleware] Validation failed: ${error}`);
    
    // Provide helpful error message
    let helpfulMessage = error || "Invalid API key";
    if (error === "API key not found") {
      helpfulMessage = "API key not found in Epic Global's database. Only keys created through Epic Global's API Key Management (Admin Console) are accepted. External API keys from other services will not work. Please create a new API key in Epic Global.";
    }
    
    return c.json(
      {
        success: false,
        error: "Unauthorized",
        message: helpfulMessage,
        hint: error === "API key not found" 
          ? "Go to Admin Console → API Key Management to create a valid API key"
          : undefined,
      },
      401
    );
  }

  console.log(`✅ [API Key Middleware] Valid API key: ${apiKey.name}`);
  console.log(`✅ [API Key Middleware] Organization: ${apiKey.organizationId}`);

  // Check rate limit
  const rateLimitResult = await checkRateLimit(apiKey);
  if (!rateLimitResult.allowed) {
    const responseTime = Date.now() - startTime;
    await logAPIRequest(apiKey, c, 429, responseTime, false, "Rate limit exceeded");
    
    return c.json(
      {
        error: "Rate limit exceeded",
        message: `You have exceeded the rate limit of ${apiKey.rateLimitPerMinute} requests per minute`,
        retryAfter: rateLimitResult.retryAfter,
        limit: apiKey.rateLimitPerMinute,
        remaining: 0,
      },
      429
    );
  }

  // Check endpoint access
  if (!canAccessEndpoint(apiKey, c.req.path)) {
    const responseTime = Date.now() - startTime;
    await logAPIRequest(apiKey, c, 403, responseTime, false, "Endpoint not allowed");
    
    return c.json(
      {
        error: "Forbidden",
        message: "API key does not have access to this endpoint",
      },
      403
    );
  }

  // Set context for downstream handlers
  c.set("apiKey", apiKey);
  c.set("isAPIKeyAuth", true);
  c.set("organizationId", apiKey.organizationId);
  c.set("userId", `apikey_${apiKey.id}`);
  c.set("userRole", "API");

  console.log(`✅ [API Key Middleware] Context set successfully`);
  console.log(`✅ [API Key Middleware] isAPIKeyAuth: true`);
  console.log(`✅ [API Key Middleware] apiKey.name: ${apiKey.name}`);
  console.log(`🔐 [API Key Middleware] ========================\n`);

  // Add response time tracking
  c.set("apiRequestStartTime", startTime);

  try {
    await next();
    
    // Log successful request
    const responseTime = Date.now() - startTime;
    await logAPIRequest(apiKey, c, 200, responseTime, true);
  } catch (err) {
    // Log failed request
    const responseTime = Date.now() - startTime;
    await logAPIRequest(
      apiKey,
      c,
      500,
      responseTime,
      false,
      err instanceof Error ? err.message : "Unknown error"
    );
    throw err;
  }
}

/**
 * Helper to check resource permission in route handlers
 */
export function requirePermission(
  c: Context,
  resource: string,
  action: "read" | "write" | "delete"
): boolean {
  const apiKey = c.get("apiKey") as APIKey | undefined;
  
  // If not using API key auth, allow (other auth will handle)
  if (!apiKey) {
    return true;
  }

  return hasPermission(apiKey, resource, action);
}
