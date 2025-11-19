/**
 * Column Visibility Preference Manager
 * Stores user preferences for which columns to show in inventory table
 */

export interface ColumnVisibilityConfig {
  // Core columns (always visible or contextual)
  productDetails: boolean;
  skuInformation: boolean;
  
  // Optional columns
  brand: boolean;
  category: boolean;
  asinMarketplaceId: boolean;
  upcEan: boolean;
  regions: boolean;
  marketplaces: boolean;
  performance: boolean;
  currentStock: boolean;
  expectedInventory: boolean;
  reorderPoint: boolean;
  caseQuantity: boolean;
  pricingCosts: boolean;
  qualityScore: boolean;
  productStatus: boolean;
  supplier: boolean;
  weightDimensions: boolean;
  leadTime: boolean;
  minOrderQty: boolean;
  lastUpdated: boolean;
  importSource: boolean;
  
  // Actions (usually always visible)
  actions: boolean;
}

export const DEFAULT_COLUMN_VISIBILITY: ColumnVisibilityConfig = {
  // Core columns
  productDetails: true,
  skuInformation: true,
  
  // Optional columns - defaults based on common use cases
  brand: true,
  category: false,
  asinMarketplaceId: false,
  upcEan: false,
  regions: true, // Will be contextually shown based on selectedRegion
  marketplaces: true,
  performance: true,
  currentStock: true,
  expectedInventory: true,
  reorderPoint: true,
  caseQuantity: true,
  pricingCosts: true,
  qualityScore: true,
  productStatus: false,
  supplier: false,
  weightDimensions: false,
  leadTime: false,
  minOrderQty: false,
  lastUpdated: false,
  importSource: false,
  
  // Actions
  actions: true,
};

export const COLUMN_LABELS: Record<keyof ColumnVisibilityConfig, string> = {
  productDetails: 'Product Details',
  skuInformation: 'SKU Information',
  brand: 'Brand',
  category: 'Category',
  asinMarketplaceId: 'ASIN / Marketplace ID',
  upcEan: 'UPC / EAN',
  regions: 'Regions',
  marketplaces: 'Marketplaces',
  performance: 'Performance',
  currentStock: 'Current Stock',
  expectedInventory: 'Expected Inventory',
  reorderPoint: 'Reorder Point',
  caseQuantity: 'Case Quantity',
  pricingCosts: 'Pricing & Costs',
  qualityScore: 'Quality Score',
  productStatus: 'Product Status',
  supplier: 'Supplier',
  weightDimensions: 'Weight / Dimensions',
  leadTime: 'Lead Time',
  minOrderQty: 'Min Order Qty',
  lastUpdated: 'Last Updated',
  importSource: 'Import Source',
  actions: 'Actions',
};

export const COLUMN_DESCRIPTIONS: Record<keyof ColumnVisibilityConfig, string> = {
  productDetails: 'Product image and name',
  skuInformation: 'SKU codes and hierarchy',
  brand: 'Brand name',
  category: 'Product category',
  asinMarketplaceId: 'Marketplace-specific identifiers',
  upcEan: 'Universal product codes',
  regions: 'Available regions',
  marketplaces: 'Connected marketplaces',
  performance: 'Sales performance metrics',
  currentStock: 'Current inventory levels',
  expectedInventory: 'Current + pending P.O. quantities',
  reorderPoint: 'Minimum stock threshold',
  caseQuantity: 'Units per case from vendor',
  pricingCosts: 'Price, COGS, and margin data',
  qualityScore: 'Data quality score',
  productStatus: 'Live, draft, pending, etc.',
  supplier: 'Primary supplier/vendor',
  weightDimensions: 'Product weight and size',
  leadTime: 'Supplier lead time in days',
  minOrderQty: 'Minimum order quantity',
  lastUpdated: 'Last modification date',
  importSource: 'Where product was imported from',
  actions: 'Quick actions menu',
};

// Column groups for better organization in settings UI
export const COLUMN_GROUPS = {
  'Core Information': ['productDetails', 'skuInformation', 'brand'] as (keyof ColumnVisibilityConfig)[],
  'Product Identifiers': ['asinMarketplaceId', 'upcEan', 'category'] as (keyof ColumnVisibilityConfig)[],
  'Inventory Management': ['currentStock', 'expectedInventory', 'reorderPoint', 'caseQuantity', 'performance'] as (keyof ColumnVisibilityConfig)[],
  'Pricing & Costs': ['pricingCosts'] as (keyof ColumnVisibilityConfig)[],
  'Distribution': ['regions', 'marketplaces'] as (keyof ColumnVisibilityConfig)[],
  'Supplier Information': ['supplier', 'leadTime', 'minOrderQty'] as (keyof ColumnVisibilityConfig)[],
  'Product Details': ['weightDimensions', 'productStatus', 'importSource'] as (keyof ColumnVisibilityConfig)[],
  'Data Quality': ['qualityScore', 'lastUpdated'] as (keyof ColumnVisibilityConfig)[],
};

const STORAGE_KEY = 'epic-global-column-visibility';

class ColumnVisibilityPreferenceManager {
  private config: ColumnVisibilityConfig;

  constructor() {
    this.config = this.loadFromStorage();
  }

  private loadFromStorage(): ColumnVisibilityConfig {
    if (typeof window === 'undefined') {
      return { ...DEFAULT_COLUMN_VISIBILITY };
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to handle new columns
        return { ...DEFAULT_COLUMN_VISIBILITY, ...parsed };
      }
    } catch (error) {
      console.error('Failed to load column visibility preferences:', error);
    }

    return { ...DEFAULT_COLUMN_VISIBILITY };
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
    } catch (error) {
      console.error('Failed to save column visibility preferences:', error);
    }
  }

  /**
   * Get current column visibility configuration
   */
  get(): ColumnVisibilityConfig {
    return { ...this.config };
  }

  /**
   * Update visibility for a specific column
   */
  setColumnVisibility(column: keyof ColumnVisibilityConfig, visible: boolean): void {
    this.config[column] = visible;
    this.saveToStorage();
  }

  /**
   * Update multiple columns at once
   */
  setMultipleColumns(updates: Partial<ColumnVisibilityConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveToStorage();
  }

  /**
   * Check if a specific column is visible
   */
  isVisible(column: keyof ColumnVisibilityConfig): boolean {
    return this.config[column];
  }

  /**
   * Reset to default visibility settings
   */
  reset(): void {
    this.config = { ...DEFAULT_COLUMN_VISIBILITY };
    this.saveToStorage();
  }

  /**
   * Get count of visible columns
   */
  getVisibleCount(): number {
    return Object.values(this.config).filter(Boolean).length;
  }

  /**
   * Apply a preset configuration
   */
  applyPreset(preset: 'minimal' | 'standard' | 'detailed' | 'all'): void {
    switch (preset) {
      case 'minimal':
        this.config = {
          ...DEFAULT_COLUMN_VISIBILITY,
          productDetails: true,
          skuInformation: true,
          brand: true,
          currentStock: true,
          reorderPoint: true,
          marketplaces: true,
          actions: true,
          // Everything else false
          category: false,
          asinMarketplaceId: false,
          upcEan: false,
          regions: false,
          performance: false,
          expectedInventory: false,
          caseQuantity: false,
          pricingCosts: false,
          qualityScore: false,
          productStatus: false,
          supplier: false,
          weightDimensions: false,
          leadTime: false,
          minOrderQty: false,
          lastUpdated: false,
          importSource: false,
        };
        break;
      
      case 'standard':
        this.config = { ...DEFAULT_COLUMN_VISIBILITY };
        break;
      
      case 'detailed':
        this.config = {
          ...DEFAULT_COLUMN_VISIBILITY,
          brand: true,
          category: true,
          asinMarketplaceId: true,
          productStatus: true,
          supplier: true,
          leadTime: true,
          lastUpdated: true,
        };
        break;
      
      case 'all':
        this.config = Object.keys(DEFAULT_COLUMN_VISIBILITY).reduce((acc, key) => {
          acc[key as keyof ColumnVisibilityConfig] = true;
          return acc;
        }, {} as ColumnVisibilityConfig);
        break;
    }
    this.saveToStorage();
  }
}

// Export singleton instance
export const columnVisibilityPreference = new ColumnVisibilityPreferenceManager();
