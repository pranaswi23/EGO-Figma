/**
 * Permission Levels System - Amazon-style permission levels
 * Converts from boolean to None/View/Edit/Admin levels
 */

export type PermissionLevel = 'none' | 'view' | 'edit' | 'admin';

export interface PermissionItem {
  key: string;
  label: string;
  description?: string;
  hasWarning?: boolean;
  warningTooltip?: string;
  hasInfo?: boolean;
  infoTooltip?: string;
  availableLevels?: PermissionLevel[]; // Which levels are available for this permission
}

export interface PermissionCategory {
  key: string;
  label: string;
  description?: string;
  permissions: PermissionItem[];
}

// Map old boolean permissions to new permission levels
export function booleanToLevel(hasPermission: boolean): PermissionLevel {
  return hasPermission ? 'edit' : 'none';
}

export function levelToBoolean(level: PermissionLevel): boolean {
  return level !== 'none';
}

// Define all permission categories with Amazon-style organization
export const AMAZON_STYLE_CATEGORIES: PermissionCategory[] = [
  {
    key: 'productInformation',
    label: 'Product Information',
    permissions: [
      {
        key: 'viewProducts',
        label: 'View Products',
        description: 'View product catalog and product details',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'editProducts',
        label: 'Edit Products',
        description: 'Create and modify product information',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewQualityScore',
        label: 'Product Quality Score',
        description: 'View data quality scores and recommendations',
        hasInfo: true,
        infoTooltip: 'Quality score helps identify incomplete or low-quality product data',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewPricing',
        label: 'View Pricing',
        description: 'View product pricing across all channels',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewInventoryLevels',
        label: 'Inventory Levels',
        description: 'View current inventory quantities and availability',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewReorderPoints',
        label: 'Reorder Points',
        description: 'View and manage inventory reorder thresholds',
        hasInfo: true,
        infoTooltip: 'Reorder points trigger automatic purchase order recommendations',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'sensitiveData',
    label: 'Sensitive Data Access',
    permissions: [
      {
        key: 'viewCOGS',
        label: 'Cost of Goods Sold (COGS)',
        description: 'View product cost and landed cost information',
        hasWarning: true,
        warningTooltip: 'Contains sensitive cost data - restrict to finance team',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewSupplierInfo',
        label: 'Supplier Information',
        description: 'View supplier contacts, pricing, and terms',
        hasWarning: true,
        warningTooltip: 'Contains confidential supplier data',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewProfit',
        label: 'Profit Data',
        description: 'View profit margins and profitability analysis',
        hasWarning: true,
        warningTooltip: 'Contains sensitive financial data',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewMargins',
        label: 'Profit Margins',
        description: 'View detailed margin calculations and analysis',
        hasWarning: true,
        warningTooltip: 'Contains sensitive financial data',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'financialData',
    label: 'Financial Data',
    permissions: [
      {
        key: 'viewSales',
        label: 'Sales Data',
        description: 'View sales transactions and order history',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewRevenue',
        label: 'Revenue',
        description: 'View revenue reports and analytics',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewMarketplaceFees',
        label: 'Marketplace Fees',
        description: 'View Amazon, Walmart, eBay fees and commissions',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewShippingCosts',
        label: 'Shipping Costs',
        description: 'View fulfillment and shipping expenses',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'marketplaceManagement',
    label: 'Marketplace Management',
    permissions: [
      {
        key: 'viewMarketplaces',
        label: 'View Marketplaces',
        description: 'View connected marketplace accounts (Amazon, Walmart, eBay)',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewMarketplacePerformance',
        label: 'Marketplace Performance',
        description: 'View sales performance by marketplace',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewListingDetails',
        label: 'Listing Details',
        description: 'View product listings and marketplace-specific data',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'manageListings',
        label: 'Manage Listings',
        description: 'Create, edit, and publish marketplace listings',
        hasInfo: true,
        infoTooltip: 'Allows direct changes to live marketplace listings',
        availableLevels: ['none', 'view', 'edit', 'admin']
      }
    ]
  },
  {
    key: 'advertising',
    label: 'Advertising',
    permissions: [
      {
        key: 'viewAdvertising',
        label: 'View Advertising Data',
        description: 'View advertising campaigns, metrics, and performance',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'manageAdvertising',
        label: 'Manage Advertising Campaigns',
        description: 'Create, edit, and manage advertising campaigns',
        hasWarning: true,
        warningTooltip: 'Can incur advertising costs - monitor budget carefully',
        availableLevels: ['none', 'view', 'edit', 'admin']
      }
    ]
  },
  {
    key: 'analyticsReports',
    label: 'Analytics & Reports',
    permissions: [
      {
        key: 'viewAnalytics',
        label: 'Analytics Dashboard',
        description: 'View analytics dashboards and insights',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewReports',
        label: 'View Reports',
        description: 'Access standard and custom reports',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'exportReports',
        label: 'Export Reports',
        description: 'Download and export report data',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewCompetitorData',
        label: 'Competitor Data',
        description: 'View competitive analysis and market intelligence',
        hasInfo: true,
        infoTooltip: 'Provides insights into competitor pricing and strategies',
        availableLevels: ['none', 'view']
      },
      {
        key: 'viewForecastingData',
        label: 'Forecasting Data',
        description: 'View sales and inventory forecasts',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewDemandForecasting',
        label: 'AI Demand Forecasting',
        description: 'Access AI-powered demand predictions',
        hasInfo: true,
        infoTooltip: 'Machine learning predictions for inventory planning',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'purchaseOrders',
    label: 'Purchase Orders',
    permissions: [
      {
        key: 'viewPurchaseOrders',
        label: 'View Purchase Orders',
        description: 'View purchase order history and status',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'createPurchaseOrders',
        label: 'Create Purchase Orders',
        description: 'Create new purchase orders',
        hasWarning: true,
        warningTooltip: 'Can commit company funds - requires approval workflow',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'approvePurchaseOrders',
        label: 'Approve Purchase Orders',
        description: 'Approve and finalize purchase orders for submission',
        hasWarning: true,
        warningTooltip: 'Financial approval authority required',
        availableLevels: ['none', 'edit', 'admin']
      },
      {
        key: 'viewPOHistory',
        label: 'P.O. History',
        description: 'View historical purchase order data',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewSupplierPricing',
        label: 'Supplier Pricing',
        description: 'View negotiated supplier prices and terms',
        hasWarning: true,
        warningTooltip: 'Contains confidential pricing agreements',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'warehouseLogistics',
    label: 'Warehouse & Logistics',
    permissions: [
      {
        key: 'viewWarehouseInventory',
        label: 'Warehouse Inventory',
        description: 'View warehouse stock levels and locations',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'manageWarehouseInventory',
        label: 'Manage Warehouse Inventory',
        description: 'Adjust inventory levels and manage stock',
        hasInfo: true,
        infoTooltip: 'Includes receiving, putaway, and inventory adjustments',
        availableLevels: ['none', 'edit', 'admin']
      },
      {
        key: 'viewShipments',
        label: 'View Shipments',
        description: 'View inbound and outbound shipment tracking',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'createShipments',
        label: 'Create Shipments',
        description: 'Create and manage shipments to Amazon FBA and other channels',
        availableLevels: ['none', 'edit', 'admin']
      },
      {
        key: 'viewStockTransfers',
        label: 'Stock Transfers',
        description: 'View and manage inter-warehouse transfers',
        availableLevels: ['none', 'view', 'edit', 'admin']
      }
    ]
  },
  {
    key: 'advancedFeatures',
    label: 'Advanced Features',
    permissions: [
      {
        key: 'viewKPIDashboard',
        label: 'KPI Dashboard',
        description: 'View key performance indicator dashboards',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'viewBrandOnboarding',
        label: 'Brand Onboarding',
        description: 'Access brand onboarding workflows',
        hasInfo: true,
        infoTooltip: 'For Epic Global admin use only',
        availableLevels: ['none', 'admin']
      },
      {
        key: 'manageCompliance',
        label: 'Compliance Management',
        description: 'Manage compliance documents and certifications',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewDocuments',
        label: 'View Documents',
        description: 'Access document library and files',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'uploadDocuments',
        label: 'Upload Documents',
        description: 'Upload and manage documents',
        availableLevels: ['none', 'edit', 'admin']
      },
      {
        key: 'viewContracts',
        label: 'View Contracts',
        description: 'View legal contracts and agreements',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  },
  {
    key: 'systemAccess',
    label: 'System Access',
    permissions: [
      {
        key: 'viewAllRegions',
        label: 'All Regions Access',
        description: 'Access data from all geographic regions',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'viewMultipleMarketplaces',
        label: 'Multiple Marketplaces',
        description: 'Access multiple marketplace accounts',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'accessMobileApp',
        label: 'Mobile App Access',
        description: 'Access Epic Global mobile application',
        availableLevels: ['none', 'edit']
      },
      {
        key: 'apiAccess',
        label: 'API Access',
        description: 'Programmatic API access for integrations',
        hasWarning: true,
        warningTooltip: 'Requires API key management and security protocols',
        availableLevels: ['none', 'admin']
      }
    ]
  },
  {
    key: 'dataExport',
    label: 'Data Export',
    permissions: [
      {
        key: 'exportInventoryData',
        label: 'Export Inventory Data',
        description: 'Download inventory reports and data files',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'exportSalesData',
        label: 'Export Sales Data',
        description: 'Download sales and order data',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'exportFinancialData',
        label: 'Export Financial Data',
        description: 'Download financial reports and data',
        hasWarning: true,
        warningTooltip: 'Contains sensitive financial information',
        availableLevels: ['none', 'view', 'edit']
      },
      {
        key: 'bulkDownload',
        label: 'Bulk Download',
        description: 'Download large data sets and bulk exports',
        availableLevels: ['none', 'edit']
      }
    ]
  },
  {
    key: 'automation',
    label: 'Automation & AI',
    permissions: [
      {
        key: 'viewAutomatedPO',
        label: 'View Automated P.O.',
        description: 'View AI-generated purchase order recommendations',
        hasInfo: true,
        infoTooltip: 'AI analyzes sales velocity and inventory levels',
        availableLevels: ['none', 'view', 'edit', 'admin']
      },
      {
        key: 'configureAutomatedPO',
        label: 'Configure Automated P.O.',
        description: 'Configure automation rules and thresholds',
        hasWarning: true,
        warningTooltip: 'Changes affect automatic purchase order generation',
        availableLevels: ['none', 'edit', 'admin']
      },
      {
        key: 'viewAIRecommendations',
        label: 'AI Recommendations',
        description: 'View AI-powered insights and recommendations',
        availableLevels: ['none', 'view', 'edit']
      }
    ]
  }
];

// Helper to get permission level from old boolean system
export function getPermissionLevel(
  permissionKey: string,
  permissions: Record<string, any>
): PermissionLevel {
  const value = permissions[permissionKey];
  if (typeof value === 'boolean') {
    return value ? 'edit' : 'none';
  }
  if (typeof value === 'string') {
    return value as PermissionLevel;
  }
  return 'none';
}

// Helper to set category-level permissions
export function setCategoryLevel(
  category: PermissionCategory,
  level: PermissionLevel,
  currentPermissions: Record<string, PermissionLevel>
): Record<string, PermissionLevel> {
  const updated = { ...currentPermissions };
  
  category.permissions.forEach(perm => {
    const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];
    if (availableLevels.includes(level)) {
      updated[perm.key] = level;
    } else {
      // Set to highest available level that's not greater than requested
      const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
      const requestedIndex = levelOrder.indexOf(level);
      for (let i = requestedIndex; i >= 0; i--) {
        if (availableLevels.includes(levelOrder[i])) {
          updated[perm.key] = levelOrder[i];
          break;
        }
      }
    }
  });
  
  return updated;
}

// Get category permission summary
export function getCategoryLevelSummary(
  category: PermissionCategory,
  permissions: Record<string, PermissionLevel>
): { level: PermissionLevel | 'mixed', count: { none: number, view: number, edit: number, admin: number } } {
  const count = { none: 0, view: 0, edit: 0, admin: 0 };
  
  category.permissions.forEach(perm => {
    const level = permissions[perm.key] || 'none';
    count[level]++;
  });
  
  // Determine overall level
  const hasNone = count.none > 0;
  const hasView = count.view > 0;
  const hasEdit = count.edit > 0;
  const hasAdmin = count.admin > 0;
  
  const activeCount = (hasView ? 1 : 0) + (hasEdit ? 1 : 0) + (hasAdmin ? 1 : 0);
  
  if (count.admin === category.permissions.length) return { level: 'admin', count };
  if (count.edit === category.permissions.length) return { level: 'edit', count };
  if (count.view === category.permissions.length) return { level: 'view', count };
  if (count.none === category.permissions.length) return { level: 'none', count };
  
  return { level: 'mixed', count };
}
