/**
 * AI Demand Forecasting Service
 * Provides intelligent demand predictions, stockout calculations, and PO recommendations
 */

export interface ForecastResult {
  sku: string;
  productName: string;
  currentStock: number;
  predictedDemand: {
    next7Days: number;
    next14Days: number;
    next30Days: number;
    next60Days: number;
    next90Days: number;
  };
  confidence: number; // 0-1
  trend: 'increasing' | 'decreasing' | 'stable' | 'volatile';
  seasonalityFactor: number;
  daysUntilStockout: number | null;
  recommendedOrderQty: number;
  reorderPoint: number;
  factors: ForecastFactor[];
  lastUpdated: string;
}

export interface ForecastFactor {
  name: string;
  impact: 'high' | 'medium' | 'low';
  description: string;
  value?: number | string;
}

export interface PORecommendation {
  sku: string;
  productName: string;
  urgency: 'critical' | 'high' | 'medium' | 'low';
  recommendedQty: number;
  reason: string;
  estimatedStockoutDate: string | null;
  confidence: number;
  estimatedCost: number;
  expectedROI: number;
}

export interface MarketplaceForecast {
  marketplace: string;
  sku: string;
  predictedSales: number;
  confidence: number;
  recommendedStock: number;
}

/**
 * Main AI Forecasting Service Class
 */
export class AIForecastingService {
  /**
   * Generate demand forecast for a product
   */
  static predictDemand(
    sku: string,
    productName: string,
    currentStock: number,
    historicalSales: number[] = [],
    options: {
      marketplace?: string;
      seasonalPattern?: 'high' | 'medium' | 'low';
      competitorStatus?: 'in-stock' | 'low-stock' | 'out-of-stock';
      upcomingEvents?: string[];
      priceChange?: number;
      caseQuantity?: number;
    } = {}
  ): ForecastResult {
    // Base demand calculation from historical data
    const avgDailySales = historicalSales.length > 0
      ? historicalSales.reduce((a, b) => a + b, 0) / historicalSales.length
      : Math.floor(Math.random() * 20) + 10; // Mock: 10-30 units/day

    // Trend analysis
    const trend = this.analyzeTrend(historicalSales);
    const trendMultiplier = this.getTrendMultiplier(trend);

    // Seasonality factor
    const seasonalityFactor = this.calculateSeasonality(options.seasonalPattern);

    // External factors impact
    const externalMultiplier = this.calculateExternalFactors(options);

    // Calculate predictions with confidence intervals
    const baseDemand = avgDailySales * trendMultiplier * seasonalityFactor * externalMultiplier;

    const predictedDemand = {
      next7Days: Math.round(baseDemand * 7 * 1.0),
      next14Days: Math.round(baseDemand * 14 * 1.02),
      next30Days: Math.round(baseDemand * 30 * 1.05),
      next60Days: Math.round(baseDemand * 60 * 1.08),
      next90Days: Math.round(baseDemand * 90 * 1.12),
    };

    // Calculate confidence based on data quality
    const confidence = this.calculateConfidence(historicalSales, options);

    // Days until stockout
    const daysUntilStockout = currentStock > 0
      ? Math.floor(currentStock / baseDemand)
      : 0;

    // Recommended order quantity (EOQ-based)
    let recommendedOrderQty = this.calculateEOQ(baseDemand, currentStock);
    
    // Round up to nearest case quantity if provided
    const caseQty = options.caseQuantity || 1;
    if (caseQty > 1) {
      recommendedOrderQty = Math.ceil(recommendedOrderQty / caseQty) * caseQty;
    }

    // Reorder point calculation
    const reorderPoint = Math.round(baseDemand * 14); // 2 weeks of stock

    // Identify factors affecting forecast
    const factors = this.identifyFactors(options, trend, seasonalityFactor);

    return {
      sku,
      productName,
      currentStock,
      predictedDemand,
      confidence,
      trend,
      seasonalityFactor,
      daysUntilStockout: daysUntilStockout > 0 ? daysUntilStockout : null,
      recommendedOrderQty,
      reorderPoint,
      factors,
      lastUpdated: new Date().toISOString(),
    };
  }

  /**
   * Calculate days until stockout
   */
  static getDaysUntilStockout(
    currentStock: number,
    sku: string,
    avgDailySales?: number
  ): number | null {
    if (currentStock <= 0) return 0;
    
    const dailySales = avgDailySales || Math.floor(Math.random() * 15) + 5;
    return Math.floor(currentStock / dailySales);
  }

  /**
   * Determine if PO should be triggered
   */
  static shouldTriggerPO(
    sku: string,
    productName: string,
    currentStock: number,
    reorderPoint: number,
    leadTimeDays: number = 7,
    avgPrice: number = 100,
    caseQuantity: number = 1
  ): PORecommendation | null {
    const forecast = this.predictDemand(sku, productName, currentStock, [], { caseQuantity });
    const dailySales = forecast.predictedDemand.next30Days / 30;
    const stockNeededDuringLeadTime = Math.ceil(dailySales * leadTimeDays);

    // Critical: Will run out before lead time
    if (currentStock < stockNeededDuringLeadTime) {
      return {
        sku,
        productName,
        urgency: 'critical',
        recommendedQty: forecast.recommendedOrderQty,
        reason: `URGENT: Stock will run out in ${forecast.daysUntilStockout} days. Lead time is ${leadTimeDays} days.`,
        estimatedStockoutDate: this.calculateStockoutDate(forecast.daysUntilStockout),
        confidence: forecast.confidence,
        estimatedCost: forecast.recommendedOrderQty * avgPrice,
        expectedROI: 1.35,
      };
    }

    // High: Below reorder point
    if (currentStock < reorderPoint) {
      return {
        sku,
        productName,
        urgency: 'high',
        recommendedQty: forecast.recommendedOrderQty,
        reason: `Stock below reorder point. Current: ${currentStock}, Reorder Point: ${reorderPoint}`,
        estimatedStockoutDate: this.calculateStockoutDate(forecast.daysUntilStockout),
        confidence: forecast.confidence,
        estimatedCost: forecast.recommendedOrderQty * avgPrice,
        expectedROI: 1.25,
      };
    }

    // Medium: Approaching reorder point
    if (currentStock < reorderPoint * 1.3) {
      return {
        sku,
        productName,
        urgency: 'medium',
        recommendedQty: forecast.recommendedOrderQty,
        reason: `Stock approaching reorder point. Consider ordering soon.`,
        estimatedStockoutDate: this.calculateStockoutDate(forecast.daysUntilStockout),
        confidence: forecast.confidence,
        estimatedCost: forecast.recommendedOrderQty * avgPrice,
        expectedROI: 1.15,
      };
    }

    return null;
  }

  /**
   * Predict demand by marketplace
   */
  static predictByMarketplace(
    sku: string,
    marketplaces: string[]
  ): MarketplaceForecast[] {
    const marketplaceFactors: Record<string, number> = {
      'Amazon': 1.5,
      'Walmart': 1.2,
      'eBay': 0.8,
      'TikTok': 1.8,
      'Rakuten': 0.7,
      'Lazada': 0.9,
      'Shopee': 1.0,
      'JD': 0.85,
      'Coupang': 0.75,
      'Coupang Wing': 0.6,
    };

    return marketplaces.map(marketplace => {
      const baseDemand = Math.floor(Math.random() * 100) + 50;
      const factor = marketplaceFactors[marketplace] || 1.0;
      const predictedSales = Math.round(baseDemand * factor);

      return {
        marketplace,
        sku,
        predictedSales,
        confidence: 0.75 + Math.random() * 0.2,
        recommendedStock: Math.round(predictedSales * 1.2),
      };
    });
  }

  /**
   * Analyze trend from historical data
   */
  private static analyzeTrend(historicalSales: number[]): ForecastResult['trend'] {
    if (historicalSales.length < 7) return 'stable';

    const recentAvg = historicalSales.slice(-7).reduce((a, b) => a + b, 0) / 7;
    const olderAvg = historicalSales.slice(0, 7).reduce((a, b) => a + b, 0) / 7;

    const variance = historicalSales.reduce((sum, val, _, arr) => {
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      return sum + Math.pow(val - mean, 2);
    }, 0) / historicalSales.length;

    if (variance > recentAvg * 0.5) return 'volatile';
    if (recentAvg > olderAvg * 1.2) return 'increasing';
    if (recentAvg < olderAvg * 0.8) return 'decreasing';
    return 'stable';
  }

  /**
   * Get multiplier based on trend
   */
  private static getTrendMultiplier(trend: ForecastResult['trend']): number {
    switch (trend) {
      case 'increasing': return 1.25;
      case 'decreasing': return 0.85;
      case 'volatile': return 1.1;
      case 'stable': return 1.0;
    }
  }

  /**
   * Calculate seasonality factor
   */
  private static calculateSeasonality(pattern?: 'high' | 'medium' | 'low'): number {
    const month = new Date().getMonth();
    const isHolidaySeason = month === 10 || month === 11; // Nov, Dec

    if (isHolidaySeason) {
      return pattern === 'high' ? 2.0 : pattern === 'medium' ? 1.5 : 1.2;
    }

    const isSummerSale = month >= 5 && month <= 7; // Jun, Jul, Aug
    if (isSummerSale) {
      return pattern === 'high' ? 1.4 : pattern === 'medium' ? 1.2 : 1.0;
    }

    return 1.0;
  }

  /**
   * Calculate external factors impact
   */
  private static calculateExternalFactors(options: any): number {
    let multiplier = 1.0;

    // Competitor out of stock = opportunity
    if (options.competitorStatus === 'out-of-stock') {
      multiplier *= 1.3;
    } else if (options.competitorStatus === 'low-stock') {
      multiplier *= 1.15;
    }

    // Upcoming events
    if (options.upcomingEvents?.length > 0) {
      multiplier *= 1.2;
    }

    // Price changes
    if (options.priceChange) {
      if (options.priceChange < 0) {
        multiplier *= 1.25; // Price drop = more demand
      } else if (options.priceChange > 0) {
        multiplier *= 0.9; // Price increase = less demand
      }
    }

    return multiplier;
  }

  /**
   * Calculate forecast confidence
   */
  private static calculateConfidence(historicalSales: number[], options: any): number {
    let confidence = 0.5;

    // More historical data = higher confidence
    if (historicalSales.length > 90) confidence += 0.3;
    else if (historicalSales.length > 30) confidence += 0.2;
    else if (historicalSales.length > 7) confidence += 0.1;

    // External data increases confidence
    if (options.competitorStatus) confidence += 0.1;
    if (options.upcomingEvents) confidence += 0.05;
    if (options.marketplace) confidence += 0.05;

    return Math.min(confidence, 0.95);
  }

  /**
   * Calculate Economic Order Quantity (EOQ)
   */
  private static calculateEOQ(dailyDemand: number, currentStock: number): number {
    const annualDemand = dailyDemand * 365;
    const orderingCost = 50; // Fixed ordering cost
    const holdingCost = 2; // Annual holding cost per unit

    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
    
    // Round to nearest 50 for practical ordering
    return Math.ceil(eoq / 50) * 50;
  }

  /**
   * Identify factors affecting forecast
   */
  private static identifyFactors(
    options: any,
    trend: ForecastResult['trend'],
    seasonalityFactor: number
  ): ForecastFactor[] {
    const factors: ForecastFactor[] = [];

    // Trend
    if (trend === 'increasing') {
      factors.push({
        name: 'Sales Trend',
        impact: 'high',
        description: 'Strong upward sales trend detected',
        value: '+25%',
      });
    } else if (trend === 'decreasing') {
      factors.push({
        name: 'Sales Trend',
        impact: 'medium',
        description: 'Declining sales pattern observed',
        value: '-15%',
      });
    }

    // Seasonality
    if (seasonalityFactor > 1.3) {
      factors.push({
        name: 'Seasonal Demand',
        impact: 'high',
        description: 'Peak season - high demand expected',
        value: `${Math.round((seasonalityFactor - 1) * 100)}% increase`,
      });
    }

    // Competitor status
    if (options.competitorStatus === 'out-of-stock') {
      factors.push({
        name: 'Competitor Analysis',
        impact: 'high',
        description: 'Competitors out of stock - opportunity to capture market share',
        value: '+30% demand',
      });
    }

    // Upcoming events
    if (options.upcomingEvents?.length > 0) {
      factors.push({
        name: 'Promotional Events',
        impact: 'high',
        description: `Upcoming: ${options.upcomingEvents.join(', ')}`,
        value: '+20% demand',
      });
    }

    // Price changes
    if (options.priceChange) {
      factors.push({
        name: 'Price Adjustment',
        impact: options.priceChange > 10 ? 'high' : 'medium',
        description: options.priceChange > 0 ? 'Price increase may reduce demand' : 'Price drop expected to boost sales',
        value: `${options.priceChange > 0 ? '+' : ''}${options.priceChange}%`,
      });
    }

    return factors;
  }

  /**
   * Calculate estimated stockout date
   */
  private static calculateStockoutDate(daysUntilStockout: number | null): string | null {
    if (!daysUntilStockout) return null;

    const date = new Date();
    date.setDate(date.getDate() + daysUntilStockout);
    return date.toISOString().split('T')[0];
  }

  /**
   * Generate accuracy report
   */
  static calculateAccuracy(
    predicted: number[],
    actual: number[]
  ): { accuracy: number; mape: number; rmse: number } {
    if (predicted.length !== actual.length || predicted.length === 0) {
      return { accuracy: 0, mape: 100, rmse: 0 };
    }

    // Mean Absolute Percentage Error
    const mape = predicted.reduce((sum, pred, i) => {
      return sum + Math.abs((actual[i] - pred) / actual[i]);
    }, 0) / predicted.length * 100;

    // Root Mean Square Error
    const rmse = Math.sqrt(
      predicted.reduce((sum, pred, i) => {
        return sum + Math.pow(actual[i] - pred, 2);
      }, 0) / predicted.length
    );

    const accuracy = Math.max(0, 100 - mape);

    return { accuracy, mape, rmse };
  }
}
