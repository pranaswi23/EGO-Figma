/**
 * API Integrations Framework
 * Centralized management for all external API integrations
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

interface APIConfig {
  name: string;
  enabled: boolean;
  apiKey?: string;
  baseUrl?: string;
  rateLimit?: number; // requests per minute
  timeout?: number; // milliseconds
}

// Get API configuration from environment variables
export const getAPIConfig = (service: string): APIConfig | null => {
  const configs: Record<string, APIConfig> = {
    keepa: {
      name: 'Keepa',
      enabled: !!process.env.KEEPA_API_KEY,
      apiKey: process.env.KEEPA_API_KEY,
      baseUrl: 'https://api.keepa.com',
      rateLimit: 60,
      timeout: 10000
    },
    openai: {
      name: 'OpenAI',
      enabled: !!process.env.OPENAI_API_KEY,
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: 'https://api.openai.com/v1',
      rateLimit: 20,
      timeout: 30000
    },
    helium10: {
      name: 'Helium 10',
      enabled: !!process.env.HELIUM10_API_KEY,
      apiKey: process.env.HELIUM10_API_KEY,
      baseUrl: 'https://api.helium10.com/v1',
      rateLimit: 30,
      timeout: 10000
    },
    shiphero: {
      name: 'ShipHero',
      enabled: !!process.env.SHIPHERO_API_TOKEN,
      apiKey: process.env.SHIPHERO_API_TOKEN,
      baseUrl: 'https://public-api.shiphero.com/graphql',
      rateLimit: 60,
      timeout: 15000
    },
    slack: {
      name: 'Slack',
      enabled: !!process.env.SLACK_WEBHOOK_URL,
      apiKey: process.env.SLACK_WEBHOOK_URL,
      baseUrl: process.env.SLACK_WEBHOOK_URL,
      rateLimit: 10,
      timeout: 5000
    },
    osello: {
      name: 'Osello',
      enabled: !!process.env.OSELLO_API_KEY,
      apiKey: process.env.OSELLO_API_KEY,
      baseUrl: 'https://api.osello.com/v1',
      rateLimit: 30,
      timeout: 15000
    }
  };

  return configs[service] || null;
};

// ============================================================================
// KEEPA API - Amazon Price & Sales History
// ============================================================================

export interface KeepaProduct {
  asin: string;
  title: string;
  salesRank: number[];
  buyBoxPrice: number[];
  amazonPrice: number[];
  competitorPrices: number[][];
  stockStatus: string[];
  reviewCount: number;
  rating: number;
}

export async function keepaGetProductHistory(asin: string): Promise<KeepaProduct | null> {
  const config = getAPIConfig('keepa');
  if (!config?.enabled) {
    console.warn('Keepa API not configured');
    return null;
  }

  try {
    const response = await fetch(
      `${config.baseUrl}/product?key=${config.apiKey}&domain=1&asin=${asin}&stats=90`,
      { 
        method: 'GET',
        signal: AbortSignal.timeout(config.timeout || 10000)
      }
    );

    if (!response.ok) {
      throw new Error(`Keepa API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.products?.[0] || null;
  } catch (error) {
    console.error('Keepa API error:', error);
    return null;
  }
}

// ============================================================================
// OPENAI API - Content Generation
// ============================================================================

export interface OpenAIRequest {
  prompt: string;
  model?: 'gpt-4' | 'gpt-4-turbo' | 'gpt-3.5-turbo';
  maxTokens?: number;
  temperature?: number;
}

export async function openaiGenerateContent(request: OpenAIRequest): Promise<string | null> {
  const config = getAPIConfig('openai');
  if (!config?.enabled) {
    console.warn('OpenAI API not configured');
    return null;
  }

  try {
    const response = await fetch(
      `${config.baseUrl}/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model: request.model || 'gpt-4-turbo',
          messages: [
            { role: 'user', content: request.prompt }
          ],
          max_tokens: request.maxTokens || 500,
          temperature: request.temperature || 0.7
        }),
        signal: AbortSignal.timeout(config.timeout || 30000)
      }
    );

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return null;
  }
}

// Specific content generation functions
export async function generateProductDescription(productName: string, features: string[]): Promise<string | null> {
  const prompt = `Write a compelling, SEO-optimized product description for:
Product: ${productName}
Features: ${features.join(', ')}

Requirements:
- 200-300 words
- Highlight key benefits
- Include relevant keywords naturally
- Professional tone
- Engaging and persuasive

Description:`;

  return openaiGenerateContent({ prompt, maxTokens: 400 });
}

export async function generateBulletPoints(productName: string, features: string[]): Promise<string[] | null> {
  const prompt = `Create 5 compelling bullet points for Amazon listing:
Product: ${productName}
Features: ${features.join(', ')}

Requirements:
- Start with key benefit
- Include specs
- SEO-optimized
- Each under 200 characters

Format as numbered list.`;

  const response = await openaiGenerateContent({ prompt, maxTokens: 300 });
  if (!response) return null;

  // Parse numbered list
  return response
    .split('\n')
    .filter(line => line.match(/^\d+\./))
    .map(line => line.replace(/^\d+\.\s*/, '').trim())
    .slice(0, 5);
}

export async function optimizeTitle(currentTitle: string, keywords: string[]): Promise<string | null> {
  const prompt = `Optimize this Amazon product title for SEO:
Current: ${currentTitle}
Target Keywords: ${keywords.join(', ')}

Requirements:
- Under 200 characters
- Include brand and key features
- Natural keyword placement
- Professional format

Optimized Title:`;

  return openaiGenerateContent({ prompt, maxTokens: 100 });
}

// ============================================================================
// HELIUM 10 API - Keyword Research & SEO
// ============================================================================

export interface Helium10Keyword {
  keyword: string;
  searchVolume: number;
  competition: 'low' | 'medium' | 'high';
  cpc: number;
  trend: 'rising' | 'stable' | 'declining';
}

export async function helium10KeywordResearch(seed: string): Promise<Helium10Keyword[] | null> {
  const config = getAPIConfig('helium10');
  if (!config?.enabled) {
    console.warn('Helium 10 API not configured');
    return null;
  }

  try {
    const response = await fetch(
      `${config.baseUrl}/keywords/research`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          seed_keyword: seed,
          marketplace: 'amazon_us'
        }),
        signal: AbortSignal.timeout(config.timeout || 10000)
      }
    );

    if (!response.ok) {
      throw new Error(`Helium 10 API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.keywords || [];
  } catch (error) {
    console.error('Helium 10 API error:', error);
    return null;
  }
}

// ============================================================================
// SHIPHERO API - Warehouse Management
// ============================================================================

export interface ShipHeroInventory {
  sku: string;
  quantity: number;
  warehouse: string;
  location: string;
  lastUpdated: string;
}

export async function shipheroGetInventory(sku?: string): Promise<ShipHeroInventory[] | null> {
  const config = getAPIConfig('shiphero');
  if (!config?.enabled) {
    console.warn('ShipHero API not configured');
    return null;
  }

  const query = `
    query {
      products(sku: "${sku || ''}") {
        edges {
          node {
            sku
            warehouse_products {
              quantity
              warehouse {
                name
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      config.baseUrl!,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({ query }),
        signal: AbortSignal.timeout(config.timeout || 15000)
      }
    );

    if (!response.ok) {
      throw new Error(`ShipHero API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Transform GraphQL response
    return data.data?.products?.edges?.map((edge: any) => ({
      sku: edge.node.sku,
      quantity: edge.node.warehouse_products?.[0]?.quantity || 0,
      warehouse: edge.node.warehouse_products?.[0]?.warehouse?.name || 'Unknown',
      location: '',
      lastUpdated: new Date().toISOString()
    })) || [];
  } catch (error) {
    console.error('ShipHero API error:', error);
    return null;
  }
}

// ============================================================================
// SLACK API - Notifications
// ============================================================================

export interface SlackMessage {
  text: string;
  channel?: string;
  attachments?: Array<{
    color?: string;
    title?: string;
    text?: string;
    fields?: Array<{title: string; value: string; short?: boolean}>;
  }>;
}

export async function slackSendMessage(message: SlackMessage): Promise<boolean> {
  const config = getAPIConfig('slack');
  if (!config?.enabled) {
    console.warn('Slack webhook not configured');
    return false;
  }

  try {
    const response = await fetch(
      config.baseUrl!,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(config.timeout || 5000)
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Slack API error:', error);
    return false;
  }
}

// Pre-built notification templates
export async function slackNotifyLowStock(sku: string, currentStock: number, reorderPoint: number): Promise<boolean> {
  return slackSendMessage({
    text: '🚨 Low Stock Alert',
    attachments: [{
      color: 'danger',
      title: 'Low Stock Alert',
      fields: [
        { title: 'SKU', value: sku, short: true },
        { title: 'Current Stock', value: currentStock.toString(), short: true },
        { title: 'Reorder Point', value: reorderPoint.toString(), short: true },
        { title: 'Action Required', value: 'Create Purchase Order', short: false }
      ]
    }]
  });
}

export async function slackNotifyPOApproval(poNumber: string, supplier: string, total: number): Promise<boolean> {
  return slackSendMessage({
    text: '📋 P.O. Awaiting Approval',
    attachments: [{
      color: 'warning',
      title: 'Purchase Order Approval Required',
      fields: [
        { title: 'P.O. Number', value: poNumber, short: true },
        { title: 'Supplier', value: supplier, short: true },
        { title: 'Total Amount', value: `$${total.toLocaleString()}`, short: true }
      ]
    }]
  });
}

export async function slackNotifyOrderShipped(orderNumber: string, tracking: string): Promise<boolean> {
  return slackSendMessage({
    text: '📦 Order Shipped',
    attachments: [{
      color: 'good',
      title: 'Order Shipped Successfully',
      fields: [
        { title: 'Order Number', value: orderNumber, short: true },
        { title: 'Tracking', value: tracking, short: true }
      ]
    }]
  });
}

// ============================================================================
// OSELLO API - Multi-Marketplace Listing
// ============================================================================

export interface OselloListing {
  title: string;
  description: string;
  price: number;
  images: string[];
  sku: string;
  category: string;
  marketplaces: string[]; // ['amazon', 'walmart', 'ebay', 'tiktok']
}

export async function oselloCreateListing(listing: OselloListing): Promise<string | null> {
  const config = getAPIConfig('osello');
  if (!config?.enabled) {
    console.warn('Osello API not configured');
    return null;
  }

  try {
    const response = await fetch(
      `${config.baseUrl}/listings`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify(listing),
        signal: AbortSignal.timeout(config.timeout || 15000)
      }
    );

    if (!response.ok) {
      throw new Error(`Osello API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.listingId || null;
  } catch (error) {
    console.error('Osello API error:', error);
    return null;
  }
}

export async function oselloOptimizeListing(sku: string): Promise<OselloListing | null> {
  const config = getAPIConfig('osello');
  if (!config?.enabled) {
    console.warn('Osello API not configured');
    return null;
  }

  try {
    const response = await fetch(
      `${config.baseUrl}/listings/${sku}/optimize`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`
        },
        signal: AbortSignal.timeout(config.timeout || 15000)
      }
    );

    if (!response.ok) {
      throw new Error(`Osello API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.optimizedListing || null;
  } catch (error) {
    console.error('Osello API error:', error);
    return null;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export function isAPIEnabled(service: string): boolean {
  const config = getAPIConfig(service);
  return config?.enabled || false;
}

export function getAllEnabledAPIs(): string[] {
  return ['keepa', 'openai', 'helium10', 'shiphero', 'slack', 'osello']
    .filter(service => isAPIEnabled(service));
}

export function getAPIStatus(): Record<string, boolean> {
  return {
    keepa: isAPIEnabled('keepa'),
    openai: isAPIEnabled('openai'),
    helium10: isAPIEnabled('helium10'),
    shiphero: isAPIEnabled('shiphero'),
    slack: isAPIEnabled('slack'),
    osello: isAPIEnabled('osello')
  };
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

export class APIError extends Error {
  constructor(
    public service: string,
    public statusCode?: number,
    message?: string
  ) {
    super(`${service} API Error: ${message || 'Unknown error'}`);
    this.name = 'APIError';
  }
}

// ============================================================================
// RATE LIMITING
// ============================================================================

const rateLimiters: Record<string, { count: number; resetTime: number }> = {};

export function checkRateLimit(service: string): boolean {
  const config = getAPIConfig(service);
  if (!config?.rateLimit) return true;

  const now = Date.now();
  const limiter = rateLimiters[service];

  if (!limiter || now > limiter.resetTime) {
    rateLimiters[service] = {
      count: 1,
      resetTime: now + 60000 // Reset after 1 minute
    };
    return true;
  }

  if (limiter.count >= config.rateLimit) {
    return false; // Rate limit exceeded
  }

  limiter.count++;
  return true;
}

// ============================================================================
// LOGGING
// ============================================================================

export function logAPICall(service: string, method: string, success: boolean, duration: number): void {
  console.log(`[API] ${service}.${method} - ${success ? 'SUCCESS' : 'FAILED'} - ${duration}ms`);
}
