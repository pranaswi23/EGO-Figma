import { useState } from "react";
import { ChevronRight, ChevronDown, Copy, Package, Globe, Factory, Tag, ShoppingCart } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { copyToClipboard } from "../utils/clipboardUtils";
import { toast } from "sonner@2.0.3";
import { type HierarchyLevel } from "../utils/skuHierarchyLevel";

interface SKUHierarchyInlineTreeProps {
  item: any;
  hierarchyData?: any;
  activeLevel?: HierarchyLevel;
}

export function SKUHierarchyInlineTree({ item, hierarchyData, activeLevel = 'global' }: SKUHierarchyInlineTreeProps) {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const handleCopy = (value: string, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    copyToClipboard(value);
    toast.success(`${label} copied to clipboard`);
  };

  const isExpanded = (nodeId: string) => expandedNodes.has(nodeId);

  const isActiveLevel = (hierarchyType?: string) => {
    if (hierarchyType === 'global' && activeLevel === 'global') return true;
    if (hierarchyType === 'regional' && activeLevel === 'regional') return true;
    if (hierarchyType === 'mfsku' && activeLevel === 'mfsku') return true;
    if (hierarchyType === 'marketplace' && activeLevel === 'marketplace') return true;
    return false;
  };

  const TreeRow = ({
    id,
    icon: Icon,
    label,
    value,
    hasChildren,
    level = 0,
    badge,
    quantity,
    price,
    hierarchyType
  }: any) => {
    const expanded = isExpanded(id);
    const indent = level * 20;
    const isActive = isActiveLevel(hierarchyType);

    return (
      <div
        className={`flex items-center gap-2 py-1 rounded group transition-colors ${
          isActive ? 'bg-[#7cb342]/10 ring-1 ring-[#7cb342]/30' : 'hover:bg-muted/50'
        }`}
        style={{ paddingLeft: `${indent}px` }}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0"
            onClick={() => toggleNode(id)}
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </Button>
        ) : (
          <div className="w-5" />
        )}

        <Icon className={`h-3.5 w-3.5 flex-shrink-0 ${isActive ? 'text-[#7cb342]' : 'text-muted-foreground'}`} />
        
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className={`text-xs whitespace-nowrap ${isActive ? 'text-[#7cb342] font-medium' : 'text-muted-foreground'}`}>
            {label}
          </span>
          <code className={`text-xs font-mono truncate ${isActive ? 'font-medium' : ''}`}>{value}</code>
          {badge}
          {quantity !== undefined && (
            <span className="text-xs text-muted-foreground">
              ({quantity} units{price ? ` @ $${price.toFixed(2)}` : ''})
            </span>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
          onClick={(e) => handleCopy(value, label, e)}
        >
          <Copy className="h-3 w-3" />
        </Button>
      </div>
    );
  };

  // Determine if we have real data or will use dummy data
  const regionalData = hierarchyData?.regionalSkus && hierarchyData.regionalSkus.length > 0 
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
      ];

  const hasHierarchy = regionalData.length > 0;
  const globalId = `global-${item.sku}`;

  return (
    <div className="space-y-0.5 w-full">
      {/* Global SKU */}
      <TreeRow
        id={globalId}
        icon={Package}
        label="Global SKU"
        value={item.sku}
        hasChildren={hasHierarchy}
        level={0}
        hierarchyType="global"
      />

      {/* Regional SKUs (Level 2) */}
      {isExpanded(globalId) && regionalData.map((regional: any, rIdx: number) => {
        const regionalId = `regional-${rIdx}`;
        const hasMfsku = !!regional.mfsku;
        const hasMarketplaceIds = regional.marketplaceIds?.length > 0;
        const hasChildren = hasMfsku || hasMarketplaceIds;

        return (
          <div key={rIdx}>
            {/* Level 2: Regional SKU */}
            <TreeRow
              id={regionalId}
              icon={Globe}
              label="Regional SKU"
              value={regional.sku}
              hasChildren={hasChildren}
              level={1}
              hierarchyType="regional"
              badge={
                regional.region && (
                  <Badge variant="outline" className="text-xs">
                    {regional.region}
                  </Badge>
                )
              }
            />

            {isExpanded(regionalId) && (
              <>
                {/* Level 3: MFSKU (if exists) */}
                {regional.mfsku && (
                  <>
                    {(() => {
                      const mfskuId = `mfsku-${rIdx}`;
                      const hasMfskuChildren = regional.marketplaceIds?.length > 0;
                      
                      return (
                        <>
                          <TreeRow
                            id={mfskuId}
                            icon={Factory}
                            label="MFSKU"
                            value={regional.mfsku}
                            hasChildren={hasMfskuChildren}
                            level={2}
                            hierarchyType="mfsku"
                            badge={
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
                            }
                          />

                          {/* Marketplace IDs under MFSKU */}
                          {isExpanded(mfskuId) && regional.marketplaceIds?.map((marketplace: any, mpIdx: number) => {
                            const marketplaceId = `marketplace-${rIdx}-${mpIdx}`;
                            const hasMarketplaceSkus = marketplace.marketplaceSkus?.length > 0;

                            return (
                              <div key={mpIdx}>
                                <TreeRow
                                  id={marketplaceId}
                                  icon={Tag}
                                  label={marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID'}
                                  value={marketplace.marketplaceId}
                                  hasChildren={hasMarketplaceSkus}
                                  level={3}
                                  badge={
                                    <Badge variant="outline" className="text-xs bg-[#ff8c42]/10 text-[#ff8c42] border-[#ff8c42]/30">
                                      {marketplace.marketplace}
                                    </Badge>
                                  }
                                />

                                {/* Individual Marketplace SKUs (FBA, FBM, WFS, etc.) */}
                                {isExpanded(marketplaceId) && marketplace.marketplaceSkus?.map((mkSku: any, skuIdx: number) => (
                                  <TreeRow
                                    key={skuIdx}
                                    id={`mksku-${rIdx}-${mpIdx}-${skuIdx}`}
                                    icon={ShoppingCart}
                                    label={mkSku.fulfillmentType}
                                    value={mkSku.sku}
                                    hasChildren={false}
                                    level={4}
                                    hierarchyType="marketplace"
                                    badge={
                                      <Badge
                                        variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                                        className="text-xs"
                                      >
                                        {mkSku.fulfillmentType}
                                      </Badge>
                                    }
                                    quantity={mkSku.quantity}
                                    price={mkSku.price}
                                  />
                                ))}
                              </div>
                            );
                          })}
                        </>
                      );
                    })()}
                  </>
                )}

                {/* If no MFSKU, show marketplaces directly under regional SKU */}
                {!regional.mfsku && regional.marketplaceIds?.map((marketplace: any, mpIdx: number) => {
                  const marketplaceId = `marketplace-${rIdx}-${mpIdx}`;
                  const hasMarketplaceSkus = marketplace.marketplaceSkus?.length > 0;

                  return (
                    <div key={mpIdx}>
                      <TreeRow
                        id={marketplaceId}
                        icon={Tag}
                        label={marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID'}
                        value={marketplace.marketplaceId}
                        hasChildren={hasMarketplaceSkus}
                        level={2}
                        badge={
                          <Badge variant="outline" className="text-xs bg-[#ff8c42]/10 text-[#ff8c42] border-[#ff8c42]/30">
                            {marketplace.marketplace}
                          </Badge>
                        }
                      />

                      {/* Individual Marketplace SKUs */}
                      {isExpanded(marketplaceId) && marketplace.marketplaceSkus?.map((mkSku: any, skuIdx: number) => (
                        <TreeRow
                          key={skuIdx}
                          id={`mksku-${rIdx}-${mpIdx}-${skuIdx}`}
                          icon={ShoppingCart}
                          label={mkSku.fulfillmentType}
                          value={mkSku.sku}
                          hasChildren={false}
                          level={3}
                          hierarchyType="marketplace"
                          badge={
                            <Badge
                              variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {mkSku.fulfillmentType}
                            </Badge>
                          }
                          quantity={mkSku.quantity}
                          price={mkSku.price}
                        />
                      ))}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        );
      })}


    </div>
  );
}
