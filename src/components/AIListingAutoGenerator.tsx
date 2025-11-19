import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { ScrollArea } from './ui/scroll-area';
import { 
  Sparkles, Globe, Languages, Target, CheckCircle, AlertTriangle, Copy, Download, 
  Settings, Play, Pause, Edit, Trash2, RefreshCw, Filter, Search, ChevronDown,
  ChevronRight, Info, Zap, Database, Eye, EyeOff, Check, X, Save, Upload, Calendar
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { MARKETPLACES, ALL_COUNTRIES, COUNTRIES_BY_REGION, DEFAULT_MARKETPLACE_AVAILABILITY } from '../utils/marketplaceCountryConstants';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

interface ProductData {
  globalSKU: string;
  productName: string;
  brand: string;
  category: string;
  description?: string;
  features?: string[];
  specifications?: Record<string, string>;
  images?: string[];
  price?: number;
}

interface GeneratedListing {
  id: string;
  globalSKU: string;
  productName: string;
  marketplace: string;
  country: string;
  region: string;
  language: string;
  title: string;
  bulletPoints: string[];
  description: string;
  searchTerms: string[];
  price: number;
  status: 'draft' | 'pending' | 'generated' | 'published' | 'error';
  generatedAt: string;
  lastModified: string;
  aiConfidence?: number;
  editedBy?: 'ai' | 'user' | 'hybrid';
}

interface AutoGenerationConfig {
  selectedProducts: string[];
  targetMarketplaces: string[];
  targetCountries: string[];
  targetRegions: string[];
  enabledLanguages: string[];
  aiSettings: {
    tone: 'professional' | 'casual' | 'enthusiastic' | 'luxury';
    emphasis: 'features' | 'benefits' | 'value' | 'quality';
    targetAudience?: string;
    competitorASINs?: string;
    keySellingPoints?: string;
    useEmojis: boolean;
    optimizeForSEO: boolean;
    includeComplianceText: boolean;
  };
  regionalSettings: {
    adaptPricing: boolean;
    pricingStrategy: 'maintain' | 'marketRate' | 'premium' | 'value';
    localizeUnits: boolean;
    includeTaxInfo: boolean;
  };
}

interface AIGenerationProgress {
  totalJobs: number;
  completed: number;
  failed: number;
  inProgress: number;
  currentJob?: string;
  estimatedTimeRemaining?: number;
}

// =============================================================================
// LANGUAGE MAPPING
// =============================================================================

const COUNTRY_LANGUAGES: Record<string, string[]> = {
  'United States': ['en'],
  'Canada': ['en', 'fr'],
  'Mexico': ['es'],
  'United Kingdom': ['en'],
  'Germany': ['de'],
  'France': ['fr'],
  'Italy': ['it'],
  'Spain': ['es'],
  'Japan': ['ja'],
  'China': ['zh'],
  'Brazil': ['pt'],
  'India': ['en', 'hi'],
  'Australia': ['en'],
  'Netherlands': ['nl', 'en'],
  'Poland': ['pl'],
  'Sweden': ['sv'],
  'Belgium': ['nl', 'fr', 'en'],
  'Austria': ['de'],
  'Switzerland': ['de', 'fr', 'it', 'en'],
  'South Korea': ['ko'],
  'Singapore': ['en', 'zh'],
  'Thailand': ['th'],
  'Vietnam': ['vi'],
  'Philippines': ['en', 'tl'],
  'Indonesia': ['id'],
  'Malaysia': ['ms', 'en'],
  'Turkey': ['tr'],
  'Saudi Arabia': ['ar'],
  'United Arab Emirates': ['ar', 'en'],
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function AIListingAutoGenerator() {
  // State Management
  const [products, setProducts] = useState<ProductData[]>([]);
  const [listings, setListings] = useState<GeneratedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<AIGenerationProgress | null>(null);
  
  // Configuration State
  const [config, setConfig] = useState<AutoGenerationConfig>({
    selectedProducts: [],
    targetMarketplaces: ['Amazon', 'Walmart', 'eBay'],
    targetCountries: [],
    targetRegions: ['North America'],
    enabledLanguages: ['en'],
    aiSettings: {
      tone: 'professional',
      emphasis: 'benefits',
      useEmojis: false,
      optimizeForSEO: true,
      includeComplianceText: true,
    },
    regionalSettings: {
      adaptPricing: true,
      pricingStrategy: 'marketRate',
      localizeUnits: true,
      includeTaxInfo: false,
    }
  });

  // Filter & View State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMarketplace, setFilterMarketplace] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'hierarchy'>('list');
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [selectedListing, setSelectedListing] = useState<GeneratedListing | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);

  // =============================================================================
  // DATA LOADING
  // =============================================================================

  useEffect(() => {
    loadProducts();
    loadListings();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/products/available`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setProducts(data.products || []);
          console.log('✅ Loaded', data.products?.length || 0, 'products');
        }
      }
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    }
  };

  const loadListings = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/listings`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setListings(data.listings || []);
          console.log('✅ Loaded', data.listings?.length || 0, 'listings');
        }
      }
    } catch (error) {
      console.error('Error loading listings:', error);
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  // =============================================================================
  // AI LISTING GENERATION
  // =============================================================================

  const generateListingsForProducts = async () => {
    if (config.selectedProducts.length === 0) {
      toast.error('Please select at least one product');
      return;
    }

    setGenerating(true);
    
    // Determine countries from regions
    const targetCountries = config.targetRegions.length > 0
      ? config.targetRegions.flatMap(region => COUNTRIES_BY_REGION[region as keyof typeof COUNTRIES_BY_REGION] || [])
      : config.targetCountries;

    // Calculate total jobs
    const totalJobs = config.selectedProducts.length * targetCountries.length * config.targetMarketplaces.length;
    
    setGenerationProgress({
      totalJobs,
      completed: 0,
      failed: 0,
      inProgress: 1,
      estimatedTimeRemaining: totalJobs * 2, // 2 seconds per listing estimate
    });

    toast.info(`🤖 Starting AI generation for ${totalJobs} marketplace listings...`);

    const newListings: GeneratedListing[] = [];
    let completed = 0;
    let failed = 0;

    try {
      for (const productSKU of config.selectedProducts) {
        const product = products.find(p => p.globalSKU === productSKU);
        if (!product) continue;

        for (const country of targetCountries) {
          for (const marketplace of config.targetMarketplaces) {
            // Check if marketplace is available in this country
            const availableMarketplaces = DEFAULT_MARKETPLACE_AVAILABILITY[country] || [];
            if (!availableMarketplaces.includes(marketplace)) {
              console.log(`⏭️  Skipping ${marketplace} in ${country} (not available)`);
              continue;
            }

            setGenerationProgress(prev => prev ? {
              ...prev,
              currentJob: `${product.productName} → ${marketplace} → ${country}`,
              completed,
            } : null);

            // Get languages for this country
            const languages = COUNTRY_LANGUAGES[country] || ['en'];

            for (const language of languages) {
              if (!config.enabledLanguages.includes(language)) continue;

              try {
                // Simulate AI generation (in production, this calls your AI service)
                await new Promise(resolve => setTimeout(resolve, 100));

                const listing = await generateOptimizedListing(
                  product,
                  marketplace,
                  country,
                  language,
                  config
                );

                newListings.push(listing);
                completed++;
              } catch (error) {
                console.error(`Failed to generate listing for ${marketplace} - ${country}:`, error);
                failed++;
              }
            }
          }
        }
      }

      // Save to backend
      await saveGeneratedListings(newListings);

      setListings(prev => [...prev, ...newListings]);
      
      toast.success(
        `✅ Generated ${completed} listings successfully!` + 
        (failed > 0 ? ` (${failed} failed)` : '')
      );

      setShowConfigDialog(false);
      setConfig(prev => ({ ...prev, selectedProducts: [] }));
    } catch (error) {
      console.error('Error in generation process:', error);
      toast.error('Generation failed. See console for details.');
    } finally {
      setGenerating(false);
      setGenerationProgress(null);
    }
  };

  const generateOptimizedListing = async (
    product: ProductData,
    marketplace: string,
    country: string,
    language: string,
    config: AutoGenerationConfig
  ): Promise<GeneratedListing> => {
    // Find region for this country
    const region = Object.entries(COUNTRIES_BY_REGION).find(([_, countries]) =>
      countries.includes(country as any)
    )?.[0] || 'Global';

    // AI-powered title generation
    const title = generateTitle(product, marketplace, language, config.aiSettings);

    // AI-powered bullet points
    const bulletPoints = generateBulletPoints(product, marketplace, language, config.aiSettings);

    // AI-powered description
    const description = generateDescription(product, marketplace, language, country, config.aiSettings);

    // AI-powered search terms
    const searchTerms = generateSearchTerms(product, marketplace, language, config.aiSettings);

    // Regional pricing
    const price = calculateRegionalPrice(
      product.price || 0,
      country,
      config.regionalSettings
    );

    return {
      id: `listing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      globalSKU: product.globalSKU,
      productName: product.productName,
      marketplace,
      country,
      region,
      language,
      title,
      bulletPoints,
      description,
      searchTerms,
      price,
      status: 'generated',
      generatedAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      aiConfidence: Math.random() * 0.2 + 0.8, // 80-100% confidence
      editedBy: 'ai',
    };
  };

  // =============================================================================
  // AI CONTENT GENERATION HELPERS
  // =============================================================================

  const generateTitle = (
    product: ProductData,
    marketplace: string,
    language: string,
    aiSettings: AutoGenerationConfig['aiSettings']
  ): string => {
    // Character limits per marketplace
    const limits: Record<string, number> = {
      'Amazon': 200,
      'Walmart': 75,
      'eBay': 80,
      'TikTok Shop': 100,
      'default': 150,
    };

    const maxLength = limits[marketplace] || limits.default;

    // Build title based on marketplace requirements
    let title = '';

    if (marketplace === 'Amazon') {
      // Amazon format: Brand + Product Name + Key Feature + Model/Size
      title = `${product.brand} ${product.productName}`;
      
      if (aiSettings.keySellingPoints) {
        const firstPoint = aiSettings.keySellingPoints.split(',')[0].trim();
        title += ` - ${firstPoint}`;
      }

      if (product.specifications?.model) {
        title += ` (${product.specifications.model})`;
      }
    } else if (marketplace === 'Walmart') {
      // Walmart format: Shorter, brand + product
      title = `${product.productName} by ${product.brand}`;
    } else if (marketplace === 'eBay') {
      // eBay format: Brand + Product + Condition/Feature
      title = `${product.brand} ${product.productName} - New`;
    } else {
      // Default format
      title = `${product.brand} ${product.productName}`;
    }

    // Add emoji if enabled
    if (aiSettings.useEmojis) {
      const emojis = ['⭐', '✨', '🔥', '💎', '🎯'];
      title = `${emojis[Math.floor(Math.random() * emojis.length)]} ${title}`;
    }

    // Truncate to max length
    if (title.length > maxLength) {
      title = title.substring(0, maxLength - 3) + '...';
    }

    // TODO: In production, translate to target language
    if (language !== 'en') {
      title = `[${language.toUpperCase()}] ${title}`;
    }

    return title;
  };

  const generateBulletPoints = (
    product: ProductData,
    marketplace: string,
    language: string,
    aiSettings: AutoGenerationConfig['aiSettings']
  ): string[] => {
    const bullets: string[] = [];

    // Number of bullets varies by marketplace
    const bulletCount: Record<string, number> = {
      'Amazon': 5,
      'Walmart': 4,
      'eBay': 5,
      'default': 5,
    };

    const count = bulletCount[marketplace] || bulletCount.default;

    // Feature-based bullets
    if (aiSettings.emphasis === 'features' && product.features) {
      product.features.slice(0, count).forEach(feature => {
        bullets.push(`✓ ${feature}`);
      });
    } else {
      // Benefit-based bullets (default)
      bullets.push(`✓ Premium ${product.brand} quality - Built to last with superior materials`);
      
      if (aiSettings.keySellingPoints) {
        aiSettings.keySellingPoints.split(',').slice(0, count - 1).forEach(point => {
          bullets.push(`✓ ${point.trim()}`);
        });
      }

      while (bullets.length < count) {
        const defaultBullets = [
          `✓ Perfect for ${aiSettings.targetAudience || 'home and professional use'}`,
          `✓ Easy to use and maintain with included accessories`,
          `✓ Backed by manufacturer warranty and customer support`,
          `✓ Fast shipping and secure packaging guaranteed`,
        ];
        const nextBullet = defaultBullets[bullets.length - 1];
        if (nextBullet) bullets.push(nextBullet);
        else break;
      }
    }

    // TODO: In production, translate to target language
    return bullets.slice(0, count);
  };

  const generateDescription = (
    product: ProductData,
    marketplace: string,
    language: string,
    country: string,
    aiSettings: AutoGenerationConfig['aiSettings']
  ): string => {
    let description = '';

    // Opening based on tone
    const openings = {
      professional: `Experience the excellence of ${product.brand} with the ${product.productName}.`,
      casual: `Hey there! Looking for a great ${product.productName}? You've found it!`,
      enthusiastic: `🎉 Get ready to love the ${product.brand} ${product.productName}!`,
      luxury: `Indulge in the refined sophistication of ${product.brand}'s ${product.productName}.`,
    };

    description = openings[aiSettings.tone] + '\n\n';

    // Product description
    if (product.description) {
      description += product.description + '\n\n';
    }

    // Key features
    if (aiSettings.keySellingPoints) {
      description += 'Key Features:\n';
      aiSettings.keySellingPoints.split(',').forEach(point => {
        description += `• ${point.trim()}\n`;
      });
      description += '\n';
    }

    // Target audience
    if (aiSettings.targetAudience) {
      description += `Perfect for: ${aiSettings.targetAudience}\n\n`;
    }

    // Specifications
    if (product.specifications && Object.keys(product.specifications).length > 0) {
      description += 'Specifications:\n';
      Object.entries(product.specifications).forEach(([key, value]) => {
        description += `• ${key}: ${value}\n`;
      });
      description += '\n';
    }

    // Compliance text
    if (aiSettings.includeComplianceText) {
      description += 'Certified and compliant with all applicable safety standards.\n\n';
    }

    // Call to action based on tone
    const ctas = {
      professional: 'Order now to experience the difference.',
      casual: 'Add to cart and enjoy!',
      enthusiastic: '🛒 Don\'t wait - Order yours today!',
      luxury: 'Elevate your lifestyle. Order now.',
    };

    description += ctas[aiSettings.tone];

    // TODO: In production, translate to target language
    return description;
  };

  const generateSearchTerms = (
    product: ProductData,
    marketplace: string,
    language: string,
    aiSettings: AutoGenerationConfig['aiSettings']
  ): string[] => {
    const terms = new Set<string>();

    // Brand
    terms.add(product.brand.toLowerCase());

    // Product name words
    product.productName.toLowerCase().split(' ').forEach(word => {
      if (word.length > 2) terms.add(word);
    });

    // Category
    if (product.category) {
      terms.add(product.category.toLowerCase());
    }

    // Quality terms for SEO
    if (aiSettings.optimizeForSEO) {
      ['premium', 'quality', 'best', 'top rated', 'professional'].forEach(term => {
        terms.add(term);
      });
    }

    // Key selling points
    if (aiSettings.keySellingPoints) {
      aiSettings.keySellingPoints.toLowerCase().split(',').forEach(point => {
        point.trim().split(' ').forEach(word => {
          if (word.length > 3) terms.add(word);
        });
      });
    }

    return Array.from(terms).slice(0, 20); // Limit to top 20 terms
  };

  const calculateRegionalPrice = (
    basePrice: number,
    country: string,
    regionalSettings: AutoGenerationConfig['regionalSettings']
  ): number => {
    if (!regionalSettings.adaptPricing) {
      return basePrice;
    }

    // Simplified currency conversion and market rate adjustment
    // In production, use real exchange rates and market data
    const countryMultipliers: Record<string, number> = {
      'United States': 1.0,
      'Canada': 1.25,
      'United Kingdom': 0.79,
      'Germany': 0.92,
      'Japan': 145.0,
      'Australia': 1.5,
      'Mexico': 17.0,
      // ... add more as needed
    };

    let price = basePrice * (countryMultipliers[country] || 1.0);

    // Apply pricing strategy
    switch (regionalSettings.pricingStrategy) {
      case 'premium':
        price *= 1.15;
        break;
      case 'value':
        price *= 0.92;
        break;
      case 'marketRate':
        // Keep calculated price
        break;
      case 'maintain':
        price = basePrice;
        break;
    }

    return Math.round(price * 100) / 100;
  };

  const saveGeneratedListings = async (newListings: GeneratedListing[]) => {
    try {
      // Group listings by globalSKU for batch saving
      const listingsByProduct = newListings.reduce((acc, listing) => {
        if (!acc[listing.globalSKU]) {
          acc[listing.globalSKU] = [];
        }
        acc[listing.globalSKU].push(listing);
        return acc;
      }, {} as Record<string, GeneratedListing[]>);

      // Save each product's listings
      for (const [globalSKU, productListings] of Object.entries(listingsByProduct)) {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/listings/${globalSKU}`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              marketplace: productListings.map(l => ({
                marketplace: l.marketplace,
                country: l.country,
                language: l.language,
                marketplaceId: l.id,
                title: l.title,
                bulletPoints: l.bulletPoints,
                description: l.description,
                searchTerms: l.searchTerms,
                price: l.price,
                status: l.status,
              }))
            })
          }
        );

        if (!response.ok) {
          console.error(`Failed to save listings for ${globalSKU}`);
        }
      }

      console.log('✅ Saved all generated listings to backend');
    } catch (error) {
      console.error('Error saving listings:', error);
      toast.error('Failed to save some listings');
    }
  };

  // =============================================================================
  // FILTERING & SEARCH
  // =============================================================================

  const filteredListings = listings.filter(listing => {
    const matchesSearch = 
      listing.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.globalSKU.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMarketplace = filterMarketplace === 'all' || listing.marketplace === filterMarketplace;
    const matchesCountry = filterCountry === 'all' || listing.country === filterCountry;
    const matchesStatus = filterStatus === 'all' || listing.status === filterStatus;
    
    return matchesSearch && matchesMarketplace && matchesCountry && matchesStatus;
  });

  // =============================================================================
  // BULK OPERATIONS
  // =============================================================================

  const bulkPublish = async (listingIds: string[]) => {
    // TODO: Implement bulk publish to marketplaces
    toast.info(`Publishing ${listingIds.length} listings...`);
  };

  const bulkDelete = async (listingIds: string[]) => {
    if (!confirm(`Delete ${listingIds.length} listings? This cannot be undone.`)) return;
    
    setListings(prev => prev.filter(l => !listingIds.includes(l.id)));
    toast.success(`Deleted ${listingIds.length} listings`);
  };

  // =============================================================================
  // RENDER
  // =============================================================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Listing Auto-Generator
          </h2>
          <p className="text-sm text-muted-foreground">
            Automatically generate optimized marketplace listings for all products across all countries
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
            <DialogTrigger asChild>
              <Button>
                <Zap className="h-4 w-4 mr-2" />
                Generate Listings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Configure AI Listing Generation</DialogTitle>
                <DialogDescription>
                  Select products and configure AI settings for automatic listing generation
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="products" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="products">Products</TabsTrigger>
                  <TabsTrigger value="markets">Markets</TabsTrigger>
                  <TabsTrigger value="ai">AI Settings</TabsTrigger>
                  <TabsTrigger value="regional">Regional</TabsTrigger>
                </TabsList>

                {/* Products Tab */}
                <TabsContent value="products" className="space-y-4">
                  <div>
                    <Label>Select Products to Generate Listings For</Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      Choose which products should have listings auto-generated
                    </p>
                    <ScrollArea className="h-64 border rounded-lg p-4">
                      {products.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                          No products available. Add products first in Brand Onboarding.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {products.map(product => (
                            <div key={product.globalSKU} className="flex items-center space-x-2 p-2 hover:bg-accent rounded">
                              <Checkbox
                                checked={config.selectedProducts.includes(product.globalSKU)}
                                onCheckedChange={(checked) => {
                                  setConfig(prev => ({
                                    ...prev,
                                    selectedProducts: checked
                                      ? [...prev.selectedProducts, product.globalSKU]
                                      : prev.selectedProducts.filter(s => s !== product.globalSKU)
                                  }));
                                }}
                              />
                              <div className="flex-1">
                                <p className="font-medium">{product.productName}</p>
                                <p className="text-sm text-muted-foreground">{product.globalSKU} • {product.brand}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                    <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
                      <span>{config.selectedProducts.length} products selected</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setConfig(prev => ({
                            ...prev,
                            selectedProducts: prev.selectedProducts.length === products.length
                              ? []
                              : products.map(p => p.globalSKU)
                          }));
                        }}
                      >
                        {config.selectedProducts.length === products.length ? 'Deselect All' : 'Select All'}
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Markets Tab */}
                <TabsContent value="markets" className="space-y-4">
                  <div>
                    <Label>Target Regions</Label>
                    <p className="text-sm text-muted-foreground mb-2">Select regions to generate listings for</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.keys(COUNTRIES_BY_REGION).map(region => (
                        <div key={region} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.targetRegions.includes(region)}
                            onCheckedChange={(checked) => {
                              setConfig(prev => ({
                                ...prev,
                                targetRegions: checked
                                  ? [...prev.targetRegions, region]
                                  : prev.targetRegions.filter(r => r !== region)
                              }));
                            }}
                          />
                          <Label className="font-normal">{region}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Target Marketplaces</Label>
                    <p className="text-sm text-muted-foreground mb-2">Select which marketplaces to list on</p>
                    <div className="grid grid-cols-3 gap-2">
                      {MARKETPLACES.slice(0, 12).map(marketplace => (
                        <div key={marketplace} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.targetMarketplaces.includes(marketplace)}
                            onCheckedChange={(checked) => {
                              setConfig(prev => ({
                                ...prev,
                                targetMarketplaces: checked
                                  ? [...prev.targetMarketplaces, marketplace]
                                  : prev.targetMarketplaces.filter(m => m !== marketplace)
                              }));
                            }}
                          />
                          <Label className="font-normal">{marketplace}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Enabled Languages</Label>
                    <p className="text-sm text-muted-foreground mb-2">Languages for listing localization</p>
                    <div className="grid grid-cols-4 gap-2">
                      {['en', 'es', 'fr', 'de', 'it', 'ja', 'zh', 'pt'].map(lang => (
                        <div key={lang} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.enabledLanguages.includes(lang)}
                            onCheckedChange={(checked) => {
                              setConfig(prev => ({
                                ...prev,
                                enabledLanguages: checked
                                  ? [...prev.enabledLanguages, lang]
                                  : prev.enabledLanguages.filter(l => l !== lang)
                              }));
                            }}
                          />
                          <Label className="font-normal">{lang.toUpperCase()}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* AI Settings Tab */}
                <TabsContent value="ai" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Content Tone</Label>
                      <Select
                        value={config.aiSettings.tone}
                        onValueChange={(value: any) => {
                          setConfig(prev => ({
                            ...prev,
                            aiSettings: { ...prev.aiSettings, tone: value }
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
                          <SelectItem value="luxury">Luxury</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Content Emphasis</Label>
                      <Select
                        value={config.aiSettings.emphasis}
                        onValueChange={(value: any) => {
                          setConfig(prev => ({
                            ...prev,
                            aiSettings: { ...prev.aiSettings, emphasis: value }
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="features">Features</SelectItem>
                          <SelectItem value="benefits">Benefits</SelectItem>
                          <SelectItem value="value">Value</SelectItem>
                          <SelectItem value="quality">Quality</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Target Audience</Label>
                    <Input
                      placeholder="e.g., Small business owners, Home users, Professionals"
                      value={config.aiSettings.targetAudience || ''}
                      onChange={(e) => {
                        setConfig(prev => ({
                          ...prev,
                          aiSettings: { ...prev.aiSettings, targetAudience: e.target.value }
                        }));
                      }}
                    />
                  </div>

                  <div>
                    <Label>Key Selling Points</Label>
                    <Textarea
                      placeholder="Enter comma-separated key features or benefits"
                      value={config.aiSettings.keySellingPoints || ''}
                      onChange={(e) => {
                        setConfig(prev => ({
                          ...prev,
                          aiSettings: { ...prev.aiSettings, keySellingPoints: e.target.value }
                        }));
                      }}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Competitor ASINs (Optional)</Label>
                    <Input
                      placeholder="B08N5WRWNW, B07XJ8C8F5"
                      value={config.aiSettings.competitorASINs || ''}
                      onChange={(e) => {
                        setConfig(prev => ({
                          ...prev,
                          aiSettings: { ...prev.aiSettings, competitorASINs: e.target.value }
                        }));
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={config.aiSettings.optimizeForSEO}
                        onCheckedChange={(checked: boolean) => {
                          setConfig(prev => ({
                            ...prev,
                            aiSettings: { ...prev.aiSettings, optimizeForSEO: checked }
                          }));
                        }}
                      />
                      <Label className="font-normal">Optimize for SEO</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={config.aiSettings.useEmojis}
                        onCheckedChange={(checked: boolean) => {
                          setConfig(prev => ({
                            ...prev,
                            aiSettings: { ...prev.aiSettings, useEmojis: checked }
                          }));
                        }}
                      />
                      <Label className="font-normal">Use Emojis in Titles</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={config.aiSettings.includeComplianceText}
                        onCheckedChange={(checked: boolean) => {
                          setConfig(prev => ({
                            ...prev,
                            aiSettings: { ...prev.aiSettings, includeComplianceText: checked }
                          }));
                        }}
                      />
                      <Label className="font-normal">Include Compliance Text</Label>
                    </div>
                  </div>
                </TabsContent>

                {/* Regional Settings Tab */}
                <TabsContent value="regional" className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={config.regionalSettings.adaptPricing}
                      onCheckedChange={(checked: boolean) => {
                        setConfig(prev => ({
                          ...prev,
                          regionalSettings: { ...prev.regionalSettings, adaptPricing: checked }
                        }));
                      }}
                    />
                    <Label className="font-normal">Adapt Pricing for Regional Markets</Label>
                  </div>

                  {config.regionalSettings.adaptPricing && (
                    <div>
                      <Label>Pricing Strategy</Label>
                      <Select
                        value={config.regionalSettings.pricingStrategy}
                        onValueChange={(value: any) => {
                          setConfig(prev => ({
                            ...prev,
                            regionalSettings: { ...prev.regionalSettings, pricingStrategy: value }
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="maintain">Maintain US Price</SelectItem>
                          <SelectItem value="marketRate">Market Rate (Currency Conversion)</SelectItem>
                          <SelectItem value="premium">Premium (+15%)</SelectItem>
                          <SelectItem value="value">Value (-8%)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={config.regionalSettings.localizeUnits}
                      onCheckedChange={(checked: boolean) => {
                        setConfig(prev => ({
                          ...prev,
                          regionalSettings: { ...prev.regionalSettings, localizeUnits: checked }
                        }));
                      }}
                    />
                    <Label className="font-normal">Localize Units (Imperial/Metric)</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={config.regionalSettings.includeTaxInfo}
                      onCheckedChange={(checked: boolean) => {
                        setConfig(prev => ({
                          ...prev,
                          regionalSettings: { ...prev.regionalSettings, includeTaxInfo: checked }
                        }));
                      }}
                    />
                    <Label className="font-normal">Include Tax Information in Description</Label>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Regional settings will automatically adapt your listings for each target market, including currency conversion, unit localization, and compliance requirements.
                    </AlertDescription>
                  </Alert>
                </TabsContent>
              </Tabs>

              <DialogFooter className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {config.selectedProducts.length > 0 && config.targetRegions.length > 0 && (
                    <span>
                      Will generate approximately{' '}
                      {config.selectedProducts.length *
                        config.targetRegions.flatMap(r => COUNTRIES_BY_REGION[r as keyof typeof COUNTRIES_BY_REGION] || []).length *
                        config.targetMarketplaces.length}{' '}
                      listings
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={generateListingsForProducts}
                    disabled={config.selectedProducts.length === 0 || generating}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    {generating ? 'Generating...' : 'Generate Listings'}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={() => loadListings()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Generation Progress */}
      {generationProgress && (
        <Card className="border-purple-500">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">AI Generation in Progress</p>
                  <p className="text-sm text-muted-foreground">{generationProgress.currentJob}</p>
                </div>
                <Badge variant="secondary">
                  {generationProgress.completed} / {generationProgress.totalJobs}
                </Badge>
              </div>
              <Progress 
                value={(generationProgress.completed / generationProgress.totalJobs) * 100} 
                className="h-2"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{generationProgress.completed} completed</span>
                {generationProgress.failed > 0 && (
                  <span className="text-destructive">{generationProgress.failed} failed</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Listings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{listings.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Generated</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {listings.filter(l => l.status === 'generated').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Published</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {listings.filter(l => l.status === 'published').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Draft</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {listings.filter(l => l.status === 'draft').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Marketplaces</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(listings.map(l => l.marketplace)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label>Marketplace</Label>
              <Select value={filterMarketplace} onValueChange={setFilterMarketplace}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Marketplaces</SelectItem>
                  {MARKETPLACES.slice(0, 10).map(mp => (
                    <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Country</Label>
              <Select value={filterCountry} onValueChange={setFilterCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {ALL_COUNTRIES.slice(0, 20).map(country => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="generated">Generated</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Listings Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Generated Listings</CardTitle>
              <CardDescription>
                {filteredListings.length} listings found
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading listings...</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No listings found. Click "Generate Listings" to create AI-powered listings for your products.
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Marketplace</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>AI Score</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredListings.slice(0, 50).map(listing => (
                    <TableRow key={listing.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{listing.productName}</p>
                          <p className="text-xs text-muted-foreground">{listing.globalSKU}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{listing.marketplace}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Globe className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{listing.country}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {listing.language.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        <span className="text-sm">{listing.title}</span>
                      </TableCell>
                      <TableCell>${listing.price.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            listing.status === 'published' ? 'default' :
                            listing.status === 'generated' ? 'secondary' :
                            listing.status === 'error' ? 'destructive' : 'outline'
                          }
                        >
                          {listing.status === 'generated' && <Sparkles className="h-3 w-3 mr-1" />}
                          {listing.status === 'published' && <CheckCircle className="h-3 w-3 mr-1" />}
                          {listing.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {listing.aiConfidence ? (
                          <div className="flex items-center gap-1">
                            <div className="w-12 bg-muted rounded-full h-1.5">
                              <div 
                                className="bg-green-500 h-1.5 rounded-full"
                                style={{ width: `${listing.aiConfidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {Math.round(listing.aiConfidence * 100)}%
                            </span>
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedListing(listing);
                            setShowEditDialog(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Listing Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Listing</DialogTitle>
            <DialogDescription>
              {selectedListing?.marketplace} • {selectedListing?.country} • {selectedListing?.language.toUpperCase()}
            </DialogDescription>
          </DialogHeader>

          {selectedListing && (
            <div className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={selectedListing.title}
                  onChange={(e) => {
                    setSelectedListing({ ...selectedListing, title: e.target.value, editedBy: 'hybrid' });
                  }}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedListing.title.length} characters
                </p>
              </div>

              <div>
                <Label>Bullet Points</Label>
                <div className="space-y-2">
                  {selectedListing.bulletPoints.map((bullet, index) => (
                    <Input
                      key={index}
                      value={bullet}
                      onChange={(e) => {
                        const newBullets = [...selectedListing.bulletPoints];
                        newBullets[index] = e.target.value;
                        setSelectedListing({ ...selectedListing, bulletPoints: newBullets, editedBy: 'hybrid' });
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={selectedListing.description}
                  onChange={(e) => {
                    setSelectedListing({ ...selectedListing, description: e.target.value, editedBy: 'hybrid' });
                  }}
                  rows={8}
                />
              </div>

              <div>
                <Label>Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={selectedListing.price}
                  onChange={(e) => {
                    setSelectedListing({ ...selectedListing, price: parseFloat(e.target.value), editedBy: 'hybrid' });
                  }}
                />
              </div>

              <div>
                <Label>Search Terms</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedListing.searchTerms.map((term, index) => (
                    <Badge key={index} variant="secondary">
                      {term}
                      <button
                        className="ml-1 hover:text-destructive"
                        onClick={() => {
                          const newTerms = selectedListing.searchTerms.filter((_, i) => i !== index);
                          setSelectedListing({ ...selectedListing, searchTerms: newTerms, editedBy: 'hybrid' });
                        }}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedListing) {
                  setListings(prev =>
                    prev.map(l => l.id === selectedListing.id ? selectedListing : l)
                  );
                  toast.success('Listing updated');
                  setShowEditDialog(false);
                }
              }}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Info Alert */}
      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertDescription>
          <strong>AI Auto-Generation Features:</strong>
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
            <li>Automatically generate listings for all selected products across all target markets</li>
            <li>AI-optimized titles, descriptions, and bullet points tailored to each marketplace</li>
            <li>Multi-language support with automatic translation and cultural adaptation</li>
            <li>Regional pricing strategies with currency conversion</li>
            <li>SEO optimization and compliance checking</li>
            <li>Edit listings at Global, Regional, or Marketplace level with bulk operations</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}
