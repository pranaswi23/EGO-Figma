import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { 
  ChevronRight, ChevronDown, Plus, Edit, Trash2, Package, 
  Globe, MapPin, ShoppingCart, Box, Link as LinkIcon, Save
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { 
  skuHierarchyService, 
  GlobalSKU, 
  RegionalSKU, 
  MarketplaceID, 
  MarketplaceSKU 
} from "../utils/skuHierarchyService";

/**
 * SKU Hierarchy Structure:
 * 
 * Level 1: Global SKU (Master Product)
 *   └── Level 2: Regional SKU / MFSKU (Region/Bundle/Pack variations)
 *       └── Level 3: Marketplace ID (ASIN, Walmart Item ID, eBay Item)
 *           └── Level 4: Marketplace SKU (FBA/FBM/WFS specific)
 */

interface ProductSKUHierarchyProps {
  globalSku?: GlobalSKU;
  onUpdate?: (globalSku: GlobalSKU) => void;
  mode?: 'view' | 'edit';
}

export default function ProductSKUHierarchy({ globalSku: initialGlobalSku, onUpdate, mode = 'edit' }: ProductSKUHierarchyProps) {
  const [globalSku, setGlobalSku] = useState<GlobalSKU>(initialGlobalSku || {
    id: `global_${Date.now()}`,
    sku: '',
    title: '',
    brand: '',
    totalQuantity: 0,
    regionalSkus: []
  });

  const [isSaving, setIsSaving] = useState(false);

  const [expandedGlobal, setExpandedGlobal] = useState(true);
  const [expandedRegional, setExpandedRegional] = useState<Set<string>>(new Set());
  const [expandedMarketplace, setExpandedMarketplace] = useState<Set<string>>(new Set());

  const [addRegionalDialog, setAddRegionalDialog] = useState(false);
  const [addMarketplaceDialog, setAddMarketplaceDialog] = useState<{ open: boolean; regionalId?: string }>({ open: false });
  const [addMarketplaceSkuDialog, setAddMarketplaceSkuDialog] = useState<{ open: boolean; marketplaceId?: string }>({ open: false });

  const [newRegional, setNewRegional] = useState<Partial<RegionalSKU>>({
    sku: '',
    title: '',
    region: 'US',
    packSize: '1',
    quantity: 0
  });

  const [newMarketplace, setNewMarketplace] = useState<Partial<MarketplaceID>>({
    marketplace: 'Amazon',
    marketplaceId: '',
    title: '',
    status: 'Active'
  });

  const [newMarketplaceSku, setNewMarketplaceSku] = useState<Partial<MarketplaceSKU>>({
    sku: '',
    fulfillmentType: 'FBA',
    quantity: 0,
    price: 0
  });

  const toggleExpanded = (level: 'regional' | 'marketplace', id: string) => {
    if (level === 'regional') {
      setExpandedRegional(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return newSet;
      });
    } else {
      setExpandedMarketplace(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return newSet;
      });
    }
  };

  const handleAddRegionalSku = () => {
    if (!newRegional.sku || !newRegional.title) {
      toast.error('SKU and title are required');
      return;
    }

    const regional: RegionalSKU = {
      id: `regional_${Date.now()}`,
      sku: newRegional.sku!,
      title: newRegional.title!,
      region: newRegional.region,
      packSize: newRegional.packSize,
      bundleType: newRegional.bundleType,
      quantity: newRegional.quantity || 0,
      notes: newRegional.notes,
      marketplaceIds: []
    };

    const updated = {
      ...globalSku,
      regionalSkus: [...globalSku.regionalSkus, regional]
    };

    setGlobalSku(updated);
    if (onUpdate) onUpdate(updated);

    setNewRegional({
      sku: '',
      title: '',
      region: 'US',
      packSize: '1',
      quantity: 0
    });
    setAddRegionalDialog(false);
    toast.success('Regional SKU added');
  };

  const handleAddMarketplaceId = () => {
    if (!newMarketplace.marketplaceId || !newMarketplace.title || !addMarketplaceDialog.regionalId) {
      toast.error('Marketplace ID and title are required');
      return;
    }

    const marketplace: MarketplaceID = {
      id: `marketplace_${Date.now()}`,
      marketplace: newMarketplace.marketplace!,
      marketplaceId: newMarketplace.marketplaceId!,
      title: newMarketplace.title!,
      url: newMarketplace.url,
      status: newMarketplace.status!,
      marketplaceSkus: []
    };

    const updated = {
      ...globalSku,
      regionalSkus: globalSku.regionalSkus.map(r =>
        r.id === addMarketplaceDialog.regionalId
          ? { ...r, marketplaceIds: [...r.marketplaceIds, marketplace] }
          : r
      )
    };

    setGlobalSku(updated);
    if (onUpdate) onUpdate(updated);

    setNewMarketplace({
      marketplace: 'Amazon',
      marketplaceId: '',
      title: '',
      status: 'Active'
    });
    setAddMarketplaceDialog({ open: false });
    toast.success('Marketplace ID added');
  };

  const handleAddMarketplaceSku = () => {
    if (!newMarketplaceSku.sku || !addMarketplaceSkuDialog.marketplaceId) {
      toast.error('SKU is required');
      return;
    }

    const marketplaceSku: MarketplaceSKU = {
      id: `msku_${Date.now()}`,
      sku: newMarketplaceSku.sku!,
      fulfillmentType: newMarketplaceSku.fulfillmentType!,
      quantity: newMarketplaceSku.quantity || 0,
      price: newMarketplaceSku.price || 0,
      notes: newMarketplaceSku.notes
    };

    const updated = {
      ...globalSku,
      regionalSkus: globalSku.regionalSkus.map(r => ({
        ...r,
        marketplaceIds: r.marketplaceIds.map(m =>
          m.id === addMarketplaceSkuDialog.marketplaceId
            ? { ...m, marketplaceSkus: [...m.marketplaceSkus, marketplaceSku] }
            : m
        )
      }))
    };

    setGlobalSku(updated);
    if (onUpdate) onUpdate(updated);

    setNewMarketplaceSku({
      sku: '',
      fulfillmentType: 'FBA',
      quantity: 0,
      price: 0
    });
    setAddMarketplaceSkuDialog({ open: false });
    toast.success('Marketplace SKU added');
  };

  const calculateTotalQuantity = () => {
    return skuHierarchyService.calculateTotalQuantity(globalSku);
  };

  const handleSave = async () => {
    if (!globalSku.sku || !globalSku.title) {
      toast.error('Global SKU and title are required');
      return;
    }

    setIsSaving(true);
    try {
      const updated = {
        ...globalSku,
        totalQuantity: calculateTotalQuantity()
      };

      const result = await skuHierarchyService.saveHierarchy(updated);
      
      if (result.success && result.hierarchy) {
        setGlobalSku(result.hierarchy);
        if (onUpdate) onUpdate(result.hierarchy);
        toast.success('SKU hierarchy saved successfully');
      } else {
        toast.error(result.error || 'Failed to save SKU hierarchy');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save SKU hierarchy');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Save Button (if in edit mode) */}
      {mode === 'edit' && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Hierarchy'}
          </Button>
        </div>
      )}

      {/* Global SKU Level */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => setExpandedGlobal(!expandedGlobal)}
              >
                {expandedGlobal ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
              <Globe className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">
                    {globalSku.sku || 'GLOBAL-SKU'}
                  </Badge>
                  <span>{globalSku.title || 'Master Product'}</span>
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {globalSku.brand} • Total Qty: {calculateTotalQuantity()} • {globalSku.regionalSkus.length} Regional SKU(s)
                </p>
              </div>
            </div>
            {mode === 'edit' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAddRegionalDialog(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Regional SKU
              </Button>
            )}
          </div>
        </CardHeader>

        {expandedGlobal && globalSku.regionalSkus.length > 0 && (
          <CardContent className="pt-4 space-y-3">
            {globalSku.regionalSkus.map((regional) => {
              const isRegionalExpanded = expandedRegional.has(regional.id);
              
              return (
                <div key={regional.id} className="ml-8 space-y-2">
                  {/* Regional SKU Level */}
                  <Card className="border-l-4 border-l-blue-500 bg-blue-50/50">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => toggleExpanded('regional', regional.id)}
                          >
                            {isRegionalExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                          <MapPin className="h-4 w-4 text-blue-600" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="font-mono">
                                {regional.sku}
                              </Badge>
                              <span className="font-medium">{regional.title}</span>
                              {regional.region && (
                                <Badge variant="outline" className="text-xs">
                                  {regional.region}
                                </Badge>
                              )}
                              {regional.packSize && (
                                <Badge variant="outline" className="text-xs">
                                  Pack: {regional.packSize}
                                </Badge>
                              )}
                              <Badge className="text-xs">
                                {regional.marketplaceIds.length} Marketplace(s)
                              </Badge>
                            </div>
                            {regional.notes && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {regional.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setAddMarketplaceDialog({ open: true, regionalId: regional.id })}
                        >
                          <Plus className="mr-2 h-3 w-3" />
                          Add Marketplace
                        </Button>
                      </div>

                      {/* Marketplace IDs Level */}
                      {isRegionalExpanded && regional.marketplaceIds.length > 0 && (
                        <div className="ml-8 mt-3 space-y-2">
                          {regional.marketplaceIds.map((marketplace) => {
                            const isMarketplaceExpanded = expandedMarketplace.has(marketplace.id);
                            
                            return (
                              <div key={marketplace.id}>
                                <Card className="border-l-4 border-l-green-500 bg-green-50/50">
                                  <CardContent className="p-3">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-3 flex-1">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 w-6 p-0"
                                          onClick={() => toggleExpanded('marketplace', marketplace.id)}
                                        >
                                          {isMarketplaceExpanded ? (
                                            <ChevronDown className="h-4 w-4" />
                                          ) : (
                                            <ChevronRight className="h-4 w-4" />
                                          )}
                                        </Button>
                                        <ShoppingCart className="h-4 w-4 text-green-600" />
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2">
                                            <Badge variant="default" className="bg-green-600">
                                              {marketplace.marketplace}
                                            </Badge>
                                            <Badge variant="secondary" className="font-mono">
                                              {marketplace.marketplaceId}
                                            </Badge>
                                            <span className="text-sm">{marketplace.title}</span>
                                            <Badge
                                              variant={marketplace.status === 'Active' ? 'default' : 'secondary'}
                                              className="text-xs"
                                            >
                                              {marketplace.status}
                                            </Badge>
                                            <Badge className="text-xs">
                                              {marketplace.marketplaceSkus.length} SKU(s)
                                            </Badge>
                                          </div>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setAddMarketplaceSkuDialog({ open: true, marketplaceId: marketplace.id })}
                                      >
                                        <Plus className="mr-2 h-3 w-3" />
                                        Add SKU
                                      </Button>
                                    </div>

                                    {/* Marketplace SKUs Level */}
                                    {isMarketplaceExpanded && marketplace.marketplaceSkus.length > 0 && (
                                      <div className="ml-8 mt-3 space-y-2">
                                        {marketplace.marketplaceSkus.map((msku) => (
                                          <Card key={msku.id} className="border-l-4 border-l-orange-500 bg-orange-50/50">
                                            <CardContent className="p-2">
                                              <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                  <Box className="h-4 w-4 text-orange-600" />
                                                  <Badge variant="secondary" className="font-mono">
                                                    {msku.sku}
                                                  </Badge>
                                                  <Badge variant="outline" className="bg-white">
                                                    {msku.fulfillmentType}
                                                  </Badge>
                                                  <span className="text-sm">
                                                    Qty: <strong>{msku.quantity}</strong>
                                                  </span>
                                                  <span className="text-sm">
                                                    Price: <strong>${msku.price.toFixed(2)}</strong>
                                                  </span>
                                                </div>
                                              </div>
                                            </CardContent>
                                          </Card>
                                        ))}
                                      </div>
                                    )}
                                  </CardContent>
                                </Card>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </CardContent>
        )}
      </Card>

      {/* Add Regional SKU Dialog */}
      <Dialog open={addRegionalDialog} onOpenChange={setAddRegionalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Regional SKU / MFSKU</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>MFSKU / Regional SKU *</Label>
              <Input
                value={newRegional.sku}
                onChange={(e) => setNewRegional({ ...newRegional, sku: e.target.value })}
                placeholder="MFSKU-001"
              />
            </div>
            <div>
              <Label>Title *</Label>
              <Input
                value={newRegional.title}
                onChange={(e) => setNewRegional({ ...newRegional, title: e.target.value })}
                placeholder="Product Name - US Version"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Region</Label>
                <Select
                  value={newRegional.region}
                  onValueChange={(v) => setNewRegional({ ...newRegional, region: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">US</SelectItem>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="UK">UK</SelectItem>
                    <SelectItem value="EU">EU</SelectItem>
                    <SelectItem value="JP">Japan</SelectItem>
                    <SelectItem value="AU">Australia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pack Size</Label>
                <Input
                  value={newRegional.packSize}
                  onChange={(e) => setNewRegional({ ...newRegional, packSize: e.target.value })}
                  placeholder="1, 6-pack, 12-pack"
                />
              </div>
            </div>
            <div>
              <Label>Bundle Type (Optional)</Label>
              <Input
                value={newRegional.bundleType}
                onChange={(e) => setNewRegional({ ...newRegional, bundleType: e.target.value })}
                placeholder="Single, Bundle, Multi-pack"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                value={newRegional.notes}
                onChange={(e) => setNewRegional({ ...newRegional, notes: e.target.value })}
                placeholder="Additional notes"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setAddRegionalDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddRegionalSku} className="flex-1">
                Add Regional SKU
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Marketplace ID Dialog */}
      <Dialog open={addMarketplaceDialog.open} onOpenChange={(open) => setAddMarketplaceDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Marketplace ID</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Marketplace *</Label>
              <Select
                value={newMarketplace.marketplace}
                onValueChange={(v: any) => setNewMarketplace({ ...newMarketplace, marketplace: v })}
              >
                <SelectTrigger>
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
            <div>
              <Label>Marketplace ID (ASIN / Item ID) *</Label>
              <Input
                value={newMarketplace.marketplaceId}
                onChange={(e) => setNewMarketplace({ ...newMarketplace, marketplaceId: e.target.value })}
                placeholder="B08N5LRVWS or Item ID"
              />
            </div>
            <div>
              <Label>Title *</Label>
              <Input
                value={newMarketplace.title}
                onChange={(e) => setNewMarketplace({ ...newMarketplace, title: e.target.value })}
                placeholder="Product title on marketplace"
              />
            </div>
            <div>
              <Label>URL (Optional)</Label>
              <Input
                value={newMarketplace.url}
                onChange={(e) => setNewMarketplace({ ...newMarketplace, url: e.target.value })}
                placeholder="https://amazon.com/dp/..."
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setAddMarketplaceDialog({ open: false })} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddMarketplaceId} className="flex-1">
                Add Marketplace ID
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Marketplace SKU Dialog */}
      <Dialog open={addMarketplaceSkuDialog.open} onOpenChange={(open) => setAddMarketplaceSkuDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Marketplace SKU</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>SKU *</Label>
              <Input
                value={newMarketplaceSku.sku}
                onChange={(e) => setNewMarketplaceSku({ ...newMarketplaceSku, sku: e.target.value })}
                placeholder="FBA-SKU-001 or FBM-SKU-001"
              />
            </div>
            <div>
              <Label>Fulfillment Type *</Label>
              <Select
                value={newMarketplaceSku.fulfillmentType}
                onValueChange={(v: any) => setNewMarketplaceSku({ ...newMarketplaceSku, fulfillmentType: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FBA">FBA (Fulfilled by Amazon)</SelectItem>
                  <SelectItem value="FBM">FBM (Fulfilled by Merchant)</SelectItem>
                  <SelectItem value="WFS">WFS (Walmart Fulfillment)</SelectItem>
                  <SelectItem value="SFP">SFP (Seller Fulfilled Prime)</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={newMarketplaceSku.quantity}
                  onChange={(e) => setNewMarketplaceSku({ ...newMarketplaceSku, quantity: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newMarketplaceSku.price}
                  onChange={(e) => setNewMarketplaceSku({ ...newMarketplaceSku, price: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                value={newMarketplaceSku.notes}
                onChange={(e) => setNewMarketplaceSku({ ...newMarketplaceSku, notes: e.target.value })}
                placeholder="Additional notes"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setAddMarketplaceSkuDialog({ open: false })} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddMarketplaceSku} className="flex-1">
                Add SKU
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
