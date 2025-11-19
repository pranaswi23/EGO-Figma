import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Info, Package, Globe, ShoppingCart, Building2 } from "lucide-react";

interface StockBreakdownData {
  totalStock: number;
  regionalBreakdown: Array<{
    region: string;
    sku: string;
    quantity: number;
    mfsku?: string;
  }>;
  marketplaceBreakdown: Array<{
    marketplace: string;
    fulfillmentType: string;
    quantity: number;
    sku: string;
  }>;
}

interface StockBreakdownPopoverProps {
  item: any;
  hierarchyData?: any;
}

export function StockBreakdownPopover({ item, hierarchyData }: StockBreakdownPopoverProps) {
  // Calculate stock breakdown from hierarchy data
  const calculateStockBreakdown = (): StockBreakdownData => {
    const breakdown: StockBreakdownData = {
      totalStock: 0,
      regionalBreakdown: [],
      marketplaceBreakdown: []
    };

    // Use hierarchy data if available, otherwise use dummy data for demo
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

    // Process regional data
    regionalData.forEach((regional: any) => {
      let regionalTotal = 0;

      // Process marketplace SKUs
      regional.marketplaceIds?.forEach((marketplace: any) => {
        marketplace.marketplaceSkus?.forEach((mkSku: any) => {
          regionalTotal += mkSku.quantity || 0;
          breakdown.totalStock += mkSku.quantity || 0;

          breakdown.marketplaceBreakdown.push({
            marketplace: marketplace.marketplace,
            fulfillmentType: mkSku.fulfillmentType,
            quantity: mkSku.quantity || 0,
            sku: mkSku.sku
          });
        });
      });

      breakdown.regionalBreakdown.push({
        region: regional.region || 'Unknown',
        sku: regional.sku,
        quantity: regionalTotal,
        mfsku: regional.mfsku
      });
    });

    return breakdown;
  };

  const stockData = calculateStockBreakdown();
  
  // If no hierarchy data available, show basic stock
  const hasHierarchyData = stockData.regionalBreakdown.length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-5 w-5 p-0 ml-1 hover:bg-[#7cb342]/10"
        >
          <Info className="h-3.5 w-3.5 text-[#7cb342]" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="start">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#7cb342]" />
              <h4 className="font-medium">Stock Breakdown</h4>
            </div>
            <Badge variant="outline" className="text-[#7cb342] border-[#7cb342]">
              Total: {hasHierarchyData ? stockData.totalStock : item.quantity} units
            </Badge>
          </div>

          <Separator />

          {hasHierarchyData ? (
            <>
              {/* Regional Breakdown */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm font-medium">By Region</span>
                </div>
                <div className="space-y-1.5 pl-5">
                  {stockData.regionalBreakdown.map((regional, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1 px-2 rounded hover:bg-muted/50">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Badge variant="outline" className="text-xs">
                          {regional.region}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono truncate">
                          {regional.sku}
                        </span>
                      </div>
                      <span className="text-xs font-medium">{regional.quantity} units</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Marketplace Breakdown */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm font-medium">By Marketplace & Fulfillment</span>
                </div>
                <div className="space-y-1.5 pl-5 max-h-64 overflow-y-auto">
                  {stockData.marketplaceBreakdown.map((marketplace, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1 px-2 rounded hover:bg-muted/50">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Badge 
                          variant="outline" 
                          className="text-xs bg-[#ff8c42]/10 text-[#ff8c42] border-[#ff8c42]/30"
                        >
                          {marketplace.marketplace}
                        </Badge>
                        <Badge
                          variant={marketplace.fulfillmentType === 'FBA' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {marketplace.fulfillmentType}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono truncate">
                          {marketplace.sku}
                        </span>
                      </div>
                      <span className="text-xs font-medium">{marketplace.quantity} units</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <Building2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No hierarchy data available</p>
              <p className="text-xs mt-1">Stock breakdown requires regional and marketplace data</p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
