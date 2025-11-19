/**
 * Data Quality Scoring Service
 * Calculates quality scores for product data
 */

export interface QualityScoreBreakdown {
  completeness: number;
  seo: number;
  images: number;
  content: number;
  marketplaceReadiness: number;
  pricing: number;
  inventory: number;
  shipping: number;
  compliance: number;
}

export interface ProductQualityScore {
  sku: string;
  overallScore: number;
  scores: QualityScoreBreakdown;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  issues: string[];
  improvements: string[];
  aiSuggestions?: string[];
}

/**
 * Calculate overall quality score for a product
 */
export function calculateQualityScore(product: any): ProductQualityScore {
  const scores: QualityScoreBreakdown = {
    completeness: calculateCompletenessScore(product),
    seo: calculateSEOScore(product),
    images: calculateImageScore(product),
    content: calculateContentScore(product),
    marketplaceReadiness: calculateMarketplaceReadinessScore(product),
    pricing: calculatePricingScore(product),
    inventory: calculateInventoryScore(product),
    shipping: calculateShippingScore(product),
    compliance: calculateComplianceScore(product)
  };

  // Calculate weighted overall score
  const weights = {
    completeness: 0.15,
    seo: 0.15,
    images: 0.15,
    content: 0.10,
    marketplaceReadiness: 0.10,
    pricing: 0.10,
    inventory: 0.10,
    shipping: 0.10,
    compliance: 0.05
  };

  const overallScore = Math.round(
    scores.completeness * weights.completeness +
    scores.seo * weights.seo +
    scores.images * weights.images +
    scores.content * weights.content +
    scores.marketplaceReadiness * weights.marketplaceReadiness +
    scores.pricing * weights.pricing +
    scores.inventory * weights.inventory +
    scores.shipping * weights.shipping +
    scores.compliance * weights.compliance
  );

  const grade = getGrade(overallScore);
  const issues = identifyIssues(product, scores);
  const improvements = generateImprovements(product, scores);
  const aiSuggestions = generateAISuggestions(product, scores);

  return {
    sku: product.sku,
    overallScore,
    scores,
    grade,
    issues,
    improvements,
    aiSuggestions
  };
}

/**
 * Calculate completeness score (0-100)
 */
function calculateCompletenessScore(product: any): number {
  const requiredFields = [
    'sku', 'title', 'brand', 'price', 'quantity',
    'description', 'mainImage', 'upc', 'manufacturer'
  ];

  const optionalFields = [
    'bulletPoints', 'additionalImages', 'modelNumber',
    'manufacturerPartNumber', 'asin', 'ean', 'isbn'
  ];

  let score = 0;
  
  // Required fields (70 points)
  const filledRequired = requiredFields.filter(field => {
    const value = product[field];
    return value !== undefined && value !== null && value !== '' && 
           !(Array.isArray(value) && value.length === 0);
  }).length;
  
  score += (filledRequired / requiredFields.length) * 70;

  // Optional fields (30 points)
  const filledOptional = optionalFields.filter(field => {
    const value = product[field];
    return value !== undefined && value !== null && value !== '' &&
           !(Array.isArray(value) && value.length === 0);
  }).length;
  
  score += (filledOptional / optionalFields.length) * 30;

  return Math.round(score);
}

/**
 * Calculate SEO score (0-100)
 */
function calculateSEOScore(product: any): number {
  let score = 0;

  // Title optimization (30 points)
  if (product.title) {
    const titleLength = product.title.length;
    if (titleLength >= 60 && titleLength <= 200) {
      score += 30;
    } else if (titleLength >= 40 && titleLength <= 250) {
      score += 20;
    } else if (titleLength > 0) {
      score += 10;
    }
  }

  // Bullet points (25 points)
  if (product.bulletPoints && Array.isArray(product.bulletPoints)) {
    const bulletCount = product.bulletPoints.filter((b: string) => b.trim().length > 0).length;
    if (bulletCount >= 5) {
      score += 25;
    } else {
      score += bulletCount * 5;
    }
  }

  // Description quality (25 points)
  if (product.description) {
    const descLength = product.description.length;
    if (descLength >= 200 && descLength <= 2000) {
      score += 25;
    } else if (descLength >= 100) {
      score += 15;
    } else if (descLength > 0) {
      score += 5;
    }
  }

  // Keywords/Tags (20 points)
  if (product.tags && Array.isArray(product.tags) && product.tags.length > 0) {
    score += Math.min(product.tags.length * 4, 20);
  }

  return Math.round(score);
}

/**
 * Calculate image score (0-100)
 */
function calculateImageScore(product: any): number {
  let score = 0;

  // Main image (40 points)
  if (product.mainImage) {
    score += 40;
  }

  // Additional images (40 points)
  if (product.additionalImages && Array.isArray(product.additionalImages)) {
    const imageCount = product.additionalImages.filter((img: string) => img.trim().length > 0).length;
    // Amazon recommends 6-8 images
    if (imageCount >= 6) {
      score += 40;
    } else {
      score += imageCount * 6.67; // Up to 40 points
    }
  }

  // Image dimensions check (20 points)
  // In a real implementation, you'd check actual dimensions
  // For now, assume if images exist, they're probably good quality
  if (product.mainImage || (product.additionalImages && product.additionalImages.length > 0)) {
    score += 20;
  }

  return Math.round(score);
}

/**
 * Calculate content score (0-100)
 */
function calculateContentScore(product: any): number {
  let score = 0;

  // Product description richness (50 points)
  if (product.description) {
    const descLength = product.description.length;
    const hasFormatting = product.description.includes('\n') || 
                         product.description.includes('•') ||
                         product.description.includes('-');
    
    if (descLength >= 500 && hasFormatting) {
      score += 50;
    } else if (descLength >= 200) {
      score += 30;
    } else if (descLength > 0) {
      score += 15;
    }
  }

  // Bullet points quality (30 points)
  if (product.bulletPoints && Array.isArray(product.bulletPoints)) {
    const qualityBullets = product.bulletPoints.filter((b: string) => 
      b.trim().length >= 20
    ).length;
    score += Math.min(qualityBullets * 6, 30);
  }

  // A+ Content / Enhanced Content (20 points)
  if (product.aPlusContent || product.enhancedContent) {
    score += 20;
  }

  return Math.round(score);
}

/**
 * Calculate marketplace readiness score (0-100)
 */
function calculateMarketplaceReadinessScore(product: any): number {
  let score = 0;

  // Amazon readiness (35 points)
  const hasASIN = product.asin && product.asin.trim().length > 0;
  const hasBrand = product.brand && product.brand.trim().length > 0;
  const hasUPC = product.upc && product.upc.trim().length > 0;
  
  if (hasASIN) score += 15;
  if (hasBrand) score += 10;
  if (hasUPC) score += 10;

  // Walmart readiness (35 points)
  const hasGTIN = product.ean || product.upc;
  const hasMPN = product.manufacturerPartNumber;
  
  if (hasGTIN) score += 20;
  if (hasMPN) score += 15;

  // eBay readiness (30 points)
  const hasCondition = product.condition;
  const hasShipping = product.itemWeight && product.packageWeight;
  
  if (hasCondition) score += 15;
  if (hasShipping) score += 15;

  return Math.round(score);
}

/**
 * Calculate pricing score (0-100)
 */
function calculatePricingScore(product: any): number {
  let score = 0;

  // Has price (30 points)
  if (product.price && product.price > 0) {
    score += 30;
  }

  // Has COGS (25 points)
  if (product.cogs && product.cogs > 0) {
    score += 25;
  }

  // Has list/MSRP price (20 points)
  if (product.listPrice && product.listPrice > 0) {
    score += 20;
  }

  // Pricing strategy (25 points)
  if (product.price && product.cogs) {
    const margin = ((product.price - product.cogs) / product.price) * 100;
    if (margin >= 20 && margin <= 60) {
      score += 25; // Healthy margin
    } else if (margin >= 10) {
      score += 15;
    } else if (margin > 0) {
      score += 5;
    }
  }

  return Math.round(score);
}

/**
 * Calculate inventory score (0-100)
 */
function calculateInventoryScore(product: any): number {
  let score = 0;

  // Has quantity (30 points)
  if (product.quantity !== undefined && product.quantity !== null) {
    score += 30;
  }

  // Has reorder point (25 points)
  if (product.reorderPoint && product.reorderPoint > 0) {
    score += 25;
  }

  // Has reorder quantity (25 points)
  if (product.reorderQuantity && product.reorderQuantity > 0) {
    score += 25;
  }

  // Inventory health (20 points)
  if (product.quantity !== undefined && product.reorderPoint !== undefined) {
    if (product.quantity > product.reorderPoint * 2) {
      score += 20; // Healthy stock
    } else if (product.quantity > product.reorderPoint) {
      score += 15; // Above reorder point
    } else if (product.quantity === product.reorderPoint) {
      score += 10; // At reorder point
    } else if (product.quantity > 0) {
      score += 5; // Below reorder point
    }
  }

  return Math.round(score);
}

/**
 * Calculate shipping score (0-100)
 */
function calculateShippingScore(product: any): number {
  let score = 0;

  // Item dimensions (40 points)
  const hasDimensions = product.itemLength && product.itemWidth && product.itemHeight;
  if (hasDimensions) {
    score += 40;
  }

  // Item weight (30 points)
  if (product.itemWeight && product.itemWeight > 0) {
    score += 30;
  }

  // Package dimensions (20 points)
  const hasPackageDims = product.packageLength && product.packageWidth && product.packageHeight;
  if (hasPackageDims) {
    score += 20;
  }

  // Package weight (10 points)
  if (product.packageWeight && product.packageWeight > 0) {
    score += 10;
  }

  return Math.round(score);
}

/**
 * Calculate compliance score (0-100)
 */
function calculateComplianceScore(product: any): number {
  let score = 50; // Base score

  // Country of origin (20 points)
  if (product.countryOfOrigin && product.countryOfOrigin.trim().length > 0) {
    score += 20;
  }

  // Hazmat declaration (15 points)
  if (product.isHazmat !== undefined) {
    score += 15;
  }

  // Battery declaration (15 points)
  if (product.hasLithiumBattery !== undefined) {
    score += 15;
  }

  return Math.round(Math.min(score, 100));
}

/**
 * Get letter grade from score
 */
function getGrade(score: number): 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 95) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 75) return 'B';
  if (score >= 65) return 'C';
  if (score >= 55) return 'D';
  return 'F';
}

/**
 * Identify issues with product data
 */
function identifyIssues(product: any, scores: QualityScoreBreakdown): string[] {
  const issues: string[] = [];

  if (scores.images < 60) {
    const imageCount = (product.additionalImages?.length || 0) + (product.mainImage ? 1 : 0);
    issues.push(`Missing ${Math.max(0, 7 - imageCount)} images (${imageCount}/7)`);
  }

  if (scores.seo < 70) {
    if (!product.bulletPoints || product.bulletPoints.length < 5) {
      issues.push('Need 5 bullet points for optimal SEO');
    }
    if (product.title && product.title.length < 60) {
      issues.push('Title too short for SEO optimization');
    }
  }

  if (scores.content < 70) {
    if (!product.description || product.description.length < 200) {
      issues.push('Description needs to be more detailed (min 200 chars)');
    }
  }

  if (scores.pricing < 70) {
    if (!product.cogs) {
      issues.push('Missing COGS data for profit tracking');
    }
    if (!product.listPrice) {
      issues.push('Missing MSRP/List Price');
    }
  }

  if (scores.inventory < 70) {
    if (!product.reorderPoint) {
      issues.push('Set reorder point for automated purchasing');
    }
  }

  if (scores.shipping < 70) {
    if (!product.itemWeight) {
      issues.push('Missing item weight for shipping calculations');
    }
    if (!product.itemLength || !product.itemWidth || !product.itemHeight) {
      issues.push('Missing item dimensions');
    }
  }

  return issues;
}

/**
 * Generate improvement suggestions
 */
function generateImprovements(product: any, scores: QualityScoreBreakdown): string[] {
  const improvements: string[] = [];

  if (scores.images < 90 && scores.images >= 60) {
    improvements.push('Add lifestyle images showing product in use');
    improvements.push('Include 360° view or multiple angle shots');
  }

  if (scores.content < 90 && scores.content >= 70) {
    improvements.push('Create A+ Content for Amazon listings');
    improvements.push('Add product videos for better engagement');
  }

  if (scores.seo < 90 && scores.seo >= 70) {
    improvements.push('Optimize backend search terms');
    improvements.push('Research competitor keywords and integrate');
  }

  if (scores.marketplaceReadiness < 90) {
    improvements.push('Complete all marketplace-specific fields');
    improvements.push('Add enhanced content for Walmart');
  }

  return improvements;
}

/**
 * Generate AI-powered suggestions
 */
function generateAISuggestions(product: any, scores: QualityScoreBreakdown): string[] {
  const suggestions: string[] = [];

  // AI would analyze the product and generate contextual suggestions
  if (product.category === 'Electronics') {
    if (scores.images < 80) {
      suggestions.push('AI Tip: Electronics buyers respond well to comparison charts and spec callouts in images');
    }
    if (scores.content < 80) {
      suggestions.push('AI Tip: Include compatibility information and technical specifications in bullet points');
    }
  }

  if (scores.seo < 80) {
    suggestions.push('AI Tip: Your title could include more descriptive keywords based on search trends');
  }

  if (scores.pricing > 90 && scores.images < 70) {
    suggestions.push('AI Tip: Your pricing is competitive! Better images could significantly increase conversion');
  }

  return suggestions;
}

/**
 * Get color for score
 */
export function getScoreColor(score: number): string {
  if (score >= 85) return 'text-green-600 dark:text-green-400';
  if (score >= 75) return 'text-blue-600 dark:text-blue-400';
  if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
  if (score >= 50) return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
}

/**
 * Get badge variant for score
 */
export function getScoreBadgeVariant(score: number): 'default' | 'secondary' | 'destructive' | 'outline' {
  if (score >= 85) return 'default'; // Green (uses default which is typically green/blue)
  if (score >= 60) return 'secondary'; // Yellow
  return 'destructive'; // Red
}
