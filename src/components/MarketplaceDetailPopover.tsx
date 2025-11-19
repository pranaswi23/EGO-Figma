import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import { 
  Copy, 
  Plus, 
  Trash2, 
  Package, 
  ShoppingCart, 
  Truck,
  ExternalLink,
  Edit2,
  Check,
  X
} from "lucide-react";
import { copyToClipboard } from "../utils/clipboardUtils";

interface MarketplaceSKU {
  id: string;
  sku: string;
  type: string; // FBA, FBM, WFS, etc.
  quantity: number;
  price: number;
  status: string;
  fnSku?: string; // Fulfillment Network SKU
}

interface MarketplaceDetailPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marketplace: string;
  marketplaceId?: string; // ASIN, Walmart Item ID, eBay Item Number
  skus: MarketplaceSKU[];
  productTitle: string;
  onAddSKU?: (sku: MarketplaceSKU) => void;
  onUpdateSKU?: (skuId: string, updates: Partial<MarketplaceSKU>) => void;
  onDeleteSKU?: (skuId: string) => void;
}

export default function MarketplaceDetailPopover({
  open,
  onOpenChange,
  marketplace,
  marketplaceId,
  skus,
  productTitle,
  onAddSKU,
  onUpdateSKU,
  onDeleteSKU
}: MarketplaceDetailPopoverProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingSkuId, setEditingSkuId] = useState<string | null>(null);
  
  // New SKU form
  const [newSKU, setNewSKU] = useState({
    sku: '',
    type: 'FBA',
    quantity: 0,
    price: 0,
    fnSku: ''
  });

  // Editing SKU data
  const [editingSKU, setEditingSKU] = useState<Partial<MarketplaceSKU>>({});

  const getMarketplaceIdLabel = (marketplace: string) => {
    switch (marketplace.toLowerCase()) {
      case 'amazon':
        return 'ASIN';
      case 'walmart':
        return 'Item ID';
      case 'ebay':
        return 'Item Number';
      case 'shopify':
        return 'Product ID';
      default:
        return 'Marketplace ID';
    }
  };

  const getMarketplaceUrl = (marketplace: string, id?: string) => {
    if (!id) return null;
    
    switch (marketplace.toLowerCase()) {
      case 'amazon':
        return `https://www.amazon.com/dp/${id}`;
      case 'walmart':
        return `https://www.walmart.com/ip/${id}`;
      case 'ebay':
        return `https://www.ebay.com/itm/${id}`;
      default:
        return null;
    }
  };

  const getFulfillmentIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'FBA':
        return <Package className="w-3 h-3" />;
      case 'FBM':
        return <Truck className="w-3 h-3" />;
      case 'WFS':
        return <ShoppingCart className="w-3 h-3" />;
      default:
        return <Package className="w-3 h-3" />;
    }
  };

  const getFulfillmentColor = (type: string) => {
    switch (type.toUpperCase()) {
      case 'FBA':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'FBM':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'WFS':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const handleAddSKU = () => {
    if (!newSKU.sku) {
      toast.error('SKU is required');
      return;
    }

    const sku: MarketplaceSKU = {
      id: `sku_${Date.now()}`,
      sku: newSKU.sku,
      type: newSKU.type,
      quantity: newSKU.quantity,
      price: newSKU.price,
      status: 'Active',
      fnSku: newSKU.fnSku || undefined
    };

    if (onAddSKU) {
      onAddSKU(sku);
    }

    toast.success(`${newSKU.type} SKU added successfully`);
    
    // Reset form
    setNewSKU({
      sku: '',
      type: 'FBA',
      quantity: 0,
      price: 0,
      fnSku: ''
    });
    setIsAdding(false);
  };

  const handleStartEdit = (sku: MarketplaceSKU) => {
    setEditingSkuId(sku.id);
    setEditingSKU({
      sku: sku.sku,
      type: sku.type,
      quantity: sku.quantity,
      price: sku.price,
      fnSku: sku.fnSku
    });
  };

  const handleSaveEdit = (skuId: string) => {
    if (onUpdateSKU) {
      onUpdateSKU(skuId, editingSKU);
    }
    toast.success('SKU updated successfully');
    setEditingSkuId(null);
    setEditingSKU({});
  };

  const handleCancelEdit = () => {
    setEditingSkuId(null);
    setEditingSKU({});
  };

  const handleDeleteSKU = (skuId: string) => {
    if (onDeleteSKU) {
      onDeleteSKU(skuId);
    }
    toast.success('SKU deleted successfully');
  };

  const marketplaceUrl = getMarketplaceUrl(marketplace, marketplaceId);
  const idLabel = getMarketplaceIdLabel(marketplace);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#7cb342]" />
            {marketplace} Details
          </DialogTitle>
          <DialogDescription>
            {productTitle}
          </DialogDescription>
        </DialogHeader>

        {/* Marketplace ID Section */}
        {marketplaceId && (
          <Card className="border-l-4 border-l-[#7cb342]">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs text-muted-foreground">{idLabel}</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                      {marketplaceId}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        copyToClipboard(marketplaceId);
                        toast.success(`${idLabel} copied to clipboard`);
                      }}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                {marketplaceUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(marketplaceUrl, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    View Listing
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Separator />

        {/* SKUs Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-medium">Marketplace SKUs</h4>
              <p className="text-xs text-muted-foreground">
                Different fulfillment types for this product
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsAdding(true)}
              className="bg-[#7cb342] hover:bg-[#6a9c38]"
            >
              <Plus className="w-3 h-3 mr-2" />
              Add SKU
            </Button>
          </div>

          {/* Existing SKUs */}
          <div className="space-y-2">
            {skus.map((sku) => (
              <Card key={sku.id} className="border">
                <CardContent className="pt-4">
                  {editingSkuId === sku.id ? (
                    // Edit Mode
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs">SKU</Label>
                          <Input
                            value={editingSKU.sku || ''}
                            onChange={(e) => setEditingSKU({ ...editingSKU, sku: e.target.value })}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Fulfillment Type</Label>
                          <Input
                            value={editingSKU.type || ''}
                            onChange={(e) => setEditingSKU({ ...editingSKU, type: e.target.value })}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Quantity</Label>
                          <Input
                            type="number"
                            value={editingSKU.quantity || 0}
                            onChange={(e) => setEditingSKU({ ...editingSKU, quantity: parseInt(e.target.value) || 0 })}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Price ($)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={editingSKU.price || 0}
                            onChange={(e) => setEditingSKU({ ...editingSKU, price: parseFloat(e.target.value) || 0 })}
                            className="h-8 text-sm"
                          />
                        </div>
                        {marketplace.toLowerCase() === 'amazon' && (
                          <div className="col-span-2">
                            <Label className="text-xs">FN SKU (Optional)</Label>
                            <Input
                              value={editingSKU.fnSku || ''}
                              onChange={(e) => setEditingSKU({ ...editingSKU, fnSku: e.target.value })}
                              className="h-8 text-sm"
                              placeholder="X001ABC123"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleCancelEdit}
                        >
                          <X className="w-3 h-3 mr-1" />
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(sku.id)}
                          className="bg-[#7cb342] hover:bg-[#6a9c38]"
                        >
                          <Check className="w-3 h-3 mr-1" />
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Badge className={`${getFulfillmentColor(sku.type)} flex items-center gap-1`}>
                          {getFulfillmentIcon(sku.type)}
                          {sku.type}
                        </Badge>
                        <div>
                          <div className="flex items-center gap-2">
                            <code className="text-sm font-mono">{sku.sku}</code>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                copyToClipboard(sku.sku);
                                toast.success('SKU copied');
                              }}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          {sku.fnSku && (
                            <p className="text-xs text-muted-foreground mt-1">
                              FN SKU: {sku.fnSku}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium">{sku.quantity} units</p>
                          <p className="text-xs text-muted-foreground">${sku.price.toFixed(2)}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStartEdit(sku)}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSKU(sku.id)}
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add New SKU Form */}
          {isAdding && (
            <Card className="border-2 border-dashed border-[#7cb342] mt-3">
              <CardContent className="pt-4">
                <h5 className="text-sm font-medium mb-3">Add New Marketplace SKU</h5>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">SKU *</Label>
                      <Input
                        value={newSKU.sku}
                        onChange={(e) => setNewSKU({ ...newSKU, sku: e.target.value })}
                        placeholder="e.g., FBA-PROD-001"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Fulfillment Type *</Label>
                      <select
                        value={newSKU.type}
                        onChange={(e) => setNewSKU({ ...newSKU, type: e.target.value })}
                        className="w-full h-8 text-sm border border-input bg-background px-3 py-1 rounded-md"
                      >
                        <option value="FBA">FBA (Fulfillment by Amazon)</option>
                        <option value="FBM">FBM (Fulfillment by Merchant)</option>
                        <option value="WFS">WFS (Walmart Fulfillment)</option>
                        <option value="SFP">SFP (Seller Fulfilled Prime)</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs">Quantity</Label>
                      <Input
                        type="number"
                        value={newSKU.quantity}
                        onChange={(e) => setNewSKU({ ...newSKU, quantity: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Price ($)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newSKU.price}
                        onChange={(e) => setNewSKU({ ...newSKU, price: parseFloat(e.target.value) || 0 })}
                        placeholder="0.00"
                        className="h-8 text-sm"
                      />
                    </div>
                    {marketplace.toLowerCase() === 'amazon' && (
                      <div className="col-span-2">
                        <Label className="text-xs">FN SKU (Optional)</Label>
                        <Input
                          value={newSKU.fnSku}
                          onChange={(e) => setNewSKU({ ...newSKU, fnSku: e.target.value })}
                          placeholder="X001ABC123"
                          className="h-8 text-sm"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Amazon's internal Fulfillment Network SKU
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsAdding(false);
                        setNewSKU({ sku: '', type: 'FBA', quantity: 0, price: 0, fnSku: '' });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAddSKU}
                      className="bg-[#7cb342] hover:bg-[#6a9c38]"
                    >
                      <Plus className="w-3 h-3 mr-2" />
                      Add SKU
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {skus.length === 0 && !isAdding && (
            <div className="text-center py-8 border-2 border-dashed rounded-lg">
              <Package className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground mb-3">
                No marketplace SKUs yet
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAdding(true)}
              >
                <Plus className="w-3 h-3 mr-2" />
                Add First SKU
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
