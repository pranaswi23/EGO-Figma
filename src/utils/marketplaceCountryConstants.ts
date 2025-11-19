/**
 * Marketplace and Country Constants for Epic Global
 * 
 * This file defines all available marketplaces and countries.
 * Update this file to add new marketplaces or countries as Epic expands.
 */

// All available marketplaces (17 platforms)
export const MARKETPLACES = [
  // North America
  "Amazon",
  "Walmart",
  "eBay",
  "TikTok Shop",
  
  // LATAM
  "Mercado Libre",
  
  // China
  "Alibaba",
  "JD.com",
  "Pinduoduo",
  "WeChat",
  
  // Social Commerce (Global)
  "Facebook Marketplace",
  "Instagram Shopping",
  
  // APAC
  "Rakuten",
  "Shopee",
  "Lazada",
  
  // South Korea
  "Coupang",
  
  // India/Global
  "Flipkart",
] as const;

export type Marketplace = typeof MARKETPLACES[number];

// Countries organized by region (47 countries)
export const COUNTRIES_BY_REGION = {
  "North America": [
    "United States",
    "Canada",
    "Mexico",
  ],
  "Central America & Caribbean": [
    "Costa Rica",
    "Dominican Republic",
    "El Salvador",
    "Guatemala",
    "Honduras",
    "Nicaragua",
    "Panama",
  ],
  "South America": [
    "Argentina",
    "Bolivia",
    "Brazil",
    "Chile",
    "Colombia",
    "Ecuador",
    "Paraguay",
    "Peru",
    "Uruguay",
    "Venezuela",
  ],
  "Europe": [
    "Austria",
    "Belgium",
    "Bulgaria",
    "Croatia",
    "Cyprus",
    "Czech Republic",
    "Denmark",
    "Estonia",
    "Finland",
    "France",
    "Germany",
    "Greece",
    "Hungary",
    "Ireland",
    "Italy",
    "Latvia",
    "Lithuania",
    "Luxembourg",
    "Malta",
    "Netherlands",
    "Poland",
    "Portugal",
    "Romania",
    "Slovakia",
    "Slovenia",
    "Spain",
    "Sweden",
    "United Kingdom",
  ],
  "Middle East": [
    "Saudi Arabia",
    "United Arab Emirates",
    "Turkey",
  ],
  "Asia-Pacific": [
    "Australia",
    "China",
    "Hong Kong",
    "India",
    "Indonesia",
    "Japan",
    "Malaysia",
    "New Zealand",
    "Philippines",
    "Singapore",
    "South Korea",
    "Taiwan",
    "Thailand",
    "Vietnam",
  ],
} as const;

// Helper to get all countries as a flat array
export const ALL_COUNTRIES = Object.values(COUNTRIES_BY_REGION).flat();

// Suggested marketplace-country combinations based on typical availability
// This is just a helper/suggestion - Epic can customize per brand
export const DEFAULT_MARKETPLACE_AVAILABILITY: Record<string, string[]> = {
  // North America
  "United States": ["Amazon", "Walmart", "eBay", "TikTok Shop", "Facebook Marketplace", "Instagram Shopping"],
  "Canada": ["Amazon", "Walmart", "eBay", "TikTok Shop", "Facebook Marketplace", "Instagram Shopping"],
  "Mexico": ["Amazon", "Mercado Libre", "Walmart", "Facebook Marketplace", "Instagram Shopping"],
  
  // Central America & Caribbean
  "Costa Rica": ["Mercado Libre", "Facebook Marketplace"],
  "Dominican Republic": ["Mercado Libre", "Facebook Marketplace"],
  "El Salvador": ["Mercado Libre", "Facebook Marketplace"],
  "Guatemala": ["Mercado Libre", "Facebook Marketplace"],
  "Honduras": ["Mercado Libre", "Facebook Marketplace"],
  "Nicaragua": ["Mercado Libre", "Facebook Marketplace"],
  "Panama": ["Mercado Libre", "Facebook Marketplace"],
  
  // South America
  "Argentina": ["Mercado Libre", "Amazon", "Facebook Marketplace"],
  "Bolivia": ["Mercado Libre", "Facebook Marketplace"],
  "Brazil": ["Mercado Libre", "Amazon", "Facebook Marketplace"],
  "Chile": ["Mercado Libre", "Amazon", "Facebook Marketplace"],
  "Colombia": ["Mercado Libre", "Amazon", "Facebook Marketplace"],
  "Ecuador": ["Mercado Libre", "Facebook Marketplace"],
  "Paraguay": ["Mercado Libre", "Facebook Marketplace"],
  "Peru": ["Mercado Libre", "Facebook Marketplace"],
  "Uruguay": ["Mercado Libre", "Facebook Marketplace"],
  "Venezuela": ["Mercado Libre", "Facebook Marketplace"],
  
  // Europe
  "United Kingdom": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "Germany": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "France": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "Italy": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "Spain": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "Netherlands": ["Amazon", "eBay", "Facebook Marketplace", "Instagram Shopping"],
  "Poland": ["Amazon", "eBay", "Facebook Marketplace"],
  "Sweden": ["Amazon", "Facebook Marketplace"],
  "Belgium": ["Amazon", "eBay", "Facebook Marketplace"],
  "Austria": ["Amazon", "Facebook Marketplace"],
  "Czech Republic": ["Amazon", "Facebook Marketplace"],
  "Denmark": ["Facebook Marketplace"],
  "Finland": ["Facebook Marketplace"],
  "Greece": ["Facebook Marketplace"],
  "Hungary": ["Facebook Marketplace"],
  "Ireland": ["Amazon", "Facebook Marketplace"],
  "Portugal": ["Facebook Marketplace"],
  "Romania": ["Facebook Marketplace"],
  "Slovakia": ["Facebook Marketplace"],
  "Slovenia": ["Facebook Marketplace"],
  "Bulgaria": ["Facebook Marketplace"],
  "Croatia": ["Facebook Marketplace"],
  "Cyprus": ["Facebook Marketplace"],
  "Estonia": ["Facebook Marketplace"],
  "Latvia": ["Facebook Marketplace"],
  "Lithuania": ["Facebook Marketplace"],
  "Luxembourg": ["Amazon", "Facebook Marketplace"],
  "Malta": ["Facebook Marketplace"],
  
  // Middle East
  "United Arab Emirates": ["Amazon", "Facebook Marketplace"],
  "Saudi Arabia": ["Amazon", "Facebook Marketplace"],
  "Turkey": ["Amazon", "Facebook Marketplace"],
  
  // Asia-Pacific
  "Australia": ["Amazon", "eBay", "Facebook Marketplace"],
  "Japan": ["Amazon", "Rakuten", "Facebook Marketplace"],
  "Singapore": ["Amazon", "Shopee", "Lazada", "Facebook Marketplace"],
  "India": ["Amazon", "Flipkart", "Facebook Marketplace"],
  "China": ["Alibaba", "JD.com", "Pinduoduo", "WeChat"],
  "South Korea": ["Coupang", "Facebook Marketplace"],
  "Malaysia": ["Shopee", "Lazada", "Facebook Marketplace"],
  "Thailand": ["Shopee", "Lazada", "Facebook Marketplace"],
  "Vietnam": ["Shopee", "Lazada", "Facebook Marketplace"],
  "Philippines": ["Shopee", "Lazada", "Facebook Marketplace"],
  "Indonesia": ["Shopee", "Lazada", "Facebook Marketplace"],
  "Taiwan": ["Shopee", "Facebook Marketplace"],
  "Hong Kong": ["Amazon", "Facebook Marketplace"],
  "New Zealand": ["Amazon", "eBay", "Facebook Marketplace"],
};

// Helper function to get suggested marketplaces for a country
export function getSuggestedMarketplaces(country: string): string[] {
  return DEFAULT_MARKETPLACE_AVAILABILITY[country] || [];
}

// Helper function to check if a marketplace is typically available in a country
export function isMarketplaceAvailableInCountry(marketplace: string, country: string): boolean {
  const available = DEFAULT_MARKETPLACE_AVAILABILITY[country] || [];
  return available.includes(marketplace);
}
