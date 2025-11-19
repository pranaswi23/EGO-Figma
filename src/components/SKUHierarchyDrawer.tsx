import { useState } from "react";
import { Button } from "./ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerTrigger } from "./ui/drawer";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Eye, Copy, Package, Globe, Factory, Tag, ShoppingCart, Network, ExternalLink } from "lucide-react";
import { copyToClipboard } from "../utils/clipboardUtils";
import { toast } from "sonner@2.0.3";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { type HierarchyLevel } from "../utils/skuHierarchyLevel";

interface SKUHierarchyDrawerProps {
  item: any;
  hierarchyData?: any;
  activeLevel?: HierarchyLevel;
}

export function SKUHierarchyDrawer({ item, hierarchyData, activeLevel = 'global' }: SKUHierarchyDrawerProps) {
  const [open, setOpen] = useState(false);

  const handleCopy = (value: string, label: string) => {
    copyToClipboard(value);
    toast.success(`${label} copied to clipboard`);
  };

  const isActiveLevel = (levelType: string) => {
    if (levelType === 'global' && activeLevel === 'global') return true;
    if (levelType === 'regional' && activeLevel === 'regional') return true;
    if (levelType === 'mfsku' && activeLevel === 'mfsku') return true;
    if (levelType === 'marketplace' && activeLevel === 'marketplace') return true;
    return false;
  };

  const InfoRow = ({ icon: Icon, label, value, badge, onCopy, hierarchyType }: any) => {
    const isActive = hierarchyType && isActiveLevel(hierarchyType);
    
    return (
      <div className={`flex items-center justify-between py-2 group rounded px-2 transition-colors ${
        isActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : ''
      }`}>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-[#7cb342]' : 'text-muted-foreground'}`} />
          <div className="flex flex-col gap-1 flex-1 min-w-0">
            <span className={`text-xs ${isActive ? 'text-[#7cb342] font-medium' : 'text-muted-foreground'}`}>
              {label}
            </span>
            <div className="flex items-center gap-2">
              <code className={`text-sm font-mono ${isActive ? 'font-medium' : ''}`}>{value}</code>
              {badge}
            </div>
          </div>
        </div>
        {onCopy && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100"
            onClick={() => onCopy()}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    );
  };

  return (
    <TooltipProvider>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="flex items-center gap-2 flex-1">
              <span className="text-sm text-muted-foreground">Global SKU:</span>
              <code className="text-sm font-mono">{item.sku}</code>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                >
                  <Eye className="h-4 w-4 text-[#7cb342]" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View detailed SKU hierarchy</TooltipContent>
            </Tooltip>
          </div>
        </DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle className="flex items-center gap-2">
              <Network className="h-5 w-5 text-[#7cb342]" />
              SKU Hierarchy Details
            </DrawerTitle>
            <DrawerDescription>
              Complete product hierarchy from Global SKU to Marketplace SKUs
            </DrawerDescription>
          </DrawerHeader>
          
          <div className="overflow-y-auto px-4 pb-4">
            <div className="max-w-4xl mx-auto space-y-4">
              {/* Global SKU Section */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#7cb342]" />
                    Global SKU
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <InfoRow
                    icon={Package}
                    label="Global Product Identifier"
                    value={item.sku}
                    onCopy={() => handleCopy(item.sku, 'Global SKU')}
                    hierarchyType="global"
                  />
                  {item.title && (
                    <div className="pt-2 border-t mt-2">
                      <p className="text-sm">{item.title}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Regional SKUs */}
              {(hierarchyData?.regionalSkus && hierarchyData.regionalSkus.length > 0 
                ? hierarchyData.regionalSkus 
                : [
                    // DUMMY DATA - Full 6-level hierarchy example
                    {
                      sku: `${item.sku}-US`,
                      region: "United States",
                      packSize: "Single Unit",
                      mfsku: `MF-${item.sku}-US-001`,
                      marketplaceIds: [
                        {
                          marketplace: "Amazon",
                          marketplaceId: `B0${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
                          marketplaceSkus: [
                            { sku: `FBA-${item.sku}-001`, fulfillmentType: "FBA", quantity: 150, price: 29.99 },
                            { sku: `FBM-${item.sku}-001`, fulfillmentType: "FBM", quantity: 75, price: 27.99 }
                          ]
                        },
                        {
                          marketplace: "Walmart",
                          marketplaceId: `WM-${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
                          marketplaceSkus: [
                            { sku: `WFS-${item.sku}-001`, fulfillmentType: "WFS", quantity: 100, price: 28.99 }
                          ]
                        }
                      ]
                    },
                    {
                      sku: `${item.sku}-EU`,
                      region: "Europe",
                      packSize: "2-Pack",
                      bundleType: "Bundle",
                      mfsku: `MF-${item.sku}-EU-002`,
                      marketplaceIds: [
                        {
                          marketplace: "Amazon",
                          marketplaceId: `B0${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
                          marketplaceSkus: [
                            { sku: `FBA-${item.sku}-EU-001`, fulfillmentType: "FBA", quantity: 200, price: 54.99 }
                          ]
                        }
                      ]
                    },
                    {
                      sku: `${item.sku}-CA`,
                      region: "Canada",
                      mfsku: `MF-${item.sku}-CA-003`,
                      marketplaceIds: [
                        {
                          marketplace: "Amazon",
                          marketplaceId: `B0${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
                          marketplaceSkus: [
                            { sku: `FBA-${item.sku}-CA-001`, fulfillmentType: "FBA", quantity: 80, price: 34.99 }
                          ]
                        },
                        {
                          marketplace: "eBay",
                          marketplaceId: `EB-${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
                          marketplaceSkus: [
                            { sku: `EBAY-${item.sku}-CA-001`, fulfillmentType: "FBM", quantity: 50, price: 32.99 }
                          ]
                        }
                      ]
                    }
                  ]
              ).map((regional: any, rIdx: number) => (
                <Card key={rIdx}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Globe className="h-4 w-4 text-[#ff8c42]" />
                      Regional SKU
                      {regional.region && (
                        <Badge variant="outline">{regional.region}</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <InfoRow
                      icon={Globe}
                      label="Regional Product SKU"
                      value={regional.sku}
                      onCopy={() => handleCopy(regional.sku, 'Regional SKU')}
                      hierarchyType="regional"
                    />

                    {/* MFSKU (if exists) */}
                    {regional.mfsku && (
                      <div className="ml-4 border-l-2 border-muted pl-4">
                        <InfoRow
                          icon={Factory}
                          label="Manufacturer SKU (MFSKU)"
                          value={regional.mfsku}
                          badge={
                            <div className="flex gap-1">
                              {regional.packSize && (
                                <Badge variant="outline" className="text-xs">{regional.packSize}</Badge>
                              )}
                              {regional.bundleType && (
                                <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-300">
                                  {regional.bundleType}
                                </Badge>
                              )}
                            </div>
                          }
                          onCopy={() => handleCopy(regional.mfsku, 'MFSKU')}
                          hierarchyType="mfsku"
                        />
                      </div>
                    )}

                    {/* Marketplace IDs */}
                    {regional.marketplaceIds?.map((marketplace: any, mpIdx: number) => (
                      <div key={mpIdx} className="ml-4 space-y-2 border-l-2 border-muted pl-4">
                        <InfoRow
                          icon={Tag}
                          label={
                            marketplace.marketplace === 'Amazon'
                              ? 'Amazon ASIN'
                              : `${marketplace.marketplace} Product ID`
                          }
                          value={marketplace.marketplaceId}
                          badge={
                            <Badge variant="outline" className="text-xs">
                              {marketplace.marketplace}
                            </Badge>
                          }
                          onCopy={() =>
                            handleCopy(
                              marketplace.marketplaceId,
                              marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID'
                            )
                          }
                        />

                        {/* Marketplace SKUs */}
                        {marketplace.marketplaceSkus?.length > 0 && (
                          <div className="ml-4 space-y-2 border-l-2 border-[#7cb342] pl-4 pt-2">
                            <p className="text-xs font-medium flex items-center gap-2">
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Marketplace SKUs ({marketplace.marketplaceSkus.length})
                            </p>
                            {marketplace.marketplaceSkus.map((mkSku: any, skuIdx: number) => {
                              const isMarketplaceActive = activeLevel === 'marketplace';
                              return (
                                <div
                                  key={skuIdx}
                                  className={`flex items-center justify-between py-2 px-3 rounded group transition-colors ${
                                    isMarketplaceActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : 'bg-muted/50'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 flex-1">
                                    <Badge
                                      variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                                    >
                                      {mkSku.fulfillmentType}
                                    </Badge>
                                    <code className={`text-sm font-mono ${isMarketplaceActive ? 'font-medium' : ''}`}>
                                      {mkSku.sku}
                                    </code>
                                    <span className="text-sm text-muted-foreground">
                                      {mkSku.quantity} units @ ${mkSku.price?.toFixed(2) || '0.00'}
                                    </span>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100"
                                    onClick={() =>
                                      handleCopy(mkSku.sku, `${mkSku.fulfillmentType} SKU`)
                                    }
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}


            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </TooltipProvider>
  );
}
