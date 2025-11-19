/**
 * P.O. Recommendation Engine
 * Calculates intelligent purchase order recommendations based on inventory, sales, lead time, and case quantities
 */

import { PORecommendationData } from "../components/PORecommendationCard";

export interface ProductInventoryData {
  sku: string;
  productName: string;
  currentStock: number;
  reorderPoint: number;
  avgDailySales?: number;
  leadTimeDays?: number;
  caseQuantity?: number;
  unitPrice?: number;
  safetyBufferDays?: number;
}

export interface SupplierPricingTier {
  min: number;
  max: number;
  price: number;
}

export class PORecommendationEngine {
  /**
   * Generate a complete P.O. recommendation for a product
   */
  static generateRecommendation(
    product: ProductInventoryData,
    pricingTiers?: SupplierPricingTier[]
  ): PORecommendationData | null {
    // Default values
    const dailySalesRate = product.avgDailySales || this.estimateDailySales(product.currentStock);
    const leadTimeDays = product.leadTimeDays || 30; // Default 30 days
    const safetyBufferDays = product.safetyBufferDays || 7; // Default 7 days safety
    const caseQuantity = product.caseQuantity || 1;
    const unitPrice = product.unitPrice || 100;

    // Step 1: Current Inventory Analysis
    // Deficit = how far below reorder point we are
    const currentDeficit = Math.max(0, product.reorderPoint - product.currentStock);

    // Step 2: Demand Forecasting During Lead Time
    // This is NEW sales that will happen while waiting for delivery
    const leadTimeDemand = Math.ceil(dailySalesRate * leadTimeDays);

    // Step 3: Safety Stock (for reference only, already in ROP)
    // Note: This is calculated for display purposes only
    // The reorder point ALREADY includes safety stock
    const safetyStock = Math.ceil(dailySalesRate * safetyBufferDays);

    // Step 4: Total Requirement
    // DO NOT add safetyStock here - it's already in the deficit!
    // Deficit contains the full ROP (which = leadTimeDemand + safetyStock)
    // We only add NEW leadTimeDemand for sales during delivery
    const totalNeeded = currentDeficit + leadTimeDemand;

    // Step 5: Round to Case Quantities
    const recommendedCases = Math.ceil(totalNeeded / caseQuantity);
    const recommendedUnits = recommendedCases * caseQuantity;

    // Calculate estimated cost
    const applicableTier = this.findPricingTier(recommendedCases, pricingTiers);
    const effectivePrice = applicableTier?.price || unitPrice;
    const estimatedCost = recommendedUnits * effectivePrice;

    // Calculate projected inventory after arrival
    const projectedInventoryAfterArrival = product.currentStock + recommendedUnits;
    const daysOfBuffer = Math.floor(projectedInventoryAfterArrival / dailySalesRate);

    // Determine urgency
    const urgency = this.calculateUrgency(
      product.currentStock,
      product.reorderPoint,
      dailySalesRate,
      leadTimeDays
    );

    // Check for next pricing tier optimization
    let pricingTierOptimization: PORecommendationData['pricingTier'] | undefined;
    if (pricingTiers && pricingTiers.length > 0) {
      const currentTierIndex = pricingTiers.findIndex(t => recommendedCases >= t.min && recommendedCases <= t.max);
      if (currentTierIndex !== -1 && currentTierIndex < pricingTiers.length - 1) {
        const nextTier = pricingTiers[currentTierIndex + 1];
        pricingTierOptimization = {
          current: {
            min: pricingTiers[currentTierIndex].min,
            max: pricingTiers[currentTierIndex].max,
            price: pricingTiers[currentTierIndex].price
          },
          next: {
            min: nextTier.min,
            max: nextTier.max,
            price: nextTier.price,
            savings: pricingTiers[currentTierIndex].price - nextTier.price
          }
        };
      }
    }

    return {
      sku: product.sku,
      productName: product.productName,
      currentStock: product.currentStock,
      reorderPoint: product.reorderPoint,
      dailySalesRate,
      leadTimeDays,
      safetyBufferDays,
      caseQuantity,
      recommendedCases,
      recommendedUnits,
      estimatedCost,
      unitPrice: effectivePrice,
      calculation: {
        currentDeficit,
        leadTimeDemand,
        safetyStock,
        totalNeeded,
        projectedInventoryAfterArrival,
        daysOfBuffer
      },
      urgency,
      pricingTier: pricingTierOptimization
    };
  }

  /**
   * Calculate urgency level based on stock and lead time
   */
  private static calculateUrgency(
    currentStock: number,
    reorderPoint: number,
    dailySalesRate: number,
    leadTimeDays: number
  ): 'critical' | 'high' | 'medium' | 'low' {
    const daysUntilStockout = Math.floor(currentStock / dailySalesRate);
    const stockNeededDuringLeadTime = Math.ceil(dailySalesRate * leadTimeDays);

    // Critical: Will run out before lead time
    if (currentStock < stockNeededDuringLeadTime || daysUntilStockout <= 7) {
      return 'critical';
    }

    // High: Below reorder point
    if (currentStock < reorderPoint) {
      return 'high';
    }

    // Medium: Approaching reorder point (within 30%)
    if (currentStock < reorderPoint * 1.3) {
      return 'medium';
    }

    // Low: Stock is adequate
    return 'low';
  }

  /**
   * Find applicable pricing tier for given quantity
   */
  private static findPricingTier(
    cases: number,
    tiers?: SupplierPricingTier[]
  ): SupplierPricingTier | null {
    if (!tiers || tiers.length === 0) return null;

    for (const tier of tiers) {
      if (cases >= tier.min && cases <= tier.max) {
        return tier;
      }
    }

    // Return highest tier if exceeds all
    return tiers[tiers.length - 1];
  }

  /**
   * Estimate daily sales if not provided (fallback)
   */
  private static estimateDailySales(currentStock: number): number {
    // Simple heuristic: assume ~30 days of stock on average
    return Math.max(1, Math.floor(currentStock / 30));
  }

  /**
   * Check if product needs reordering
   */
  static needsReorder(
    currentStock: number,
    reorderPoint: number
  ): boolean {
    return currentStock < reorderPoint;
  }

  /**
   * Get reorder badge color and text
   */
  static getReorderBadge(
    currentStock: number,
    reorderPoint: number,
    dailySalesRate: number,
    leadTimeDays: number = 30
  ): { variant: 'destructive' | 'default' | 'secondary' | 'outline'; text: string; icon: string } | null {
    const urgency = this.calculateUrgency(currentStock, reorderPoint, dailySalesRate, leadTimeDays);

    switch (urgency) {
      case 'critical':
        return {
          variant: 'destructive',
          text: 'URGENT',
          icon: '🔴'
        };
      case 'high':
        return {
          variant: 'default',
          text: 'REORDER SOON',
          icon: '🟡'
        };
      case 'medium':
        return {
          variant: 'secondary',
          text: 'APPROACHING',
          icon: '🟠'
        };
      case 'low':
        return null; // No badge needed
      default:
        return null;
    }
  }

  /**
   * Get quick P.O. summary text for inventory table
   */
  static getQuickPOSummary(
    currentStock: number,
    reorderPoint: number,
    recommendedCases: number,
    caseQuantity: number
  ): string {
    const deficit = Math.max(0, reorderPoint - currentStock);
    return `${deficit} units below reorder point • P.O. Recommended: ${recommendedCases} cases (${recommendedCases * caseQuantity} units)`;
  }

  /**
   * Generate multiple product recommendations for batch ordering
   */
  static generateBatchRecommendations(
    products: ProductInventoryData[],
    supplierPricingTiers?: Map<string, SupplierPricingTier[]>
  ): PORecommendationData[] {
    return products
      .map(product => {
        const tiers = supplierPricingTiers?.get(product.sku);
        return this.generateRecommendation(product, tiers);
      })
      .filter((rec): rec is PORecommendationData => rec !== null);
  }

  /**
   * Calculate total cost for multiple recommendations
   */
  static calculateBatchCost(recommendations: PORecommendationData[]): {
    totalCases: number;
    totalUnits: number;
    totalCost: number;
    avgCostPerUnit: number;
  } {
    const totalCases = recommendations.reduce((sum, rec) => sum + rec.recommendedCases, 0);
    const totalUnits = recommendations.reduce((sum, rec) => sum + rec.recommendedUnits, 0);
    const totalCost = recommendations.reduce((sum, rec) => sum + rec.estimatedCost, 0);
    const avgCostPerUnit = totalUnits > 0 ? totalCost / totalUnits : 0;

    return {
      totalCases,
      totalUnits,
      totalCost,
      avgCostPerUnit
    };
  }
}
