import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import {
  Globe, MapPin, ShoppingCart, Box, Package, ChevronRight, ChevronDown,
  ExternalLink, Copy, Edit, Trash2, Plus, AlertCircle
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { skuHierarchyService, GlobalSKU } from "../utils/skuHierarchyService";
import { hierarchyTransformer } from "../utils/hierarchyTransformer";
import { copyToClipboard } from "../utils/clipboardUtils";

interface SKURelationshipViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sku: string; // Can be Global, Regional, or Marketplace SKU
}

export default function SKURelationshipViewer({
  open,
  onOpenChange,
  sku
}: SKURelationshipViewerProps) {
  const [hierarchy, setHierarchy] = useState<GlobalSKU | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedRegional, setExpandedRegional] = useState<Set<string>>(new Set());
  const [expandedMarketplace, setExpandedMarketplace] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open && sku) {
      loadHierarchy();
    }
  }, [open, sku]);

  const loadHierarchy = async () => {
    setLoading(true);
    try {
      // Try to find the hierarchy for this SKU
      const foundHierarchy = await hierarchyTransformer.findHierarchyBySKU(sku);
      
      if (foundHierarchy) {
        setHierarchy(foundHierarchy);
        // Auto-expand all for viewing
        const regionalIds = foundHierarchy.regionalSkus?.map(r => r.id || r.sku) || [];
        setExpandedRegional(new Set(regionalIds));
        
        const marketplaceIds: string[] = [];
        foundHierarchy.regionalSkus?.forEach(r => {
          r.marketplaceIds?.forEach(m => marketplaceIds.push(m.id || m.marketplaceId));
        });
        setExpandedMarketplace(new Set(marketplaceIds));
      } else {
        toast.error(`No SKU hierarchy found for ${sku}`);
      }
    } catch (error) {
      console.error('Load hierarchy error:', error);
      toast.error('Failed to load SKU relationships');
    } finally {
      setLoading(false);
    }
  };

  const toggleRegional = (id: string) => {
    setExpandedRegional(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleMarketplace = (id: string) => {
    setExpandedMarketplace(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleCopy = async (text: string, label: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      toast.success(`Copied ${label}: ${text}`);
    }
  };

  const renderMarketplaceListings = (listings: any[], copyHandler: (text: string, label: string) => void) => {
    return (
      <div className="ml-4 mt-2 space-y-2">
        {listings.map((listing: any) => (
          <Card key={listing.id} className="border border-amber-200 bg-amber-50/50">
            <CardHeader className="py-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-3 w-3 text-amber-600" />
                  <span className="text-sm font-medium">{listing.marketplace}</span>
                  <Badge variant="outline" className="text-xs">
                    {(listing.identifiers || []).length} Identifier(s)
                  </Badge>
                </div>
                <Badge variant="outline" className="bg-amber-100 text-xs">
                  Level 4 - Marketplace
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="py-2 space-y-2">
              {/* Marketplace Identifiers Level */}
              {listing.identifiers && listing.identifiers.length > 0 && (
                <div className="ml-2 space-y-2">
                  {listing.identifiers.map((identifier: any) => {
                    let identifierQty = 0;
                    (identifier.marketplaceSkus || []).forEach((msku: any) => {
                      identifierQty += msku.quantity || 0;
                    });

                    return (
                      <Card key={identifier.id} className="border border-cyan-200 bg-cyan-50/50">
                        <CardHeader className="py-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Tag className="h-3 w-3 text-cyan-600" />
                              <span className="text-xs text-muted-foreground">
                                {identifier.identifierType}:
                              </span>
                              <code className="text-xs bg-white px-1.5 py-0.5 rounded border">
                                {identifier.identifierValue}
                              </code>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-4 w-4 p-0"
                                onClick={() => copyHandler(identifier.identifierValue, identifier.identifierType)}
                              >
                                <Copy className="h-2.5 w-2.5" />
                              </Button>
                              {identifier.url && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-4 w-4 p-0"
                                  onClick={() => window.open(identifier.url, '_blank')}
                                >
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </Button>
                              )}
                            </div>
                            <Badge variant="outline" className="bg-cyan-100 text-xs">
                              Level 5 - Identifier
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="py-2 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{identifier.listingTitle}</span>
                            <Badge 
                              variant={identifier.status === 'Active' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {identifier.status}
                            </Badge>
                          </div>

                          {/* Marketplace SKUs Level (Final Level 6) */}
                          {identifier.marketplaceSkus && identifier.marketplaceSkus.length > 0 && (
                            <div className="ml-2 mt-2 space-y-1">
                              {identifier.marketplaceSkus.map((msku: any) => (
                                <div key={msku.id || msku.sku} className="flex items-center justify-between p-2 border rounded bg-gradient-to-r from-green-50 to-orange-50">
                                  <div className="flex items-center gap-2">
                                    <Box className="h-3 w-3 text-[#7cb342]" />
                                    <code className="text-xs font-medium">{msku.sku}</code>
                                    <Badge variant="outline" className="text-xs bg-white">
                                      {msku.fulfillmentType}
                                    </Badge>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-4 w-4 p-0"
                                      onClick={() => copyHandler(msku.sku, 'Marketplace SKU')}
                                    >
                                      <Copy className="h-2.5 w-2.5" />
                                    </Button>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-xs font-bold">{msku.quantity} units</p>
                                    <p className="text-xs text-muted-foreground">
                                      ${(msku.price || 0).toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                              <Badge variant="outline" className="text-xs bg-green-100 ml-2">
                                Level 6 - Individual SKUs
                              </Badge>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>SKU Relationships & Hierarchy</DialogTitle>
          <DialogDescription>
            View all related SKUs, pack sizes, bundles, and marketplace variations for {sku}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="text-center space-y-2">
              <Package className="h-12 w-12 animate-pulse mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading SKU relationships...</p>
            </div>
          </div>
        ) : !hierarchy ? (
          <div className="flex items-center justify-center p-12">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 mx-auto text-orange-500" />
              <div>
                <p className="font-medium">No Hierarchy Found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  SKU {sku} doesn't have a hierarchy structure yet.
                </p>
              </div>
              <Button onClick={() => {
                // TODO: Open hierarchy creation dialog
                toast.info('Create hierarchy feature coming soon!');
              }}>
                <Plus className="mr-2 h-4 w-4" />
                Create Hierarchy
              </Button>
            </div>
          </div>
        ) : (
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-4">
              {/* Global SKU Level */}
              <Card className="border-2 border-green-200 bg-green-50/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-green-600" />
                      <CardTitle className="text-lg">Global SKU (Master Product)</CardTitle>
                    </div>
                    <Badge variant="outline" className="bg-green-100">
                      Level 1
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-lg">{hierarchy.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="text-sm bg-white px-2 py-1 rounded border">
                          {hierarchy.sku}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => handleCopy(hierarchy.sku, 'Global SKU')}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total Quantity</p>
                      <p className="text-2xl font-bold">{hierarchy.totalQuantity || 0}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Brand:</span>
                      <span className="ml-2 font-medium">{hierarchy.brand}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Regional SKUs:</span>
                      <span className="ml-2 font-medium">{hierarchy.regionalSkus?.length || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Regional SKUs Level */}
              {hierarchy.regionalSkus && hierarchy.regionalSkus.length > 0 && (
                <div className="ml-8 space-y-3">
                  {hierarchy.regionalSkus.map((regional: any) => {
                    const regionalId = regional.id || regional.sku;
                    const isExpanded = expandedRegional.has(regionalId);
                    
                    let regionalQty = 0;
                    (regional.mfskus || []).forEach((mfsku: any) => {
                      (mfsku.marketplaceListings || []).forEach((listing: any) => {
                        (listing.identifiers || []).forEach((identifier: any) => {
                          (identifier.marketplaceSkus || []).forEach((msku: any) => {
                            regionalQty += msku.quantity || 0;
                          });
                        });
                      });
                    });

                    return (
                      <Card key={regionalId} className="border-2 border-blue-200 bg-blue-50/50">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                                onClick={() => toggleRegional(regionalId)}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                              <MapPin className="h-4 w-4 text-blue-600" />
                              <CardTitle className="text-base">Regional SKU</CardTitle>
                            </div>
                            <Badge variant="outline" className="bg-blue-100">
                              Level 2
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{regional.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <code className="text-xs bg-white px-2 py-1 rounded border">
                                  {regional.sku || regional.regionalSku}
                                </code>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-5 w-5 p-0"
                                  onClick={() => handleCopy(regional.sku || regional.regionalSku, 'Regional SKU')}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Quantity</p>
                              <p className="text-xl font-bold">{regionalQty}</p>
                            </div>
                          </div>

                          {regional.region && (
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              <span className="text-muted-foreground">Region:</span>
                              <Badge variant="outline">{regional.region}</Badge>
                            </div>
                          )}

                          {/* MFSKU Level */}
                          {isExpanded && regional.mfskus && regional.mfskus.length > 0 && (
                            <div className="ml-6 mt-4 space-y-3">
                              {regional.mfskus.map((mfsku: any) => {
                                const mfskuId = mfsku.id || mfsku.mfsku;
                                const isMfskuExpanded = expandedMarketplace.has(mfskuId);
                                
                                let mfskuQty = 0;
                                (mfsku.marketplaceListings || []).forEach((listing: any) => {
                                  (listing.identifiers || []).forEach((identifier: any) => {
                                    (identifier.marketplaceSkus || []).forEach((msku: any) => {
                                      mfskuQty += msku.quantity || 0;
                                    });
                                  });
                                });

                                return (
                                  <Card key={mfskuId} className="border border-purple-200 bg-purple-50/50">
                                    <CardHeader className="py-3">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-5 w-5 p-0"
                                            onClick={() => toggleMarketplace(mfskuId)}
                                          >
                                            {isMfskuExpanded ? (
                                              <ChevronDown className="h-3 w-3" />
                                            ) : (
                                              <ChevronRight className="h-3 w-3" />
                                            )}
                                          </Button>
                                          <Package className="h-3 w-3 text-purple-600" />
                                          <span className="text-sm font-medium font-mono">
                                            {mfsku.mfsku}
                                          </span>
                                          {mfsku.packSize && (
                                            <Badge variant="secondary" className="text-xs">
                                              {mfsku.packSize}
                                            </Badge>
                                          )}
                                        </div>
                                        <Badge variant="outline" className="bg-purple-100 text-xs">
                                          Level 3 - MFSKU
                                        </Badge>
                                      </div>
                                    </CardHeader>
                                    <CardContent className="py-2 space-y-2">
                                      <div className="flex items-center justify-between">
                                        <div className="text-xs text-muted-foreground">
                                          {(mfsku.marketplaceListings || []).length} Marketplace Listing(s)
                                        </div>
                                        <span className="text-sm font-medium">{mfskuQty} units</span>
                                      </div>

                                      {/* Marketplace Listings Level */}
                                      {isMfskuExpanded && mfsku.marketplaceListings && mfsku.marketplaceListings.length > 0 && renderMarketplaceListings(mfsku.marketplaceListings, handleCopy)}
                                    </CardContent>
                                  </Card>
                                );
                              })}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}

              {/* Summary Card */}
              <Card className="bg-gray-50 border-gray-200">
                <CardHeader>
                  <CardTitle className="text-sm">Hierarchy Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Regional SKUs</p>
                      <p className="text-xl font-bold">{hierarchy.regionalSkus?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">MFSKUs</p>
                      <p className="text-xl font-bold">
                        {(hierarchy.regionalSkus || []).reduce((sum: number, r: any) => 
                          sum + ((r.mfskus || []).length), 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Marketplace Listings</p>
                      <p className="text-xl font-bold">
                        {(hierarchy.regionalSkus || []).reduce((sum: number, r: any) => 
                          sum + ((r.mfskus || []).reduce((msum: number, m: any) => 
                            msum + ((m.marketplaceListings || []).length), 0)), 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Identifiers (ASINs/IDs)</p>
                      <p className="text-xl font-bold">
                        {(hierarchy.regionalSkus || []).reduce((sum: number, r: any) => 
                          sum + ((r.mfskus || []).reduce((msum: number, m: any) => 
                            msum + ((m.marketplaceListings || []).reduce((lsum: number, l: any) => 
                              lsum + ((l.identifiers || []).length), 0)), 0)), 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Individual SKUs</p>
                      <p className="text-xl font-bold">
                        {(hierarchy.regionalSkus || []).reduce((sum: number, r: any) => 
                          sum + ((r.mfskus || []).reduce((msum: number, m: any) => 
                            msum + ((m.marketplaceListings || []).reduce((lsum: number, l: any) => 
                              lsum + ((l.identifiers || []).reduce((isum: number, i: any) => 
                                isum + ((i.marketplaceSkus || []).length), 0)), 0)), 0)), 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Units</p>
                      <p className="text-xl font-bold">{hierarchy.totalQuantity || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
