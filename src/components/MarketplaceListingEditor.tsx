import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Plus, Trash2, Save, Package, DollarSign, BarChart3, Image, FileText, Tags } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface MarketplaceSKU {
  id: string;
  sku: string;
  fulfillmentType: 'FBA' | 'FBM' | 'WFS' | 'SFP' | 'Seller' | 'Other';
  fnSku?: string;
  quantity: number;
  reorderPoint?: number;
  price: number;
  cogs?: number;
  sales?: number;
  status: 'Available' | 'Out of stock' | 'Low Stock' | 'Reserved';
  condition: 'New' | 'Refurbished' | 'Used';
  notes?: string;
}

interface MarketplaceListing {
  id: string;
  marketplace: string;
  marketplaceId: string;
  status: 'Active' | 'Inactive' | 'Suppressed' | 'Draft';
  listingTitle: string;
  bulletPoints?: string[];
  description?: string;
  keywords?: string[];
  images?: string[];
  marketplaceSkus: MarketplaceSKU[];
}

interface MarketplaceListingEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: MarketplaceListing | null;
  globalSku: string;
  regionalSku: string;
  onSave: (listing: MarketplaceListing) => void;
}

export function MarketplaceListingEditor({
  open,
  onOpenChange,
  listing,
  globalSku,
  regionalSku,
  onSave
}: MarketplaceListingEditorProps) {
  const [editedListing, setEditedListing] = useState<MarketplaceListing | null>(listing);
  const [newBulletPoint, setNewBulletPoint] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newImage, setNewImage] = useState("");

  if (!editedListing) return null;

  const updateListing = (field: keyof MarketplaceListing, value: any) => {
    setEditedListing(prev => prev ? { ...prev, [field]: value } : null);
  };

  const updateMarketplaceSKU = (index: number, field: keyof MarketplaceSKU, value: any) => {
    setEditedListing(prev => {
      if (!prev) return null;
      const newSkus = [...prev.marketplaceSkus];
      newSkus[index] = { ...newSkus[index], [field]: value };
      return { ...prev, marketplaceSkus: newSkus };
    });
  };

  const addMarketplaceSKU = () => {
    const newSKU: MarketplaceSKU = {
      id: `new-${Date.now()}`,
      sku: `${regionalSku}-NEW`,
      fulfillmentType: 'FBA',
      quantity: 0,
      price: 0,
      status: 'Available',
      condition: 'New'
    };
    setEditedListing(prev => prev ? {
      ...prev,
      marketplaceSkus: [...prev.marketplaceSkus, newSKU]
    } : null);
  };

  const removeMarketplaceSKU = (index: number) => {
    setEditedListing(prev => {
      if (!prev) return null;
      const newSkus = prev.marketplaceSkus.filter((_, i) => i !== index);
      return { ...prev, marketplaceSkus: newSkus };
    });
  };

  const addBulletPoint = () => {
    if (!newBulletPoint.trim()) return;
    setEditedListing(prev => prev ? {
      ...prev,
      bulletPoints: [...(prev.bulletPoints || []), newBulletPoint.trim()]
    } : null);
    setNewBulletPoint("");
  };

  const removeBulletPoint = (index: number) => {
    setEditedListing(prev => {
      if (!prev) return null;
      const newBullets = (prev.bulletPoints || []).filter((_, i) => i !== index);
      return { ...prev, bulletPoints: newBullets };
    });
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    setEditedListing(prev => prev ? {
      ...prev,
      keywords: [...(prev.keywords || []), newKeyword.trim()]
    } : null);
    setNewKeyword("");
  };

  const removeKeyword = (index: number) => {
    setEditedListing(prev => {
      if (!prev) return null;
      const newKeywords = (prev.keywords || []).filter((_, i) => i !== index);
      return { ...prev, keywords: newKeywords };
    });
  };

  const addImage = () => {
    if (!newImage.trim()) return;
    setEditedListing(prev => prev ? {
      ...prev,
      images: [...(prev.images || []), newImage.trim()]
    } : null);
    setNewImage("");
  };

  const removeImage = (index: number) => {
    setEditedListing(prev => {
      if (!prev) return null;
      const newImages = (prev.images || []).filter((_, i) => i !== index);
      return { ...prev, images: newImages };
    });
  };

  const handleSave = () => {
    if (!editedListing) return;
    onSave(editedListing);
    toast.success('Marketplace Listing Updated', {
      description: `Changes saved for ${editedListing.marketplace} listing`
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {editedListing.marketplace} Listing</DialogTitle>
          <DialogDescription>
            Global SKU: <span className="font-mono">{globalSku}</span> • Regional SKU: <span className="font-mono">{regionalSku}</span>
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="content" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="skus">SKUs & Inventory</TabsTrigger>
            <TabsTrigger value="images">Images</TabsTrigger>
            <TabsTrigger value="seo">SEO & Keywords</TabsTrigger>
          </TabsList>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-4">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="marketplace-id">Marketplace ID (ASIN / Item ID)</Label>
                <Input
                  id="marketplace-id"
                  value={editedListing.marketplaceId}
                  onChange={(e) => updateListing('marketplaceId', e.target.value)}
                  placeholder="B08N5WRTVS"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={editedListing.status}
                  onValueChange={(value) => updateListing('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="Suppressed">Suppressed</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="title">Listing Title</Label>
                <Input
                  id="title"
                  value={editedListing.listingTitle}
                  onChange={(e) => updateListing('listingTitle', e.target.value)}
                  placeholder="Product title as shown on marketplace"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editedListing.description || ''}
                  onChange={(e) => updateListing('description', e.target.value)}
                  placeholder="Product description"
                  rows={4}
                />
              </div>

              <div className="grid gap-2">
                <Label>Bullet Points</Label>
                <div className="space-y-2">
                  {(editedListing.bulletPoints || []).map((bullet, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input value={bullet} disabled className="flex-1" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeBulletPoint(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Input
                      value={newBulletPoint}
                      onChange={(e) => setNewBulletPoint(e.target.value)}
                      placeholder="Add bullet point"
                      onKeyPress={(e) => e.key === 'Enter' && addBulletPoint()}
                    />
                    <Button onClick={addBulletPoint} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* SKUs & Inventory Tab */}
          <TabsContent value="skus" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Marketplace SKUs</h3>
              <Button onClick={addMarketplaceSKU} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add SKU
              </Button>
            </div>

            {editedListing.marketplaceSkus.map((msku, index) => (
              <Card key={msku.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-mono">{msku.sku}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={msku.status === 'Available' ? 'default' : 'secondary'}>
                        {msku.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMarketplaceSKU(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>SKU</Label>
                    <Input
                      value={msku.sku}
                      onChange={(e) => updateMarketplaceSKU(index, 'sku', e.target.value)}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Fulfillment Type</Label>
                    <Select
                      value={msku.fulfillmentType}
                      onValueChange={(value) => updateMarketplaceSKU(index, 'fulfillmentType', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FBA">FBA</SelectItem>
                        <SelectItem value="FBM">FBM</SelectItem>
                        <SelectItem value="WFS">WFS (Walmart)</SelectItem>
                        <SelectItem value="SFP">SFP</SelectItem>
                        <SelectItem value="Seller">Seller Fulfilled</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {msku.fulfillmentType === 'FBA' && (
                    <div className="grid gap-2">
                      <Label>FN SKU</Label>
                      <Input
                        value={msku.fnSku || ''}
                        onChange={(e) => updateMarketplaceSKU(index, 'fnSku', e.target.value)}
                        placeholder="X001ABC123"
                      />
                    </div>
                  )}

                  <div className="grid gap-2">
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      value={msku.quantity}
                      onChange={(e) => updateMarketplaceSKU(index, 'quantity', parseInt(e.target.value))}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Reorder Point</Label>
                    <Input
                      type="number"
                      value={msku.reorderPoint || 0}
                      onChange={(e) => updateMarketplaceSKU(index, 'reorderPoint', parseInt(e.target.value))}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={msku.price}
                      onChange={(e) => updateMarketplaceSKU(index, 'price', parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>COGS</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={msku.cogs || 0}
                      onChange={(e) => updateMarketplaceSKU(index, 'cogs', parseFloat(e.target.value))}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Condition</Label>
                    <Select
                      value={msku.condition}
                      onValueChange={(value) => updateMarketplaceSKU(index, 'condition', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="New">New</SelectItem>
                        <SelectItem value="Refurbished">Refurbished</SelectItem>
                        <SelectItem value="Used">Used</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2 col-span-2">
                    <Label>Notes</Label>
                    <Textarea
                      value={msku.notes || ''}
                      onChange={(e) => updateMarketplaceSKU(index, 'notes', e.target.value)}
                      placeholder="Internal notes"
                      rows={2}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Images Tab */}
          <TabsContent value="images" className="space-y-4">
            <div className="grid gap-2">
              <Label>Product Images</Label>
              <div className="space-y-2">
                {(editedListing.images || []).map((image, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <img src={image} alt={`Product ${index + 1}`} className="w-16 h-16 object-cover rounded border" />
                    <Input value={image} disabled className="flex-1" />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeImage(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Input
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="Image URL"
                    onKeyPress={(e) => e.key === 'Enter' && addImage()}
                  />
                  <Button onClick={addImage} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* SEO & Keywords Tab */}
          <TabsContent value="seo" className="space-y-4">
            <div className="grid gap-2">
              <Label>Search Keywords</Label>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {(editedListing.keywords || []).map((keyword, index) => (
                    <Badge key={index} variant="outline" className="gap-2">
                      {keyword}
                      <button
                        onClick={() => removeKeyword(index)}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Add keyword"
                    onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                  />
                  <Button onClick={addKeyword} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
