import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Plus, Trash2, Save, Package, Globe, MapPin, ShoppingCart, Tag, Loader2, 
  AlertCircle, ChevronDown, ChevronRight, CheckCircle
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { skuHierarchyService, GlobalSKU, RegionalSKU, MarketplaceID, MarketplaceSKU } from '../utils/skuHierarchyService';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

interface ProductHierarchyEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productSku?: string; // If editing existing product
  initialData?: Partial<GlobalSKU>; // For new products
  onSave?: (hierarchy: GlobalSKU) => void;
}

export function ProductHierarchyEditor({
  open,
  onOpenChange,
  productSku,
  initialData,
  onSave
}: ProductHierarchyEditorProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Global SKU Level
  const [globalSku, setGlobalSku] = useState('');
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [brandId, setBrandId] = useState<string | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [mainImage, setMainImage] = useState('');
  
  // Regional SKUs (Level 2 & 3: Regional + MFSKU)
  const [regionalSkus, setRegionalSkus] = useState<RegionalSKU[]>([]);
  
  // Expanded sections
  const [expandedRegionals, setExpandedRegionals] = useState<Set<string>>(new Set());
  const [expandedMarketplaces, setExpandedMarketplaces] = useState<Set<string>>(new Set());

  // Load existing hierarchy if editing
  useEffect(() => {
    if (open && productSku) {
      loadExistingHierarchy();
    } else if (open && initialData) {
      // Populate from initial data
      setGlobalSku(initialData.sku || '');
      setTitle(initialData.title || '');
      setBrand(initialData.brand || '');
      setBrandId(initialData.metadata?.brandId || initialData.brandId);
      setDescription(initialData.description || '');
      setMainImage(initialData.mainImage || '');
      setRegionalSkus(initialData.regionalSkus || []);
    } else if (open) {
      // Reset for new product
      resetForm();
    }
  }, [open, productSku, initialData]);

  const loadExistingHierarchy = async () => {
    if (!productSku) return;
    
    setLoading(true);
    try {
      const result = await skuHierarchyService.getHierarchy(productSku);
      if (result.success && result.hierarchy) {
        const h = result.hierarchy;
        setGlobalSku(h.sku);
        setTitle(h.title);
        setBrand(h.brand);
        setBrandId(h.metadata?.brandId || undefined);
        setDescription(h.description || '');
        setMainImage(h.mainImage || '');
        setRegionalSkus(h.regionalSkus || []);
      }
    } catch (error) {
      console.error('Failed to load hierarchy:', error);
      toast.error('Failed to load product hierarchy');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setGlobalSku('');
    setTitle('');
    setBrand('');
    setBrandId(undefined);
    setDescription('');
    setMainImage('');
    setRegionalSkus([]);
    setExpandedRegionals(new Set());
    setExpandedMarketplaces(new Set());
  };

  const toggleExpanded = (set: Set<string>, id: string) => {
    const newSet = new Set(set);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    return newSet;
  };

  // Regional SKU (MFSKU) Management
  const addRegionalSku = () => {
    const newRegional: RegionalSKU = {
      id: `regional-${Date.now()}`,
      sku: '',
      title: title, // Default to same title
      region: 'US',
      packSize: '',
      bundleType: '',
      quantity: 0,
      notes: '',
      marketplaceIds: []
    };
    setRegionalSkus([...regionalSkus, newRegional]);
    setExpandedRegionals(new Set([...expandedRegionals, newRegional.id]));
  };

  const updateRegionalSku = (id: string, updates: Partial<RegionalSKU>) => {
    setRegionalSkus(regionalSkus.map(r => 
      r.id === id ? { ...r, ...updates } : r
    ));
  };

  const removeRegionalSku = (id: string) => {
    setRegionalSkus(regionalSkus.filter(r => r.id !== id));
    setExpandedRegionals(new Set([...expandedRegionals].filter(eid => eid !== id)));
  };

  // Marketplace ID Management
  const addMarketplaceId = (regionalId: string) => {
    const newMarketplaceId: MarketplaceID = {
      id: `marketplace-${Date.now()}`,
      marketplace: 'Amazon',
      marketplaceId: '',
      title: title,
      url: '',
      status: 'Active',
      marketplaceSkus: []
    };
    
    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? { ...r, marketplaceIds: [...r.marketplaceIds, newMarketplaceId] }
        : r
    ));
    setExpandedMarketplaces(new Set([...expandedMarketplaces, newMarketplaceId.id]));
  };

  const updateMarketplaceId = (regionalId: string, marketplaceId: string, updates: Partial<MarketplaceID>) => {
    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? { 
            ...r, 
            marketplaceIds: r.marketplaceIds.map(m => 
              m.id === marketplaceId ? { ...m, ...updates } : m
            )
          }
        : r
    ));
  };

  const removeMarketplaceId = (regionalId: string, marketplaceId: string) => {
    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? { ...r, marketplaceIds: r.marketplaceIds.filter(m => m.id !== marketplaceId) }
        : r
    ));
    setExpandedMarketplaces(new Set([...expandedMarketplaces].filter(eid => eid !== marketplaceId)));
  };

  // Marketplace SKU Management
  const addMarketplaceSku = (regionalId: string, marketplaceId: string) => {
    const newMarketplaceSku: MarketplaceSKU = {
      id: `sku-${Date.now()}`,
      sku: '',
      fulfillmentType: 'FBA',
      quantity: 0,
      price: 0,
      notes: ''
    };

    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? {
            ...r,
            marketplaceIds: r.marketplaceIds.map(m => 
              m.id === marketplaceId
                ? { ...m, marketplaceSkus: [...m.marketplaceSkus, newMarketplaceSku] }
                : m
            )
          }
        : r
    ));
  };

  const updateMarketplaceSku = (
    regionalId: string, 
    marketplaceId: string, 
    skuId: string, 
    updates: Partial<MarketplaceSKU>
  ) => {
    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? {
            ...r,
            marketplaceIds: r.marketplaceIds.map(m => 
              m.id === marketplaceId
                ? {
                    ...m,
                    marketplaceSkus: m.marketplaceSkus.map(s => 
                      s.id === skuId ? { ...s, ...updates } : s
                    )
                  }
                : m
            )
          }
        : r
    ));
  };

  const removeMarketplaceSku = (regionalId: string, marketplaceId: string, skuId: string) => {
    setRegionalSkus(regionalSkus.map(r => 
      r.id === regionalId 
        ? {
            ...r,
            marketplaceIds: r.marketplaceIds.map(m => 
              m.id === marketplaceId
                ? { ...m, marketplaceSkus: m.marketplaceSkus.filter(s => s.id !== skuId) }
                : m
            )
          }
        : r
    ));
  };

  const handleSave = async () => {
    // Validation
    if (!globalSku.trim()) {
      toast.error('Global SKU is required');
      return;
    }
    if (!title.trim()) {
      toast.error('Product title is required');
      return;
    }
    if (!brand.trim()) {
      toast.error('Brand is required');
      return;
    }

    setSaving(true);
    try {
      // Calculate total quantity from all marketplace SKUs
      let totalQuantity = 0;
      regionalSkus.forEach(r => {
        r.marketplaceIds.forEach(m => {
          m.marketplaceSkus.forEach(s => {
            totalQuantity += s.quantity || 0;
          });
        });
      });

      const hierarchy: GlobalSKU = {
        id: productSku || `global-${Date.now()}`,
        sku: globalSku,
        title,
        brand,
        description,
        mainImage,
        totalQuantity,
        regionalSkus,
        updatedAt: new Date().toISOString(),
        metadata: {
          ...(brandId && { brandId })
        }
      };

      const result = await skuHierarchyService.saveHierarchy(hierarchy);
      
      if (result.success) {
        toast.success('Product hierarchy saved successfully!');
        onSave?.(result.hierarchy!);
        onOpenChange(false);
        resetForm();
      } else {
        toast.error(result.error || 'Failed to save hierarchy');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save product hierarchy');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {productSku ? 'Edit Product Hierarchy' : 'Create Product Hierarchy'}
          </DialogTitle>
          <DialogDescription>
            Define the complete 6-level hierarchy for this product
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-6">
              {/* Level 1: Global SKU */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Globe className="h-4 w-4" />
                    Level 1: Global SKU
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="globalSku">Global SKU *</Label>
                      <Input
                        id="globalSku"
                        value={globalSku}
                        onChange={(e) => setGlobalSku(e.target.value)}
                        placeholder="GLOBAL-001"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand *</Label>
                      <Input
                        id="brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="Brand Name"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Product Title *</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Product Name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Product description"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mainImage">Main Image URL</Label>
                    <Input
                      id="mainImage"
                      value={mainImage}
                      onChange={(e) => setMainImage(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Level 2-6: Regional SKUs and below */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <MapPin className="h-4 w-4" />
                      Levels 2-6: Regional SKUs → MFSKUs → Marketplaces
                    </CardTitle>
                    <Button onClick={addRegionalSku} size="sm" variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Regional/MFSKU
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {regionalSkus.length === 0 ? (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Add a Regional SKU / MFSKU to define marketplace listings and fulfillment options
                      </AlertDescription>
                    </Alert>
                  ) : (
                    regionalSkus.map((regional) => (
                      <Collapsible
                        key={regional.id}
                        open={expandedRegionals.has(regional.id)}
                        onOpenChange={() => setExpandedRegionals(toggleExpanded(expandedRegionals, regional.id))}
                      >
                        <Card>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="sm" className="p-0 h-auto">
                                  {expandedRegionals.has(regional.id) ? (
                                    <ChevronDown className="h-4 w-4 mr-2" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 mr-2" />
                                  )}
                                  <span className="font-medium">
                                    {regional.sku || 'New Regional/MFSKU'} - {regional.region || 'Region'}
                                  </span>
                                  {regional.marketplaceIds.length > 0 && (
                                    <Badge variant="secondary" className="ml-2">
                                      {regional.marketplaceIds.length} marketplace{regional.marketplaceIds.length !== 1 ? 's' : ''}
                                    </Badge>
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeRegionalSku(regional.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </CardHeader>
                          
                          <CollapsibleContent>
                            <CardContent className="space-y-4">
                              {/* Regional/MFSKU Details */}
                              <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <Label>MFSKU *</Label>
                                  <Input
                                    value={regional.sku}
                                    onChange={(e) => updateRegionalSku(regional.id, { sku: e.target.value })}
                                    placeholder="MFSKU-001"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Region</Label>
                                  <Select
                                    value={regional.region}
                                    onValueChange={(value) => updateRegionalSku(regional.id, { region: value })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select region" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="US">US</SelectItem>
                                      <SelectItem value="Canada">Canada</SelectItem>
                                      <SelectItem value="UK">UK</SelectItem>
                                      <SelectItem value="EU">EU</SelectItem>
                                      <SelectItem value="Asia">Asia</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label>Pack Size</Label>
                                  <Input
                                    value={regional.packSize}
                                    onChange={(e) => updateRegionalSku(regional.id, { packSize: e.target.value })}
                                    placeholder="1-pack, 2-pack, etc."
                                  />
                                </div>
                              </div>

                              <Separator />

                              {/* Marketplace IDs */}
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <Label className="flex items-center gap-2">
                                    <ShoppingCart className="h-4 w-4" />
                                    Marketplace Listings
                                  </Label>
                                  <Button
                                    onClick={() => addMarketplaceId(regional.id)}
                                    size="sm"
                                    variant="outline"
                                  >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Marketplace
                                  </Button>
                                </div>

                                {regional.marketplaceIds.map((marketplace) => (
                                  <Collapsible
                                    key={marketplace.id}
                                    open={expandedMarketplaces.has(marketplace.id)}
                                    onOpenChange={() => setExpandedMarketplaces(toggleExpanded(expandedMarketplaces, marketplace.id))}
                                  >
                                    <Card className="bg-muted/50">
                                      <CardHeader className="pb-2">
                                        <div className="flex items-center justify-between">
                                          <CollapsibleTrigger asChild>
                                            <Button variant="ghost" size="sm" className="p-0 h-auto">
                                              {expandedMarketplaces.has(marketplace.id) ? (
                                                <ChevronDown className="h-3 w-3 mr-2" />
                                              ) : (
                                                <ChevronRight className="h-3 w-3 mr-2" />
                                              )}
                                              <span className="text-sm">
                                                {marketplace.marketplace} - {marketplace.marketplaceId || 'New'}
                                              </span>
                                              {marketplace.marketplaceSkus.length > 0 && (
                                                <Badge variant="secondary" className="ml-2 text-xs">
                                                  {marketplace.marketplaceSkus.length} SKU{marketplace.marketplaceSkus.length !== 1 ? 's' : ''}
                                                </Badge>
                                              )}
                                            </Button>
                                          </CollapsibleTrigger>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeMarketplaceId(regional.id, marketplace.id)}
                                          >
                                            <Trash2 className="h-3 w-3 text-destructive" />
                                          </Button>
                                        </div>
                                      </CardHeader>

                                      <CollapsibleContent>
                                        <CardContent className="space-y-3 pt-2">
                                          <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-2">
                                              <Label className="text-xs">Marketplace</Label>
                                              <Select
                                                value={marketplace.marketplace}
                                                onValueChange={(value: any) => 
                                                  updateMarketplaceId(regional.id, marketplace.id, { marketplace: value })
                                                }
                                              >
                                                <SelectTrigger className="h-8 text-sm">
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="Amazon">Amazon</SelectItem>
                                                  <SelectItem value="Walmart">Walmart</SelectItem>
                                                  <SelectItem value="eBay">eBay</SelectItem>
                                                  <SelectItem value="Other">Other</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>
                                            <div className="space-y-2">
                                              <Label className="text-xs">ID (ASIN/Item ID)</Label>
                                              <Input
                                                className="h-8 text-sm"
                                                value={marketplace.marketplaceId}
                                                onChange={(e) => 
                                                  updateMarketplaceId(regional.id, marketplace.id, { marketplaceId: e.target.value })
                                                }
                                                placeholder="B08XYZ..."
                                              />
                                            </div>
                                          </div>

                                          {/* Individual SKUs */}
                                          <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                              <Label className="text-xs flex items-center gap-1">
                                                <Tag className="h-3 w-3" />
                                                Individual SKUs (FBA/FBM/WFS)
                                              </Label>
                                              <Button
                                                onClick={() => addMarketplaceSku(regional.id, marketplace.id)}
                                                size="sm"
                                                variant="outline"
                                                className="h-6 text-xs"
                                              >
                                                <Plus className="h-3 w-3 mr-1" />
                                                Add SKU
                                              </Button>
                                            </div>

                                            {marketplace.marketplaceSkus.map((sku) => (
                                              <div key={sku.id} className="grid grid-cols-5 gap-2 items-end p-2 bg-background rounded border">
                                                <div className="space-y-1">
                                                  <Label className="text-xs">SKU</Label>
                                                  <Input
                                                    className="h-7 text-xs"
                                                    value={sku.sku}
                                                    onChange={(e) => 
                                                      updateMarketplaceSku(regional.id, marketplace.id, sku.id, { sku: e.target.value })
                                                    }
                                                    placeholder="SKU123"
                                                  />
                                                </div>
                                                <div className="space-y-1">
                                                  <Label className="text-xs">Type</Label>
                                                  <Select
                                                    value={sku.fulfillmentType}
                                                    onValueChange={(value: any) => 
                                                      updateMarketplaceSku(regional.id, marketplace.id, sku.id, { fulfillmentType: value })
                                                    }
                                                  >
                                                    <SelectTrigger className="h-7 text-xs">
                                                      <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                      <SelectItem value="FBA">FBA</SelectItem>
                                                      <SelectItem value="FBM">FBM</SelectItem>
                                                      <SelectItem value="WFS">WFS</SelectItem>
                                                      <SelectItem value="SFP">SFP</SelectItem>
                                                      <SelectItem value="Other">Other</SelectItem>
                                                    </SelectContent>
                                                  </Select>
                                                </div>
                                                <div className="space-y-1">
                                                  <Label className="text-xs">Quantity</Label>
                                                  <Input
                                                    className="h-7 text-xs"
                                                    type="number"
                                                    value={sku.quantity}
                                                    onChange={(e) => 
                                                      updateMarketplaceSku(regional.id, marketplace.id, sku.id, { quantity: parseInt(e.target.value) || 0 })
                                                    }
                                                  />
                                                </div>
                                                <div className="space-y-1">
                                                  <Label className="text-xs">Price</Label>
                                                  <Input
                                                    className="h-7 text-xs"
                                                    type="number"
                                                    step="0.01"
                                                    value={sku.price}
                                                    onChange={(e) => 
                                                      updateMarketplaceSku(regional.id, marketplace.id, sku.id, { price: parseFloat(e.target.value) || 0 })
                                                    }
                                                  />
                                                </div>
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  className="h-7"
                                                  onClick={() => removeMarketplaceSku(regional.id, marketplace.id, sku.id)}
                                                >
                                                  <Trash2 className="h-3 w-3 text-destructive" />
                                                </Button>
                                              </div>
                                            ))}

                                            {marketplace.marketplaceSkus.length === 0 && (
                                              <p className="text-xs text-muted-foreground">
                                                No individual SKUs defined. Add at least one fulfillment SKU.
                                              </p>
                                            )}
                                          </div>
                                        </CardContent>
                                      </CollapsibleContent>
                                    </Card>
                                  </Collapsible>
                                ))}

                                {regional.marketplaceIds.length === 0 && (
                                  <p className="text-xs text-muted-foreground">
                                    No marketplaces defined. Add a marketplace to list this product.
                                  </p>
                                )}
                              </div>
                            </CardContent>
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || loading}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Hierarchy
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
