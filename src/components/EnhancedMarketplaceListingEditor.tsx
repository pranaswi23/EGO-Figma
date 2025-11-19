import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import {
  Globe, Languages, Copy, Save, Sparkles, Eye, Code, AlertTriangle,
  CheckCircle, XCircle, ArrowDown, ArrowRight, Package, DollarSign
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface RegionalListing {
  region: string;
  countries: string[];
  title: string;
  bulletPoints: string[];
  description: string;
  searchTerms: string[];
  inheritFromGlobal: boolean;
}

interface MarketplaceListing {
  marketplace: string;
  country: string;
  language: string;
  marketplaceId: string; // ASIN, Item ID, etc.
  title: string;
  bulletPoints: string[];
  description: string;
  searchTerms: string[];
  price: number;
  fulfillmentType: 'FBA' | 'FBM' | 'WFS' | 'SFP';
  sku: string;
  quantity: number;
  status: 'draft' | 'pending' | 'published' | 'error';
  inheritFromRegional: boolean;
  customFields: Record<string, any>;
}

interface EnhancedMarketplaceListingEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  globalSKU: string;
  productData: {
    productName: string;
    brand: string;
    category: string;
    globalTitle?: string;
    globalDescription?: string;
  };
  onSave: (regionalListings: RegionalListing[], marketplaceListings: MarketplaceListing[]) => void;
}

export default function EnhancedMarketplaceListingEditor({
  open,
  onOpenChange,
  globalSKU,
  productData,
  onSave
}: EnhancedMarketplaceListingEditorProps) {
  const [currentLevel, setCurrentLevel] = useState<'global' | 'regional' | 'marketplace'>('global');
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('');

  // Global Level Data
  const [globalTitle, setGlobalTitle] = useState(productData.globalTitle || productData.productName);
  const [globalDescription, setGlobalDescription] = useState(productData.globalDescription || '');

  // Regional Level Data
  const [regionalListings, setRegionalListings] = useState<RegionalListing[]>([
    {
      region: 'North America',
      countries: ['US', 'CA', 'MX'],
      title: globalTitle,
      bulletPoints: ['', '', '', '', ''],
      description: globalDescription,
      searchTerms: [],
      inheritFromGlobal: true
    },
    {
      region: 'Europe',
      countries: ['UK', 'DE', 'FR', 'ES', 'IT'],
      title: globalTitle,
      bulletPoints: ['', '', '', '', ''],
      description: globalDescription,
      searchTerms: [],
      inheritFromGlobal: true
    }
  ]);

  // Marketplace Level Data
  const [marketplaceListings, setMarketplaceListings] = useState<MarketplaceListing[]>([
    {
      marketplace: 'Amazon US',
      country: 'US',
      language: 'en',
      marketplaceId: '',
      title: globalTitle,
      bulletPoints: ['', '', '', '', ''],
      description: globalDescription,
      searchTerms: [],
      price: 0,
      fulfillmentType: 'FBA',
      sku: '',
      quantity: 0,
      status: 'draft',
      inheritFromRegional: true,
      customFields: {}
    }
  ]);

  // Update inheritance when global changes
  useEffect(() => {
    const updatedRegional = regionalListings.map(regional => 
      regional.inheritFromGlobal
        ? { ...regional, title: globalTitle, description: globalDescription }
        : regional
    );
    setRegionalListings(updatedRegional);
  }, [globalTitle, globalDescription]);

  // Update marketplace inheritance when regional changes
  useEffect(() => {
    if (!selectedRegion) return;
    
    const regional = regionalListings.find(r => r.region === selectedRegion);
    if (!regional) return;

    const updatedMarketplace = marketplaceListings.map(listing => {
      const isInRegion = regional.countries.includes(listing.country);
      return isInRegion && listing.inheritFromRegional
        ? {
            ...listing,
            title: regional.title,
            description: regional.description,
            bulletPoints: regional.bulletPoints
          }
        : listing;
    });
    setMarketplaceListings(updatedMarketplace);
  }, [regionalListings, selectedRegion]);

  const currentRegional = regionalListings.find(r => r.region === selectedRegion);
  const currentMarketplace = marketplaceListings.find(m => m.marketplace === selectedMarketplace);

  const updateRegionalListing = (field: string, value: any) => {
    setRegionalListings(prev => prev.map(r =>
      r.region === selectedRegion ? { ...r, [field]: value } : r
    ));
  };

  const updateMarketplaceListing = (field: string, value: any) => {
    setMarketplaceListings(prev => prev.map(m =>
      m.marketplace === selectedMarketplace ? { ...m, [field]: value } : m
    ));
  };

  const updateBulletPoint = (index: number, value: string, level: 'regional' | 'marketplace') => {
    if (level === 'regional' && currentRegional) {
      const newBullets = [...currentRegional.bulletPoints];
      newBullets[index] = value;
      updateRegionalListing('bulletPoints', newBullets);
    } else if (level === 'marketplace' && currentMarketplace) {
      const newBullets = [...currentMarketplace.bulletPoints];
      newBullets[index] = value;
      updateMarketplaceListing('bulletPoints', newBullets);
    }
  };

  const generateAIContent = async (level: 'regional' | 'marketplace') => {
    toast.info('🤖 Generating AI-optimized content...');
    
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (level === 'regional' && currentRegional) {
      updateRegionalListing('title', `${productData.brand} ${productData.productName} - Premium Quality`);
      updateRegionalListing('bulletPoints', [
        `✓ ${productData.brand} quality and reliability`,
        `✓ Perfect for ${currentRegional.region} market`,
        `✓ Advanced features and specifications`,
        `✓ Easy to use and maintain`,
        `✓ Comprehensive warranty and support`
      ]);
      updateRegionalListing('description', `Premium ${productData.productName} from ${productData.brand}...`);
    } else if (level === 'marketplace' && currentMarketplace) {
      updateMarketplaceListing('title', `${productData.brand} ${productData.productName} - ${currentMarketplace.marketplace}`);
      updateMarketplaceListing('bulletPoints', [
        `✓ Optimized for ${currentMarketplace.marketplace}`,
        `✓ Fast ${currentMarketplace.fulfillmentType} shipping`,
        `✓ ${productData.brand} certified quality`,
        `✓ Local ${currentMarketplace.country} support`,
        `✓ Special pricing for ${currentMarketplace.marketplace}`
      ]);
    }
    
    toast.success('✅ AI content generated');
  };

  const handleSave = () => {
    onSave(regionalListings, marketplaceListings);
    toast.success('Listings saved successfully');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Multi-Level Listing Editor
          </DialogTitle>
          <DialogDescription>
            Edit listings at global, regional, and marketplace levels. Global SKU: {globalSKU}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Level Selector */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <Button
                  variant={currentLevel === 'global' ? 'default' : 'outline'}
                  onClick={() => setCurrentLevel('global')}
                >
                  <Globe className="h-4 w-4 mr-2" />
                  Global Level
                </Button>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <Button
                  variant={currentLevel === 'regional' ? 'default' : 'outline'}
                  onClick={() => {
                    setCurrentLevel('regional');
                    if (!selectedRegion) setSelectedRegion('North America');
                  }}
                >
                  <Package className="h-4 w-4 mr-2" />
                  Regional Level
                </Button>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <Button
                  variant={currentLevel === 'marketplace' ? 'default' : 'outline'}
                  onClick={() => {
                    setCurrentLevel('marketplace');
                    if (!selectedMarketplace) setSelectedMarketplace('Amazon US');
                  }}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Marketplace Level
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Global Level Editor */}
          {currentLevel === 'global' && (
            <Card>
              <CardHeader>
                <CardTitle>Global Level - Master Data</CardTitle>
                <CardDescription>
                  This content applies to all regions and marketplaces by default
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <Globe className="h-4 w-4" />
                  <AlertDescription>
                    Changes here will propagate to all regional and marketplace listings that inherit from global
                  </AlertDescription>
                </Alert>

                <div>
                  <Label>Global Product Title</Label>
                  <Input
                    value={globalTitle}
                    onChange={(e) => setGlobalTitle(e.target.value)}
                    placeholder="Master product title..."
                  />
                </div>

                <div>
                  <Label>Global Description</Label>
                  <Textarea
                    value={globalDescription}
                    onChange={(e) => setGlobalDescription(e.target.value)}
                    placeholder="Master product description..."
                    rows={6}
                  />
                </div>

                <div className="flex gap-2">
                  <Badge variant="secondary">{productData.brand}</Badge>
                  <Badge variant="secondary">{productData.category}</Badge>
                  <Badge variant="outline">Global SKU: {globalSKU}</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Regional Level Editor */}
          {currentLevel === 'regional' && (
            <div className="space-y-4">
              {/* Region Selector */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <Label className="whitespace-nowrap">Select Region:</Label>
                    <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                      <SelectTrigger className="w-64">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {regionalListings.map(region => (
                          <SelectItem key={region.region} value={region.region}>
                            {region.region} ({region.countries.join(', ')})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Badge variant={currentRegional?.inheritFromGlobal ? 'secondary' : 'default'}>
                      {currentRegional?.inheritFromGlobal ? 'Inheriting from Global' : 'Custom Content'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Regional Content */}
              {currentRegional && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{currentRegional.region} - Regional Content</CardTitle>
                        <CardDescription>
                          Customize content for {currentRegional.countries.join(', ')}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateRegionalListing('inheritFromGlobal', !currentRegional.inheritFromGlobal)}
                        >
                          {currentRegional.inheritFromGlobal ? 'Override Global' : 'Inherit from Global'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => generateAIContent('regional')}
                        >
                          <Sparkles className="h-4 w-4 mr-2" />
                          AI Generate
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {currentRegional.inheritFromGlobal && (
                      <Alert>
                        <ArrowDown className="h-4 w-4" />
                        <AlertDescription>
                          Currently inheriting from global level. Click "Override Global" to customize.
                        </AlertDescription>
                      </Alert>
                    )}

                    <div>
                      <Label>Regional Title</Label>
                      <Input
                        value={currentRegional.title}
                        onChange={(e) => updateRegionalListing('title', e.target.value)}
                        disabled={currentRegional.inheritFromGlobal}
                      />
                    </div>

                    <div>
                      <Label>Regional Bullet Points</Label>
                      <div className="space-y-2">
                        {currentRegional.bulletPoints.map((bullet, index) => (
                          <Input
                            key={index}
                            value={bullet}
                            onChange={(e) => updateBulletPoint(index, e.target.value, 'regional')}
                            disabled={currentRegional.inheritFromGlobal}
                            placeholder={`Bullet point ${index + 1}...`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label>Regional Description</Label>
                      <Textarea
                        value={currentRegional.description}
                        onChange={(e) => updateRegionalListing('description', e.target.value)}
                        disabled={currentRegional.inheritFromGlobal}
                        rows={6}
                      />
                    </div>

                    <div>
                      <Label>Regional Search Terms</Label>
                      <Input
                        value={currentRegional.searchTerms.join(', ')}
                        onChange={(e) => updateRegionalListing('searchTerms', e.target.value.split(',').map(t => t.trim()))}
                        placeholder="keyword1, keyword2, keyword3"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Marketplace Level Editor */}
          {currentLevel === 'marketplace' && (
            <div className="space-y-4">
              {/* Marketplace Selector */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <Label className="whitespace-nowrap">Select Marketplace:</Label>
                    <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                      <SelectTrigger className="w-64">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {marketplaceListings.map(listing => (
                          <SelectItem key={listing.marketplace} value={listing.marketplace}>
                            {listing.marketplace} ({listing.language.toUpperCase()})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {currentMarketplace && (
                      <Badge variant={currentMarketplace.status === 'published' ? 'default' : 'secondary'}>
                        {currentMarketplace.status}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Marketplace Content */}
              {currentMarketplace && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{currentMarketplace.marketplace} - Marketplace Listing</CardTitle>
                        <CardDescription>
                          Final listing content for {currentMarketplace.country} in {currentMarketplace.language.toUpperCase()}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateMarketplaceListing('inheritFromRegional', !currentMarketplace.inheritFromRegional)}
                        >
                          {currentMarketplace.inheritFromRegional ? 'Override Regional' : 'Inherit from Regional'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => generateAIContent('marketplace')}
                        >
                          <Sparkles className="h-4 w-4 mr-2" />
                          AI Generate
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Tabs defaultValue="content">
                      <TabsList>
                        <TabsTrigger value="content">Content</TabsTrigger>
                        <TabsTrigger value="pricing">Pricing & Inventory</TabsTrigger>
                        <TabsTrigger value="seo">SEO & Keywords</TabsTrigger>
                        <TabsTrigger value="marketplace">Marketplace Fields</TabsTrigger>
                      </TabsList>

                      <TabsContent value="content" className="space-y-4">
                        {currentMarketplace.inheritFromRegional && (
                          <Alert>
                            <ArrowDown className="h-4 w-4" />
                            <AlertDescription>
                              Inheriting from regional level. Override to customize for this marketplace.
                            </AlertDescription>
                          </Alert>
                        )}

                        <div>
                          <Label>Listing Title ({currentMarketplace.title.length} chars)</Label>
                          <Input
                            value={currentMarketplace.title}
                            onChange={(e) => updateMarketplaceListing('title', e.target.value)}
                            disabled={currentMarketplace.inheritFromRegional}
                          />
                        </div>

                        <div>
                          <Label>Bullet Points</Label>
                          <div className="space-y-2">
                            {currentMarketplace.bulletPoints.map((bullet, index) => (
                              <Input
                                key={index}
                                value={bullet}
                                onChange={(e) => updateBulletPoint(index, e.target.value, 'marketplace')}
                                disabled={currentMarketplace.inheritFromRegional}
                                placeholder={`Bullet point ${index + 1}...`}
                              />
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label>Description</Label>
                          <Textarea
                            value={currentMarketplace.description}
                            onChange={(e) => updateMarketplaceListing('description', e.target.value)}
                            disabled={currentMarketplace.inheritFromRegional}
                            rows={6}
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="pricing" className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Price (USD)</Label>
                            <Input
                              type="number"
                              value={currentMarketplace.price}
                              onChange={(e) => updateMarketplaceListing('price', parseFloat(e.target.value))}
                              step="0.01"
                            />
                          </div>
                          <div>
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              value={currentMarketplace.quantity}
                              onChange={(e) => updateMarketplaceListing('quantity', parseInt(e.target.value))}
                            />
                          </div>
                          <div>
                            <Label>SKU</Label>
                            <Input
                              value={currentMarketplace.sku}
                              onChange={(e) => updateMarketplaceListing('sku', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label>Fulfillment Type</Label>
                            <Select
                              value={currentMarketplace.fulfillmentType}
                              onValueChange={(value) => updateMarketplaceListing('fulfillmentType', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="FBA">FBA (Fulfilled by Amazon)</SelectItem>
                                <SelectItem value="FBM">FBM (Fulfilled by Merchant)</SelectItem>
                                <SelectItem value="WFS">WFS (Walmart Fulfillment)</SelectItem>
                                <SelectItem value="SFP">SFP (Seller Fulfilled Prime)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="seo" className="space-y-4">
                        <div>
                          <Label>Search Terms</Label>
                          <Input
                            value={currentMarketplace.searchTerms.join(', ')}
                            onChange={(e) => updateMarketplaceListing('searchTerms', e.target.value.split(',').map(t => t.trim()))}
                            placeholder="keyword1, keyword2, keyword3"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Comma-separated keywords for SEO
                          </p>
                        </div>
                      </TabsContent>

                      <TabsContent value="marketplace" className="space-y-4">
                        <div>
                          <Label>Marketplace Identifier ({currentMarketplace.marketplace.includes('Amazon') ? 'ASIN' : 'Item ID'})</Label>
                          <Input
                            value={currentMarketplace.marketplaceId}
                            onChange={(e) => updateMarketplaceListing('marketplaceId', e.target.value)}
                            placeholder={currentMarketplace.marketplace.includes('Amazon') ? 'B08N5WRWNW' : 'Item ID'}
                          />
                        </div>
                        {/* Add more marketplace-specific fields here */}
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <div className="flex gap-2">
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save All Levels
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
