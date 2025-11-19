import { useState } from "react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Badge } from "./ui/badge";
import { Network, Copy, Package, Globe, Factory, Tag, ShoppingCart } from "lucide-react";
import { copyToClipboard } from "../utils/clipboardUtils";
import { toast } from "sonner@2.0.3";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { type HierarchyLevel } from "../utils/skuHierarchyLevel";

interface SKUHierarchyTreePopoverProps {
  item: any;
  hierarchyData?: any;
  activeLevel?: HierarchyLevel;
}

export function SKUHierarchyTreePopover({ item, hierarchyData, activeLevel = 'global' }: SKUHierarchyTreePopoverProps) {
  const [open, setOpen] = useState(false);

  const handleCopy = (value: string, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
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

  const TreeNode = ({ icon: Icon, label, value, children, badge, level = 0, hierarchyType }: any) => {
    const isActive = hierarchyType && isActiveLevel(hierarchyType);
    
    return (
      <div className={`flex flex-col ${level > 0 ? 'ml-4 border-l-2 border-muted pl-3' : ''}`}>
        <div className={`flex items-center gap-2 py-1.5 group rounded px-2 transition-colors ${
          isActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : ''
        }`}>
          <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-[#7cb342]' : 'text-muted-foreground'}`} />
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className={`text-xs whitespace-nowrap ${isActive ? 'text-[#7cb342] font-medium' : 'text-muted-foreground'}`}>
              {label}:
            </span>
            <code className={`text-xs font-mono truncate ${isActive ? 'font-medium' : ''}`}>{value}</code>
            {badge && badge}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => handleCopy(value, label, e)}
          >
            <Copy className="h-3 w-3" />
          </Button>
        </div>
        {children && <div className="mt-1">{children}</div>}
      </div>
    );
  };

  return (
    <TooltipProvider>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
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
                  <Network className="h-4 w-4 text-[#7cb342]" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View full SKU hierarchy</TooltipContent>
            </Tooltip>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-96" align="start">
          <div className="space-y-2">
            <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
              <Network className="h-4 w-4 text-[#7cb342]" />
              SKU Hierarchy Tree
            </h4>

            {/* Global SKU (Level 1) */}
            <TreeNode icon={Package} label="Global SKU" value={item.globalSku || item.sku} level={0} hierarchyType="global">
              {/* Regional SKUs (Level 2) */}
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
                <TreeNode
                  key={rIdx}
                  icon={Globe}
                  label="Regional SKU"
                  value={regional.sku}
                  badge={
                    regional.region && (
                      <Badge variant="outline" className="text-xs">
                        {regional.region}
                      </Badge>
                    )
                  }
                  level={1}
                  hierarchyType="regional"
                >
                  {/* MFSKU (Level 3) - Only show if it exists */}
                  {regional.mfsku && (
                    <TreeNode
                      icon={Factory}
                      label="MFSKU"
                      value={regional.mfsku}
                      badge={
                        (regional.packSize || regional.bundleType) && (
                          <div className="flex gap-1">
                            {regional.packSize && (
                              <Badge variant="outline" className="text-xs">
                                {regional.packSize}
                              </Badge>
                            )}
                            {regional.bundleType && (
                              <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-300">
                                {regional.bundleType}
                              </Badge>
                            )}
                          </div>
                        )
                      }
                      level={2}
                      hierarchyType="mfsku"
                    >
                      {/* Marketplace IDs (Level 4-5) */}
                      {regional.marketplaceIds?.map((marketplace: any, mpIdx: number) => (
                        <TreeNode
                          key={mpIdx}
                          icon={Tag}
                          label={marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID'}
                          value={marketplace.marketplaceId}
                          badge={
                            <Badge variant="outline" className="text-xs">
                              {marketplace.marketplace}
                            </Badge>
                          }
                          level={3}
                          hierarchyType="marketplace"
                        >
                          {/* Marketplace SKUs (Level 6 - FBA/FBM/WFS) */}
                          {marketplace.marketplaceSkus?.map((mkSku: any, skuIdx: number) => {
                            const isMarketplaceActive = activeLevel === 'marketplace';
                            return (
                              <div
                                key={skuIdx}
                                className={`flex items-center gap-2 py-1.5 ml-4 group rounded px-2 transition-colors ${
                                  isMarketplaceActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : ''
                                }`}
                              >
                                <ShoppingCart className={`h-3 w-3 ${isMarketplaceActive ? 'text-[#7cb342]' : 'text-muted-foreground'}`} />
                                <Badge
                                  variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                                  className="text-xs"
                                >
                                  {mkSku.fulfillmentType}
                                </Badge>
                                <code className={`text-xs font-mono ${isMarketplaceActive ? 'font-medium' : ''}`}>{mkSku.sku}</code>
                                <span className="text-xs text-muted-foreground">
                                  ({mkSku.quantity} units @ ${mkSku.price?.toFixed(2) || '0.00'})
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
                                  onClick={(e) => handleCopy(mkSku.sku, `${mkSku.fulfillmentType} SKU`, e)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            );
                          })}
                        </TreeNode>
                      ))}
                    </TreeNode>
                  )}
                  
                  {/* If no MFSKU, show marketplaces directly under regional SKU */}
                  {!regional.mfsku && regional.marketplaceIds?.map((marketplace: any, mpIdx: number) => (
                    <TreeNode
                      key={mpIdx}
                      icon={Tag}
                      label={marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID'}
                      value={marketplace.marketplaceId}
                      badge={
                        <Badge variant="outline" className="text-xs">
                          {marketplace.marketplace}
                        </Badge>
                      }
                      level={2}
                      hierarchyType="marketplace"
                    >
                      {/* Marketplace SKUs (FBA/FBM/WFS) */}
                      {marketplace.marketplaceSkus?.map((mkSku: any, skuIdx: number) => {
                        const isMarketplaceActive = activeLevel === 'marketplace';
                        return (
                          <div
                            key={skuIdx}
                            className={`flex items-center gap-2 py-1.5 ml-4 group rounded px-2 transition-colors ${
                              isMarketplaceActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : ''
                            }`}
                          >
                            <ShoppingCart className={`h-3 w-3 ${isMarketplaceActive ? 'text-[#7cb342]' : 'text-muted-foreground'}`} />
                            <Badge
                              variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {mkSku.fulfillmentType}
                            </Badge>
                            <code className={`text-xs font-mono ${isMarketplaceActive ? 'font-medium' : ''}`}>{mkSku.sku}</code>
                            <span className="text-xs text-muted-foreground">
                              ({mkSku.quantity} units @ ${mkSku.price?.toFixed(2) || '0.00'})
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
                              onClick={(e) => handleCopy(mkSku.sku, `${mkSku.fulfillmentType} SKU`, e)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        );
                      })}
                    </TreeNode>
                  ))}
                </TreeNode>
              ))}
            </TreeNode>

            {!hierarchyData?.regionalSkus?.length && (
              <p className="text-xs text-muted-foreground mt-4 text-center">
                No hierarchy data available. Use the Product Hierarchy Editor to create a full 6-level hierarchy for this product.
              </p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </TooltipProvider>
  );
}
