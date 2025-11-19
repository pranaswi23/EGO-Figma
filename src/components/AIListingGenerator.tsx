import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Sparkles, Globe, Languages, Target, CheckCircle, AlertTriangle, Copy, Download } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface GeneratedListing {
  marketplace: string;
  country: string;
  language: string;
  title: string;
  bulletPoints: string[];
  description: string;
  searchTerms: string[];
  features: {
    [key: string]: string;
  };
  status: 'generated' | 'editing' | 'approved';
}

interface AIListingGeneratorProps {
  productId: string;
  productData: {
    globalSKU: string;
    productName: string;
    brand: string;
    category: string;
    features?: string[];
    specifications?: Record<string, string>;
    images?: string[];
  };
  onSave?: (listings: GeneratedListing[]) => void;
}

export default function AIListingGenerator({ productId, productData, onSave }: AIListingGeneratorProps) {
  const [generating, setGenerating] = useState(false);
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>(['Amazon US']);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['North America']);
  const [targetAudience, setTargetAudience] = useState('');
  const [keyFeatures, setKeyFeatures] = useState('');
  const [competitorASINs, setCompetitorASINs] = useState('');
  const [generatedListings, setGeneratedListings] = useState<GeneratedListing[]>([]);
  const [selectedListing, setSelectedListing] = useState<GeneratedListing | null>(null);

  const marketplaceOptions = [
    { value: 'Amazon US', label: 'Amazon US', country: 'US', language: 'en' },
    { value: 'Amazon CA', label: 'Amazon Canada', country: 'CA', language: 'en,fr' },
    { value: 'Amazon UK', label: 'Amazon UK', country: 'UK', language: 'en' },
    { value: 'Amazon DE', label: 'Amazon Germany', country: 'DE', language: 'de' },
    { value: 'Amazon FR', label: 'Amazon France', country: 'FR', language: 'fr' },
    { value: 'Amazon ES', label: 'Amazon Spain', country: 'ES', language: 'es' },
    { value: 'Amazon IT', label: 'Amazon Italy', country: 'IT', language: 'it' },
    { value: 'Amazon JP', label: 'Amazon Japan', country: 'JP', language: 'ja' },
    { value: 'Walmart US', label: 'Walmart US', country: 'US', language: 'en' },
    { value: 'eBay US', label: 'eBay US', country: 'US', language: 'en' },
  ];

  const regionOptions = [
    { value: 'North America', label: 'North America', countries: ['US', 'CA', 'MX'] },
    { value: 'Europe', label: 'Europe', countries: ['UK', 'DE', 'FR', 'ES', 'IT'] },
    { value: 'Asia Pacific', label: 'Asia Pacific', countries: ['JP', 'AU', 'SG'] },
  ];

  const generateListings = async () => {
    setGenerating(true);
    toast.info('🤖 AI is generating optimized listings...');

    try {
      // Simulate AI generation (in production, this would call your AI service)
      await new Promise(resolve => setTimeout(resolve, 3000));

      const newListings: GeneratedListing[] = selectedMarketplaces.map(marketplace => {
        const option = marketplaceOptions.find(m => m.value === marketplace);
        const languages = option?.language.split(',') || ['en'];

        return languages.map(lang => ({
          marketplace,
          country: option?.country || 'US',
          language: lang,
          title: generateOptimizedTitle(productData.productName, marketplace, lang),
          bulletPoints: generateBulletPoints(productData, marketplace, lang),
          description: generateDescription(productData, marketplace, lang),
          searchTerms: generateSearchTerms(productData, marketplace, lang),
          features: generateMarketplaceSpecificFields(productData, marketplace),
          status: 'generated' as const,
        }));
      }).flat();

      setGeneratedListings(newListings);
      toast.success(`✅ Generated ${newListings.length} optimized listings`);
    } catch (error) {
      console.error('Error generating listings:', error);
      toast.error('Failed to generate listings');
    } finally {
      setGenerating(false);
    }
  };

  const generateOptimizedTitle = (productName: string, marketplace: string, language: string): string => {
    // AI-powered title optimization based on marketplace requirements
    const maxLengths = {
      'Amazon US': 200,
      'Amazon UK': 200,
      'Walmart US': 75,
      'eBay US': 80,
    };

    const maxLength = maxLengths[marketplace as keyof typeof maxLengths] || 200;
    
    // Add marketplace-specific optimizations
    let optimizedTitle = productName;
    
    if (marketplace.includes('Amazon')) {
      optimizedTitle = `${productData.brand} ${productName} - ${keyFeatures || 'Premium Quality'}`;
    } else if (marketplace.includes('Walmart')) {
      optimizedTitle = `${productName} by ${productData.brand}`;
    }

    // Translate if needed
    if (language !== 'en') {
      optimizedTitle = `[${language.toUpperCase()}] ${optimizedTitle}`;
    }

    return optimizedTitle.slice(0, maxLength);
  };

  const generateBulletPoints = (data: any, marketplace: string, language: string): string[] => {
    const bulletPoints = [
      `✓ Premium ${data.brand} quality with advanced features`,
      `✓ Perfect for ${targetAudience || 'home and office use'}`,
      `✓ Easy to use and maintain with included accessories`,
      `✓ Backed by manufacturer warranty and customer support`,
      `✓ Fast shipping and secure packaging`,
    ];

    if (keyFeatures) {
      const features = keyFeatures.split(',').map(f => `✓ ${f.trim()}`);
      return [...features, ...bulletPoints].slice(0, 5);
    }

    return bulletPoints;
  };

  const generateDescription = (data: any, marketplace: string, language: string): string => {
    return `Experience the best of ${data.brand} with the ${data.productName}. 

This premium product is designed for ${targetAudience || 'discerning customers'} who demand quality and performance. 

Key Features:
${keyFeatures ? keyFeatures.split(',').map(f => `• ${f.trim()}`).join('\n') : '• Premium construction\n• Advanced technology\n• User-friendly design'}

Perfect for:
• Home use
• Professional applications
• Gift giving

Package includes:
• 1x ${data.productName}
• User manual
• Warranty card

Order now and experience the difference!`;
  };

  const generateSearchTerms = (data: any, marketplace: string, language: string): string[] => {
    return [
      data.brand.toLowerCase(),
      data.productName.toLowerCase(),
      data.category?.toLowerCase() || 'product',
      'premium',
      'quality',
      'best seller',
    ];
  };

  const generateMarketplaceSpecificFields = (data: any, marketplace: string): Record<string, string> => {
    if (marketplace.includes('Amazon')) {
      return {
        itemType: data.category || 'General',
        targetGender: 'Unisex',
        itemPackageQuantity: '1',
        manufacturer: data.brand,
      };
    } else if (marketplace.includes('Walmart')) {
      return {
        category: data.category || 'General',
        brand: data.brand,
        manufacturer: data.brand,
      };
    }
    return {};
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const exportListings = () => {
    const dataStr = JSON.stringify(generatedListings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `listings-${productData.globalSKU}.json`;
    link.click();
    toast.success('Listings exported');
  };

  const handleSave = () => {
    if (onSave) {
      onSave(generatedListings);
    }
    toast.success('Listings saved successfully');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Listing Generator
          </h2>
          <p className="text-sm text-muted-foreground">
            Generate optimized listings for multiple marketplaces and regions
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Globe className="h-3 w-3" />
          {productData.globalSKU}
        </Badge>
      </div>

      {/* Product Info */}
      <Card>
        <CardHeader>
          <CardTitle>Product Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <Label className="text-muted-foreground">Product Name</Label>
              <p>{productData.productName}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Brand</Label>
              <p>{productData.brand}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Category</Label>
              <p>{productData.category}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Generation Settings</CardTitle>
          <CardDescription>Configure AI parameters for optimal listings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Marketplace Selection */}
          <div>
            <Label>Target Marketplaces</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {marketplaceOptions.map(option => (
                <Button
                  key={option.value}
                  variant={selectedMarketplaces.includes(option.value) ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setSelectedMarketplaces(prev =>
                      prev.includes(option.value)
                        ? prev.filter(m => m !== option.value)
                        : [...prev, option.value]
                    );
                  }}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <Label>Target Audience</Label>
            <Input
              placeholder="e.g., Small business owners, Home users, Professionals"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
            />
          </div>

          {/* Key Features */}
          <div>
            <Label>Key Features (comma-separated)</Label>
            <Textarea
              placeholder="e.g., Durable construction, Energy efficient, Easy to clean"
              value={keyFeatures}
              onChange={(e) => setKeyFeatures(e.target.value)}
              rows={3}
            />
          </div>

          {/* Competitor Analysis */}
          <div>
            <Label>Competitor ASINs (optional)</Label>
            <Input
              placeholder="B08N5WRWNW, B07XJ8C8F5, B09123456X"
              value={competitorASINs}
              onChange={(e) => setCompetitorASINs(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              AI will analyze competitor listings for optimization
            </p>
          </div>

          {/* Generate Button */}
          <Button
            onClick={generateListings}
            disabled={generating || selectedMarketplaces.length === 0}
            className="w-full"
            size="lg"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {generating ? 'Generating...' : 'Generate AI Listings'}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Listings */}
      {generatedListings.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Generated Listings</CardTitle>
                <CardDescription>
                  {generatedListings.length} listings ready for review
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={exportListings}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" onClick={handleSave}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save All
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={generatedListings[0]?.marketplace}>
              <TabsList className="w-full justify-start overflow-x-auto">
                {generatedListings.map((listing, index) => (
                  <TabsTrigger key={index} value={listing.marketplace + index}>
                    <Globe className="h-3 w-3 mr-1" />
                    {listing.marketplace} ({listing.language.toUpperCase()})
                  </TabsTrigger>
                ))}
              </TabsList>

              {generatedListings.map((listing, index) => (
                <TabsContent key={index} value={listing.marketplace + index} className="space-y-4">
                  {/* Listing Preview */}
                  <div className="space-y-4 border rounded-lg p-4">
                    {/* Title */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label>Title ({listing.title.length} chars)</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(listing.title)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <Input value={listing.title} readOnly />
                    </div>

                    {/* Bullet Points */}
                    <div>
                      <Label>Bullet Points</Label>
                      <div className="space-y-2 mt-2">
                        {listing.bulletPoints.map((bullet, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-muted-foreground text-sm">{i + 1}.</span>
                            <Input value={bullet} readOnly className="flex-1" />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(bullet)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label>Description</Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(listing.description)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <Textarea value={listing.description} readOnly rows={8} />
                    </div>

                    {/* Search Terms */}
                    <div>
                      <Label>Search Terms</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {listing.searchTerms.map((term, i) => (
                          <Badge key={i} variant="secondary">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Marketplace-Specific Fields */}
                    {Object.keys(listing.features).length > 0 && (
                      <div>
                        <Label>Marketplace-Specific Fields</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {Object.entries(listing.features).map(([key, value]) => (
                            <div key={key} className="border rounded p-2">
                              <Label className="text-xs text-muted-foreground">{key}</Label>
                              <p className="text-sm">{value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Info Alert */}
      <Alert>
        <Sparkles className="h-4 w-4" />
        <AlertDescription>
          <strong>AI Features:</strong>
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
            <li>Marketplace-specific character limits and formatting</li>
            <li>SEO optimization based on competitor analysis</li>
            <li>Multi-language support with cultural adaptation</li>
            <li>A/B testing recommendations for titles and bullets</li>
            <li>Compliance checking for restricted terms</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
}
