// Comprehensive product data types for Epic Global inventory system

// Staging status for product onboarding workflow
export type StagingStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'changes_requested';

export interface StagedProduct {
  id: string;
  brandId: string;
  brandName: string;
  
  // Staging metadata
  stagingStatus: StagingStatus;
  uploadedBy: string;
  uploadedByEmail: string;
  uploadedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  reviewNotes?: string;
  
  // Manufacturing SKU data (brand's original data)
  mfrSku: string; // Manufacturing SKU
  upc?: string; // Universal Product Code
  
  // Product data (same structure as Product)
  productData: {
    title: string;
    category: string;
    subcategory: string;
    description: string;
    images: string[];
    dimensions: ProductDimensions;
    weight: number;
    color?: string;
    size?: string;
    material?: string;
    upc?: string; // Universal Product Code
    
    // Financial
    costOfGoodsSold: number;
    msrp: number;
    
    // Certifications and compliance
    certifications: string[];
    
    // Additional MFR-specific data
    packagingDetails?: string;
    caseQuantity?: number;
    ingredients?: string;
    formulation?: string;
    labelingInfo?: string;
    netContents?: string;
    countryOfOrigin?: string;
  };
  
  // AI mapping suggestions (populated after upload)
  aiMappingSuggestion?: {
    suggestedGlobalSku?: string;
    suggestedRegionalSku?: string;
    confidence: number;
    reason: string;
    relatedMfrSkus?: string[];
  };
}

export interface Product {
  id: string;
  sku: string;
  upc?: string; // Universal Product Code
  title: string;
  brand: string;
  brandId?: string; // Link to brand
  category: string;
  subcategory: string;
  description: string;
  images: string[];
  dimensions: ProductDimensions;
  weight: number; // in kg
  color?: string;
  size?: string;
  material?: string;
  
  // Financial data
  costOfGoodsSold: number; // Current COGS
  averageCOGS: number; // Weighted average COGS
  lastCOGSUpdate: string; // ISO date
  msrp: number; // Manufacturer's suggested retail price
  
  // Inventory data
  totalInventory: number;
  inventoryByWarehouse: WarehouseInventory[];
  inventoryValue: number; // Based on current COGS
  reorderPoint: number;
  reorderQuantity: number;
  
  // Marketplace presence
  marketplaceListings: MarketplaceListing[];
  
  // Performance metrics
  salesMetrics: ProductSalesMetrics;
  
  // Compliance and quality
  certifications: string[];
  complianceStatus: ComplianceStatus;
  qualityGrade: 'A' | 'B' | 'C' | 'D';
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  lastSoldAt?: string;
  
  // Staging origin (if promoted from staging)
  stagedProductId?: string;
  mfrSku?: string;
}

export interface ProductDimensions {
  length: number; // in cm
  width: number; // in cm
  height: number; // in cm
}

export interface WarehouseInventory {
  warehouseId: string;
  warehouseName: string;
  location: string; // Specific location within warehouse
  quantity: number;
  reservedQuantity: number; // Reserved for orders
  availableQuantity: number; // Available for sale
  lastUpdated: string;
}

export interface MarketplaceListing {
  marketplace: string;
  region: string;
  listingId: string;
  asin?: string; // Amazon specific
  status: 'Active' | 'Inactive' | 'Pending' | 'Suspended';
  currentPrice: number;
  priceHistory: PriceHistory[];
  fees: MarketplaceFeeBreakdown;
  salesRank?: number;
  buyBoxEligible?: boolean;
  fulfillmentMethod: 'FBM' | 'FBA' | 'SFP'; // Fulfilled by Merchant/Amazon/Seller Fulfilled Prime
  
  // Performance on this marketplace
  totalSales: number;
  totalOrders: number;
  conversionRate: number;
  clickThroughRate?: number;
  impressions?: number;
  
  // Reviews and ratings
  reviewCount: number;
  averageRating: number;
  
  // Listing optimization
  keywords: string[];
  lastOptimized: string;
}

export interface PriceHistory {
  date: string;
  price: number;
  reason: string; // 'competitive_pricing', 'promotion', 'cost_change', etc.
}

export interface MarketplaceFeeBreakdown {
  referralFeeRate: number; // Percentage
  referralFeeAmount: number; // Calculated amount
  fbaFeeAmount?: number; // Amazon FBA fee
  storageFeeAmount?: number; // Monthly storage fee
  advertisingFeeAmount?: number; // Sponsored ads spend
  otherFees: { [key: string]: number }; // Other marketplace-specific fees
  totalFeeAmount: number;
  netRevenue: number; // Revenue after all fees
}

export interface ProductSalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  salesGrowthRate: number; // Percentage growth over previous period
  
  // Period-specific metrics
  last7Days: PeriodMetrics;
  last30Days: PeriodMetrics;
  last90Days: PeriodMetrics;
  lastYear: PeriodMetrics;
  
  // Profitability
  grossProfit: number; // Revenue - COGS
  grossMargin: number; // Gross profit / Revenue
  netProfit: number; // After all fees and costs
  netMargin: number; // Net profit / Revenue
  
  // Inventory turnover
  inventoryTurnoverRate: number;
  daysOfInventoryOnHand: number;
}

export interface PeriodMetrics {
  revenue: number;
  orders: number;
  units: number;
  averageSellingPrice: number;
  totalFees: number;
  netProfit: number;
}

export interface ComplianceStatus {
  isCompliant: boolean;
  requiredCertifications: string[];
  obtainedCertifications: string[];
  expiringCertifications: { certification: string; expiryDate: string }[];
  regulatoryIssues: string[];
}

// Stock movement tracking
export interface StockMovement {
  id: string;
  productSku: string;
  type: 'inbound' | 'outbound' | 'adjustment' | 'transfer' | 'return' | 'damage';
  quantity: number;
  unitCost?: number; // For inbound movements
  totalValue?: number;
  warehouseFrom?: string;
  warehouseTo?: string;
  reason: string;
  reference?: string; // PO number, order number, etc.
  timestamp: string;
  performedBy: string;
  notes?: string;
}

// Purchase order integration
export interface PurchaseOrderItem {
  productSku: string;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number;
  totalCost: number;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  qualityCheckStatus: 'pending' | 'passed' | 'failed' | 'not_required';
  damageReported: number;
  warehouseDestination: string;
  lotNumber?: string;
  expiryDate?: string;
}

// Marketplace fee calculation utilities
export const MARKETPLACE_FEE_STRUCTURES = {
  'Amazon US': {
    referralFees: {
      'Electronics': 8.0,
      'Home & Kitchen': 15.0,
      'Sports & Outdoors': 15.0,
      'Health & Personal Care': 15.0,
      'Default': 15.0
    },
    fbaFees: {
      'Small Standard': 3.22,
      'Large Standard': 4.75,
      'Large Bulky': 6.90,
      'Extra Large': 89.98
    }
  },
  'eBay': {
    finalValueFee: 10.0, // Percentage
    maxFinalValueFee: 750.00, // Maximum fee cap
    listingFee: 0.35 // Per listing
  },
  'Walmart': {
    referralFees: {
      'Electronics': 8.0,
      'Home': 15.0,
      'Default': 15.0
    }
  }
};

export function calculateMarketplaceFees(
  marketplace: string,
  category: string,
  sellingPrice: number,
  fulfillmentMethod?: string,
  sizeCategory?: string
): MarketplaceFeeBreakdown {
  let referralFeeRate = 15.0; // Default rate
  let referralFeeAmount = 0;
  let fbaFeeAmount = 0;
  let totalFeeAmount = 0;
  
  const feeStructure = MARKETPLACE_FEE_STRUCTURES[marketplace as keyof typeof MARKETPLACE_FEE_STRUCTURES];
  
  if (marketplace === 'Amazon US' && feeStructure) {
    const amazonFees = feeStructure as typeof MARKETPLACE_FEE_STRUCTURES['Amazon US'];
    referralFeeRate = amazonFees.referralFees[category as keyof typeof amazonFees.referralFees] || amazonFees.referralFees.Default;
    referralFeeAmount = (sellingPrice * referralFeeRate) / 100;
    
    if (fulfillmentMethod === 'FBA' && sizeCategory) {
      fbaFeeAmount = amazonFees.fbaFees[sizeCategory as keyof typeof amazonFees.fbaFees] || 0;
    }
  }
  
  totalFeeAmount = referralFeeAmount + fbaFeeAmount;
  
  return {
    referralFeeRate,
    referralFeeAmount,
    fbaFeeAmount,
    storageFeeAmount: 0, // Would calculate based on size and duration
    advertisingFeeAmount: 0, // Would come from advertising spend data
    otherFees: {},
    totalFeeAmount,
    netRevenue: sellingPrice - totalFeeAmount
  };
}

export function updateProductCOGS(
  currentCOGS: number,
  currentQuantity: number,
  newQuantity: number,
  newUnitCost: number
): number {
  // Weighted average calculation
  const totalCurrentValue = currentCOGS * currentQuantity;
  const newValue = newUnitCost * newQuantity;
  const totalQuantity = currentQuantity + newQuantity;
  
  return totalQuantity > 0 ? (totalCurrentValue + newValue) / totalQuantity : newUnitCost;
}

export function calculateInventoryMetrics(product: Product): {
  totalValue: number;
  turnoverRate: number;
  daysOnHand: number;
  stockoutRisk: 'Low' | 'Medium' | 'High';
} {
  const totalValue = product.totalInventory * product.costOfGoodsSold;
  
  // Calculate turnover rate (annual sales / average inventory)
  const annualSales = product.salesMetrics.lastYear.units;
  const turnoverRate = product.totalInventory > 0 ? annualSales / product.totalInventory : 0;
  
  // Days on hand
  const dailySales = annualSales / 365;
  const daysOnHand = dailySales > 0 ? product.totalInventory / dailySales : 365;
  
  // Stock-out risk assessment
  let stockoutRisk: 'Low' | 'Medium' | 'High' = 'Low';
  if (product.totalInventory <= product.reorderPoint) {
    stockoutRisk = 'High';
  } else if (product.totalInventory <= product.reorderPoint * 1.5) {
    stockoutRisk = 'Medium';
  }
  
  return {
    totalValue,
    turnoverRate,
    daysOnHand,
    stockoutRisk
  };
}

// ============================================================================
// BRAND ONBOARDING TYPES
// ============================================================================

export type OnboardingStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'changes_requested' | 'archived';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff' | 'viewer';
  permissions: string[];
  invitedAt?: string;
  acceptedAt?: string;
}

export interface OnboardingBrandFull {
  id: string;
  organizationId: string;
  
  // Step 1: Welcome (metadata)
  onboardingStarted: string;
  currentStep: number;
  lastSavedAt: string;
  
  // Step 2: Company Profile
  companyName: string;
  ein: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  website: string;
  description: string;
  logo: string; // URL or base64
  businessType: string;
  
  // Step 3: Team Members
  teamMembers: TeamMember[];
  
  // Step 4: Marketplace Setup
  marketplacesByCountry: Record<string, string[]>; // e.g., { "United States": ["Amazon", "Walmart"], "Canada": ["Amazon"] }
  
  // Step 5: Products (reference to staging area)
  productIds: string[]; // Links to staging area
  productCount: number;
  
  // Step 6: Brand Registry
  tmNumber: string;
  brandRegistryStatus: 'not_started' | 'pending' | 'registered';
  transparencyEnabled: boolean;
  
  // Step 7: Business Goals
  salesTarget: string;
  timeline: string;
  expansionMarkets: string[];
  
  // Step 8: Submission & Review
  status: OnboardingStatus;
  submittedAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNotes: string;
  
  // Archive status
  archivedAt?: string | null;
  
  // Progress tracking
  progress: number;
  completedSteps: number[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}