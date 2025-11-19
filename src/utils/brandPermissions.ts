/**
 * Brand Permissions System
 * Controls what data and features brands can access in the system
 */

export interface BrandPermissions {
  brandId: string;
  brandName: string;
  
  // Product Data Access
  viewProducts: boolean;
  editProducts: boolean;
  viewQualityScore: boolean;
  viewCOGS: boolean;
  viewPricing: boolean;
  viewInventoryLevels: boolean;
  viewReorderPoints: boolean;
  viewSupplierInfo: boolean;
  
  // Financial Data
  viewSales: boolean;
  viewRevenue: boolean;
  viewProfit: boolean;
  viewMargins: boolean;
  viewMarketplaceFees: boolean;
  viewShippingCosts: boolean;
  
  // Marketplace Access
  viewMarketplaces: boolean;
  viewMarketplacePerformance: boolean;
  viewListingDetails: boolean;
  manageListings: boolean;
  viewAdvertising: boolean;
  manageAdvertising: boolean;
  
  // Analytics & Reports
  viewAnalytics: boolean;
  viewReports: boolean;
  exportReports: boolean;
  viewCompetitorData: boolean;
  viewForecastingData: boolean;
  viewDemandForecasting: boolean;
  
  // Purchase Orders
  viewPurchaseOrders: boolean;
  approvePurchaseOrders: boolean;
  viewPOHistory: boolean;
  viewSupplierPricing: boolean;
  
  // Warehouse & Logistics
  viewWarehouseInventory: boolean;
  manageWarehouseInventory: boolean;
  viewShipments: boolean;
  createShipments: boolean;
  viewStockTransfers: boolean;
  
  // Advanced Features
  viewKPIDashboard: boolean;
  viewBrandOnboarding: boolean;
  manageCompliance: boolean;
  viewDocuments: boolean;
  uploadDocuments: boolean;
  viewContracts: boolean;
  
  // System Access
  viewAllRegions: boolean;
  viewMultipleMarketplaces: boolean;
  accessMobileApp: boolean;
  apiAccess: boolean;
  
  // Data Export
  exportInventoryData: boolean;
  exportSalesData: boolean;
  exportFinancialData: boolean;
  bulkDownload: boolean;
  
  // Automation
  viewAutomatedPO: boolean;
  configureAutomatedPO: boolean;
  viewAIRecommendations: boolean;
  
  // Reporting Access per Category
  viewProductReports: boolean;
  viewFinancialReports: boolean;
  viewMarketplaceReports: boolean;
  viewAnalyticsReports: boolean;
  viewPurchaseOrderReports: boolean;
  viewWarehouseReports: boolean;
  viewAdvancedReports: boolean;
  viewSystemReports: boolean;
  viewDataExportReports: boolean;
  viewAutomationReports: boolean;
  
  // Last updated
  updatedAt?: string;
  updatedBy?: string;
}

// Default permission templates
export const PERMISSION_TEMPLATES = {
  // Full access - for Epic admin view of brand
  FULL_ACCESS: {
    viewProducts: true,
    editProducts: true,
    viewQualityScore: true,
    viewCOGS: true,
    viewPricing: true,
    viewInventoryLevels: true,
    viewReorderPoints: true,
    viewSupplierInfo: true,
    viewSales: true,
    viewRevenue: true,
    viewProfit: true,
    viewMargins: true,
    viewMarketplaceFees: true,
    viewShippingCosts: true,
    viewMarketplaces: true,
    viewMarketplacePerformance: true,
    viewListingDetails: true,
    manageListings: true,
    viewAdvertising: true,
    manageAdvertising: true,
    viewAnalytics: true,
    viewReports: true,
    exportReports: true,
    viewCompetitorData: true,
    viewForecastingData: true,
    viewDemandForecasting: true,
    viewPurchaseOrders: true,
    approvePurchaseOrders: true,
    viewPOHistory: true,
    viewSupplierPricing: true,
    viewWarehouseInventory: true,
    manageWarehouseInventory: true,
    viewShipments: true,
    createShipments: true,
    viewStockTransfers: true,
    viewKPIDashboard: true,
    viewBrandOnboarding: true,
    manageCompliance: true,
    viewDocuments: true,
    uploadDocuments: true,
    viewContracts: true,
    viewAllRegions: true,
    viewMultipleMarketplaces: true,
    accessMobileApp: true,
    apiAccess: true,
    exportInventoryData: true,
    exportSalesData: true,
    exportFinancialData: true,
    bulkDownload: true,
    viewAutomatedPO: true,
    configureAutomatedPO: true,
    viewAIRecommendations: true,
    viewProductReports: true,
    viewFinancialReports: true,
    viewMarketplaceReports: true,
    viewAnalyticsReports: true,
    viewPurchaseOrderReports: true,
    viewWarehouseReports: true,
    viewAdvancedReports: true,
    viewSystemReports: true,
    viewDataExportReports: true,
    viewAutomationReports: true
  },
  
  // Standard Brand Partner - Can see their data but limited financial details
  STANDARD_PARTNER: {
    viewProducts: true,
    editProducts: true,
    viewQualityScore: true,
    viewCOGS: false, // Hide cost from brand
    viewPricing: true,
    viewInventoryLevels: true,
    viewReorderPoints: true,
    viewSupplierInfo: false,
    viewSales: true,
    viewRevenue: true,
    viewProfit: false, // Hide profit from brand
    viewMargins: false, // Hide margins from brand
    viewMarketplaceFees: false,
    viewShippingCosts: false,
    viewMarketplaces: true,
    viewMarketplacePerformance: true,
    viewListingDetails: true,
    manageListings: true,
    viewAdvertising: true,
    manageAdvertising: true,
    viewAnalytics: true,
    viewReports: true,
    exportReports: true,
    viewCompetitorData: false,
    viewForecastingData: true,
    viewDemandForecasting: true,
    viewPurchaseOrders: true,
    approvePurchaseOrders: false, // Epic approves
    viewPOHistory: true,
    viewSupplierPricing: false,
    viewWarehouseInventory: true,
    manageWarehouseInventory: false,
    viewShipments: true,
    createShipments: false,
    viewStockTransfers: true,
    viewKPIDashboard: true,
    viewBrandOnboarding: false,
    manageCompliance: true,
    viewDocuments: true,
    uploadDocuments: true,
    viewContracts: true,
    viewAllRegions: true,
    viewMultipleMarketplaces: true,
    accessMobileApp: true,
    apiAccess: false,
    exportInventoryData: true,
    exportSalesData: true,
    exportFinancialData: false,
    bulkDownload: false,
    viewAutomatedPO: true,
    configureAutomatedPO: true,
    viewAIRecommendations: true,
    viewProductReports: true,
    viewFinancialReports: false, // Limited financial reporting
    viewMarketplaceReports: true,
    viewAnalyticsReports: true,
    viewPurchaseOrderReports: true,
    viewWarehouseReports: true,
    viewAdvancedReports: false,
    viewSystemReports: false,
    viewDataExportReports: false,
    viewAutomationReports: true
  },
  
  // Limited Partner - Restricted access
  LIMITED_PARTNER: {
    viewProducts: true,
    editProducts: false,
    viewQualityScore: false,
    viewCOGS: false,
    viewPricing: true,
    viewInventoryLevels: true,
    viewReorderPoints: false,
    viewSupplierInfo: false,
    viewSales: true,
    viewRevenue: false,
    viewProfit: false,
    viewMargins: false,
    viewMarketplaceFees: false,
    viewShippingCosts: false,
    viewMarketplaces: true,
    viewMarketplacePerformance: true,
    viewListingDetails: true,
    manageListings: false,
    viewAdvertising: true,
    manageAdvertising: false,
    viewAnalytics: true,
    viewReports: false,
    exportReports: false,
    viewCompetitorData: false,
    viewForecastingData: false,
    viewDemandForecasting: false,
    viewPurchaseOrders: true,
    approvePurchaseOrders: false,
    viewPOHistory: true,
    viewSupplierPricing: false,
    viewWarehouseInventory: true,
    manageWarehouseInventory: false,
    viewShipments: true,
    createShipments: false,
    viewStockTransfers: false,
    viewKPIDashboard: true,
    viewBrandOnboarding: false,
    manageCompliance: false,
    viewDocuments: true,
    uploadDocuments: false,
    viewContracts: true,
    viewAllRegions: false,
    viewMultipleMarketplaces: false,
    accessMobileApp: false,
    apiAccess: false,
    exportInventoryData: false,
    exportSalesData: false,
    exportFinancialData: false,
    bulkDownload: false,
    viewAutomatedPO: false,
    configureAutomatedPO: false,
    viewAIRecommendations: false,
    viewProductReports: false,
    viewFinancialReports: false,
    viewMarketplaceReports: false,
    viewAnalyticsReports: false,
    viewPurchaseOrderReports: false,
    viewWarehouseReports: false,
    viewAdvancedReports: false,
    viewSystemReports: false,
    viewDataExportReports: false,
    viewAutomationReports: false
  },
  
  // Read Only - View only access
  READ_ONLY: {
    viewProducts: true,
    editProducts: false,
    viewQualityScore: true,
    viewCOGS: false,
    viewPricing: true,
    viewInventoryLevels: true,
    viewReorderPoints: false,
    viewSupplierInfo: false,
    viewSales: true,
    viewRevenue: true,
    viewProfit: false,
    viewMargins: false,
    viewMarketplaceFees: false,
    viewShippingCosts: false,
    viewMarketplaces: true,
    viewMarketplacePerformance: true,
    viewListingDetails: true,
    manageListings: false,
    viewAdvertising: true,
    manageAdvertising: false,
    viewAnalytics: true,
    viewReports: true,
    exportReports: false,
    viewCompetitorData: false,
    viewForecastingData: true,
    viewDemandForecasting: false,
    viewPurchaseOrders: true,
    approvePurchaseOrders: false,
    viewPOHistory: true,
    viewSupplierPricing: false,
    viewWarehouseInventory: true,
    manageWarehouseInventory: false,
    viewShipments: true,
    createShipments: false,
    viewStockTransfers: true,
    viewKPIDashboard: true,
    viewBrandOnboarding: false,
    manageCompliance: false,
    viewDocuments: true,
    uploadDocuments: false,
    viewContracts: true,
    viewAllRegions: true,
    viewMultipleMarketplaces: true,
    accessMobileApp: false,
    apiAccess: false,
    exportInventoryData: false,
    exportSalesData: false,
    exportFinancialData: false,
    bulkDownload: false,
    viewAutomatedPO: false,
    configureAutomatedPO: false,
    viewAIRecommendations: false,
    viewProductReports: true,
    viewFinancialReports: false,
    viewMarketplaceReports: true,
    viewAnalyticsReports: true,
    viewPurchaseOrderReports: true,
    viewWarehouseReports: true,
    viewAdvancedReports: false,
    viewSystemReports: false,
    viewDataExportReports: false,
    viewAutomationReports: false
  }
};

// Permission categories for UI organization
export const PERMISSION_CATEGORIES = {
  productData: {
    label: 'Product Data',
    description: 'Control access to product information',
    permissions: [
      'viewProducts',
      'editProducts',
      'viewQualityScore',
      'viewCOGS',
      'viewPricing',
      'viewInventoryLevels',
      'viewReorderPoints',
      'viewSupplierInfo'
    ]
  },
  financial: {
    label: 'Financial Data',
    description: 'Control access to financial metrics',
    permissions: [
      'viewSales',
      'viewRevenue',
      'viewProfit',
      'viewMargins',
      'viewMarketplaceFees',
      'viewShippingCosts'
    ]
  },
  marketplace: {
    label: 'Marketplace Management',
    description: 'Control marketplace and listing access',
    permissions: [
      'viewMarketplaces',
      'viewMarketplacePerformance',
      'viewListingDetails',
      'manageListings',
      'viewAdvertising',
      'manageAdvertising'
    ]
  },
  analytics: {
    label: 'Analytics & Reports',
    description: 'Control reporting and analytics access',
    permissions: [
      'viewAnalytics',
      'viewReports',
      'exportReports',
      'viewCompetitorData',
      'viewForecastingData',
      'viewDemandForecasting'
    ]
  },
  purchaseOrders: {
    label: 'Purchase Orders',
    description: 'Control P.O. system access',
    permissions: [
      'viewPurchaseOrders',
      'approvePurchaseOrders',
      'viewPOHistory',
      'viewSupplierPricing'
    ]
  },
  warehouse: {
    label: 'Warehouse & Logistics',
    description: 'Control warehouse management access',
    permissions: [
      'viewWarehouseInventory',
      'manageWarehouseInventory',
      'viewShipments',
      'createShipments',
      'viewStockTransfers'
    ]
  },
  advanced: {
    label: 'Advanced Features',
    description: 'Control access to advanced system features',
    permissions: [
      'viewKPIDashboard',
      'viewBrandOnboarding',
      'manageCompliance',
      'viewDocuments',
      'uploadDocuments',
      'viewContracts'
    ]
  },
  system: {
    label: 'System Access',
    description: 'Control system-level access',
    permissions: [
      'viewAllRegions',
      'viewMultipleMarketplaces',
      'accessMobileApp',
      'apiAccess'
    ]
  },
  dataExport: {
    label: 'Data Export',
    description: 'Control data export capabilities',
    permissions: [
      'exportInventoryData',
      'exportSalesData',
      'exportFinancialData',
      'bulkDownload'
    ]
  },
  automation: {
    label: 'Automation & AI',
    description: 'Control automated features access',
    permissions: [
      'viewAutomatedPO',
      'configureAutomatedPO',
      'viewAIRecommendations'
    ]
  }
};

// Permission labels for display
export const PERMISSION_LABELS: Record<string, string> = {
  viewProducts: 'View Products',
  editProducts: 'Edit Products',
  viewQualityScore: 'View Quality Score',
  viewCOGS: 'View Cost of Goods Sold (COGS)',
  viewPricing: 'View Pricing',
  viewInventoryLevels: 'View Inventory Levels',
  viewReorderPoints: 'View Reorder Points',
  viewSupplierInfo: 'View Supplier Information',
  viewSales: 'View Sales Data',
  viewRevenue: 'View Revenue',
  viewProfit: 'View Profit Data',
  viewMargins: 'View Profit Margins',
  viewMarketplaceFees: 'View Marketplace Fees',
  viewShippingCosts: 'View Shipping Costs',
  viewMarketplaces: 'View Marketplaces',
  viewMarketplacePerformance: 'View Marketplace Performance',
  viewListingDetails: 'View Listing Details',
  manageListings: 'Manage Listings',
  viewAdvertising: 'View Advertising Data',
  manageAdvertising: 'Manage Advertising Campaigns',
  viewAnalytics: 'View Analytics Dashboard',
  viewReports: 'View Reports',
  exportReports: 'Export Reports',
  viewCompetitorData: 'View Competitor Data',
  viewForecastingData: 'View Forecasting Data',
  viewDemandForecasting: 'View AI Demand Forecasting',
  viewPurchaseOrders: 'View Purchase Orders',
  approvePurchaseOrders: 'Approve Purchase Orders',
  viewPOHistory: 'View P.O. History',
  viewSupplierPricing: 'View Supplier Pricing',
  viewWarehouseInventory: 'View Warehouse Inventory',
  manageWarehouseInventory: 'Manage Warehouse Inventory',
  viewShipments: 'View Shipments',
  createShipments: 'Create Shipments',
  viewStockTransfers: 'View Stock Transfers',
  viewKPIDashboard: 'View KPI Dashboard',
  viewBrandOnboarding: 'View Brand Onboarding',
  manageCompliance: 'Manage Compliance Documents',
  viewDocuments: 'View Documents',
  uploadDocuments: 'Upload Documents',
  viewContracts: 'View Contracts',
  viewAllRegions: 'Access All Regions',
  viewMultipleMarketplaces: 'Access Multiple Marketplaces',
  accessMobileApp: 'Access Mobile App',
  apiAccess: 'API Access',
  exportInventoryData: 'Export Inventory Data',
  exportSalesData: 'Export Sales Data',
  exportFinancialData: 'Export Financial Data',
  bulkDownload: 'Bulk Download',
  viewAutomatedPO: 'View Automated P.O.',
  configureAutomatedPO: 'Configure Automated P.O.',
  viewAIRecommendations: 'View AI Recommendations',
  viewProductReports: 'View Product Reports',
  viewFinancialReports: 'View Financial Reports',
  viewMarketplaceReports: 'View Marketplace Reports',
  viewAnalyticsReports: 'View Analytics Reports',
  viewPurchaseOrderReports: 'View P.O. Reports',
  viewWarehouseReports: 'View Warehouse Reports',
  viewAdvancedReports: 'View Advanced Reports',
  viewSystemReports: 'View System Reports',
  viewDataExportReports: 'View Export Reports',
  viewAutomationReports: 'View Automation Reports'
};

// Helper function to check permission
export function hasPermission(
  permissions: BrandPermissions | null | undefined,
  permissionKey: keyof Omit<BrandPermissions, 'brandId' | 'brandName' | 'updatedAt' | 'updatedBy'>
): boolean {
  if (!permissions) return false;
  return permissions[permissionKey] === true;
}

// Helper function to get permissions for a brand
export function getBrandPermissions(brandId: string): BrandPermissions | null {
  // This would normally fetch from backend/storage
  // For now, return default permissions based on brand
  const stored = localStorage.getItem(`brand-permissions-${brandId}`);
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
}

// Helper function to save permissions
export function saveBrandPermissions(permissions: BrandPermissions): void {
  localStorage.setItem(
    `brand-permissions-${permissions.brandId}`,
    JSON.stringify({
      ...permissions,
      updatedAt: new Date().toISOString()
    })
  );
}

// Helper to create permissions from template
export function createPermissionsFromTemplate(
  brandId: string,
  brandName: string,
  template: keyof typeof PERMISSION_TEMPLATES
): BrandPermissions {
  return {
    brandId,
    brandName,
    ...PERMISSION_TEMPLATES[template],
    updatedAt: new Date().toISOString()
  };
}
