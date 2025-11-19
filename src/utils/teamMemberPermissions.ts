/**
 * Team Member Permission System
 * 
 * Inherits from brand-level permissions and provides role-based templates
 * for individual team members within a brand.
 */

import { BrandPermissions } from './brandPermissions';

export interface TeamMemberPermissions extends BrandPermissions {
  // All permissions inherited from BrandPermissions
  // Plus team-member specific metadata
  teamMemberId: string;
  teamMemberName: string;
  teamMemberEmail: string;
  role: TeamMemberRole;
}

export type TeamMemberRole = 
  | 'BRAND_ADMIN'
  | 'BRAND_MANAGER'
  | 'BRAND_EDITOR'
  | 'BRAND_VIEWER'
  | 'CUSTOM';

export interface TeamMemberRoleTemplate {
  role: TeamMemberRole;
  label: string;
  description: string;
  permissions: Partial<BrandPermissions>;
}

/**
 * Team Member Role Templates
 * These define what permissions each role WANTS, but they're limited by brand permissions
 */
export const TEAM_MEMBER_ROLE_TEMPLATES: Record<TeamMemberRole, TeamMemberRoleTemplate> = {
  BRAND_ADMIN: {
    role: 'BRAND_ADMIN',
    label: 'Brand Admin',
    description: 'Full access to all features the brand has access to',
    permissions: {
      // Product Data
      viewProducts: true,
      editProducts: true,
      viewQualityScore: true,
      viewCOGS: true,
      viewPricing: true,
      viewInventoryLevels: true,
      viewReorderPoints: true,
      viewSupplierInfo: true,
      
      // Financial Data
      viewSales: true,
      viewRevenue: true,
      viewProfit: true,
      viewMargins: true,
      viewMarketplaceFees: true,
      viewShippingCosts: true,
      
      // Marketplace Management
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      viewAdvertising: true,
      manageAdvertising: true,
      
      // Analytics & Reports
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewCompetitorData: true,
      viewForecastingData: true,
      viewDemandForecasting: true,
      
      // Purchase Orders
      viewPurchaseOrders: true,
      createPurchaseOrders: true,
      approvePurchaseOrders: true,
      viewPOHistory: true,
      viewSupplierPricing: true,
      
      // Warehouse & Logistics
      viewWarehouseInventory: true,
      manageWarehouseInventory: true,
      viewShipments: true,
      createShipments: true,
      viewStockTransfers: true,
      
      // Advanced Features
      viewKPIDashboard: true,
      viewBrandOnboarding: true,
      manageCompliance: true,
      viewDocuments: true,
      uploadDocuments: true,
      viewContracts: true,
      
      // System Access
      viewAllRegions: true,
      viewMultipleMarketplaces: true,
      accessMobileApp: true,
      apiAccess: true,
      
      // Data Export
      exportInventoryData: true,
      exportSalesData: true,
      exportFinancialData: true,
      bulkDownload: true,
      
      // Automation & AI
      viewAutomatedPO: true,
      configureAutomatedPO: true,
      viewAIRecommendations: true,
    }
  },
  
  BRAND_MANAGER: {
    role: 'BRAND_MANAGER',
    label: 'Brand Manager',
    description: 'Can manage products, inventory, and basic operations',
    permissions: {
      // Product Data
      viewProducts: true,
      editProducts: true,
      viewQualityScore: true,
      viewCOGS: false,
      viewPricing: true,
      viewInventoryLevels: true,
      viewReorderPoints: true,
      viewSupplierInfo: false,
      
      // Financial Data
      viewSales: true,
      viewRevenue: true,
      viewProfit: false,
      viewMargins: false,
      viewMarketplaceFees: true,
      viewShippingCosts: true,
      
      // Marketplace Management
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      viewAdvertising: true,
      manageAdvertising: true,
      
      // Analytics & Reports
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewCompetitorData: false,
      viewForecastingData: true,
      viewDemandForecasting: true,
      
      // Purchase Orders
      viewPurchaseOrders: true,
      createPurchaseOrders: true,
      approvePurchaseOrders: false,
      viewPOHistory: true,
      viewSupplierPricing: false,
      
      // Warehouse & Logistics
      viewWarehouseInventory: true,
      manageWarehouseInventory: true,
      viewShipments: true,
      createShipments: true,
      viewStockTransfers: true,
      
      // Advanced Features
      viewKPIDashboard: true,
      viewBrandOnboarding: false,
      manageCompliance: false,
      viewDocuments: true,
      uploadDocuments: true,
      viewContracts: false,
      
      // System Access
      viewAllRegions: true,
      viewMultipleMarketplaces: true,
      accessMobileApp: true,
      apiAccess: false,
      
      // Data Export
      exportInventoryData: true,
      exportSalesData: true,
      exportFinancialData: false,
      bulkDownload: true,
      
      // Automation & AI
      viewAutomatedPO: true,
      configureAutomatedPO: false,
      viewAIRecommendations: true,
    }
  },
  
  BRAND_EDITOR: {
    role: 'BRAND_EDITOR',
    label: 'Brand Editor',
    description: 'Can edit products and manage listings, limited financial access',
    permissions: {
      // Product Data
      viewProducts: true,
      editProducts: true,
      viewQualityScore: true,
      viewCOGS: false,
      viewPricing: true,
      viewInventoryLevels: true,
      viewReorderPoints: false,
      viewSupplierInfo: false,
      
      // Financial Data
      viewSales: true,
      viewRevenue: false,
      viewProfit: false,
      viewMargins: false,
      viewMarketplaceFees: false,
      viewShippingCosts: false,
      
      // Marketplace Management
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      viewAdvertising: true,
      manageAdvertising: false,
      
      // Analytics & Reports
      viewAnalytics: true,
      viewReports: true,
      exportReports: false,
      viewCompetitorData: false,
      viewForecastingData: false,
      viewDemandForecasting: false,
      
      // Purchase Orders
      viewPurchaseOrders: true,
      createPurchaseOrders: false,
      approvePurchaseOrders: false,
      viewPOHistory: false,
      viewSupplierPricing: false,
      
      // Warehouse & Logistics
      viewWarehouseInventory: true,
      manageWarehouseInventory: false,
      viewShipments: true,
      createShipments: false,
      viewStockTransfers: false,
      
      // Advanced Features
      viewKPIDashboard: false,
      viewBrandOnboarding: false,
      manageCompliance: false,
      viewDocuments: true,
      uploadDocuments: true,
      viewContracts: false,
      
      // System Access
      viewAllRegions: false,
      viewMultipleMarketplaces: true,
      accessMobileApp: true,
      apiAccess: false,
      
      // Data Export
      exportInventoryData: false,
      exportSalesData: false,
      exportFinancialData: false,
      bulkDownload: false,
      
      // Automation & AI
      viewAutomatedPO: false,
      configureAutomatedPO: false,
      viewAIRecommendations: true,
    }
  },
  
  BRAND_VIEWER: {
    role: 'BRAND_VIEWER',
    label: 'Brand Viewer',
    description: 'View-only access to products and basic analytics',
    permissions: {
      // Product Data
      viewProducts: true,
      editProducts: false,
      viewQualityScore: true,
      viewCOGS: false,
      viewPricing: true,
      viewInventoryLevels: true,
      viewReorderPoints: false,
      viewSupplierInfo: false,
      
      // Financial Data
      viewSales: true,
      viewRevenue: false,
      viewProfit: false,
      viewMargins: false,
      viewMarketplaceFees: false,
      viewShippingCosts: false,
      
      // Marketplace Management
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: false,
      viewAdvertising: true,
      manageAdvertising: false,
      
      // Analytics & Reports
      viewAnalytics: true,
      viewReports: true,
      exportReports: false,
      viewCompetitorData: false,
      viewForecastingData: false,
      viewDemandForecasting: false,
      
      // Purchase Orders
      viewPurchaseOrders: true,
      createPurchaseOrders: false,
      approvePurchaseOrders: false,
      viewPOHistory: false,
      viewSupplierPricing: false,
      
      // Warehouse & Logistics
      viewWarehouseInventory: true,
      manageWarehouseInventory: false,
      viewShipments: true,
      createShipments: false,
      viewStockTransfers: false,
      
      // Advanced Features
      viewKPIDashboard: false,
      viewBrandOnboarding: false,
      manageCompliance: false,
      viewDocuments: true,
      uploadDocuments: false,
      viewContracts: false,
      
      // System Access
      viewAllRegions: false,
      viewMultipleMarketplaces: false,
      accessMobileApp: true,
      apiAccess: false,
      
      // Data Export
      exportInventoryData: false,
      exportSalesData: false,
      exportFinancialData: false,
      bulkDownload: false,
      
      // Automation & AI
      viewAutomatedPO: false,
      configureAutomatedPO: false,
      viewAIRecommendations: false,
    }
  },
  
  CUSTOM: {
    role: 'CUSTOM',
    label: 'Custom',
    description: 'Customized permission set',
    permissions: {}
  }
};

/**
 * Check if a specific permission is available to grant to a team member
 * based on the brand's permissions
 */
export function isPermissionAvailableToBrand(
  permissionKey: keyof BrandPermissions,
  brandPermissions: BrandPermissions | null
): boolean {
  if (!brandPermissions) return false;
  
  // Metadata fields are always available
  if (['brandId', 'brandName', 'updatedAt', 'updatedBy'].includes(permissionKey)) {
    return true;
  }
  
  return brandPermissions[permissionKey] === true;
}

/**
 * Apply a role template to a team member, but limit by brand permissions
 */
export function createTeamMemberPermissions(
  teamMemberId: string,
  teamMemberName: string,
  teamMemberEmail: string,
  role: TeamMemberRole,
  brandPermissions: BrandPermissions
): TeamMemberPermissions {
  const template = TEAM_MEMBER_ROLE_TEMPLATES[role];
  const templatePerms = template.permissions;
  
  // Create permissions object, limiting each permission by brand permissions
  const limitedPermissions: Partial<BrandPermissions> = {};
  
  Object.keys(templatePerms).forEach((key) => {
    const permKey = key as keyof BrandPermissions;
    const wantsPermission = templatePerms[permKey];
    const brandHasPermission = brandPermissions[permKey];
    
    // Grant permission only if:
    // 1. Role template wants it (wantsPermission === true)
    // 2. Brand has it (brandHasPermission === true)
    limitedPermissions[permKey] = (wantsPermission === true && brandHasPermission === true) as any;
  });
  
  return {
    ...brandPermissions, // Start with all brand permissions as base
    ...limitedPermissions, // Override with limited template permissions
    brandId: brandPermissions.brandId,
    brandName: brandPermissions.brandName,
    teamMemberId,
    teamMemberName,
    teamMemberEmail,
    role,
  };
}

/**
 * Count how many permissions a team member has vs what they want vs what brand allows
 */
export function getPermissionCounts(
  teamMemberPermissions: TeamMemberPermissions,
  brandPermissions: BrandPermissions
): {
  granted: number;
  wanted: number;
  brandHas: number;
  denied: number; // Wanted but brand doesn't have
} {
  const role = teamMemberPermissions.role;
  const template = TEAM_MEMBER_ROLE_TEMPLATES[role];
  const templatePerms = template.permissions;
  
  const allKeys = Object.keys(templatePerms).filter(
    key => !['brandId', 'brandName', 'updatedAt', 'updatedBy', 'teamMemberId', 'teamMemberName', 'teamMemberEmail', 'role'].includes(key)
  );
  
  const wanted = allKeys.filter(key => templatePerms[key as keyof BrandPermissions] === true).length;
  const granted = allKeys.filter(key => 
    teamMemberPermissions[key as keyof BrandPermissions] === true
  ).length;
  const brandHas = allKeys.filter(key => 
    brandPermissions[key as keyof BrandPermissions] === true
  ).length;
  const denied = allKeys.filter(key => 
    templatePerms[key as keyof BrandPermissions] === true && 
    brandPermissions[key as keyof BrandPermissions] !== true
  ).length;
  
  return { granted, wanted, brandHas, denied };
}

/**
 * Get a user-friendly explanation of why a permission is unavailable
 */
export function getPermissionDenialReason(
  permissionKey: keyof BrandPermissions,
  brandPermissions: BrandPermissions | null
): string | null {
  if (!brandPermissions) {
    return 'Brand permissions not configured';
  }
  
  if (!isPermissionAvailableToBrand(permissionKey, brandPermissions)) {
    return 'Brand does not have this permission';
  }
  
  return null;
}
