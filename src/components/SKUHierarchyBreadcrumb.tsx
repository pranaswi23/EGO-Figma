import { useState, Fragment } from "react";
import { ChevronRight, Copy, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Badge } from "./ui/badge";
import { copyToClipboard } from "../utils/clipboardUtils";
import { toast } from "sonner@2.0.3";
import { type HierarchyLevel } from "../utils/skuHierarchyLevel";

interface SKUHierarchyBreadcrumbProps {
  item: any;
  hierarchyData?: any;
  activeLevel?: HierarchyLevel;
}

export function SKUHierarchyBreadcrumb({ item, hierarchyData, activeLevel = 'global' }: SKUHierarchyBreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);

  const handleCopy = (value: string, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    copyToClipboard(value);
    toast.success(`${label} copied to clipboard`);
  };

  const isActiveLevel = (levelType: string) => {
    if (levelType === 'Global SKU' && activeLevel === 'global') return true;
    if (levelType.includes('Regional') && activeLevel === 'regional') return true;
    if (levelType === 'MFSKU' && activeLevel === 'mfsku') return true;
    if (levelType.includes('Marketplace SKU') && activeLevel === 'marketplace') return true;
    return false;
  };

  // Build breadcrumb path
  const buildPath = () => {
    const path = [];
    
    // Global SKU
    path.push({
      label: 'Global SKU',
      value: item.sku,
      level: 0,
      hierarchyType: 'Global SKU'
    });

    // Use real data or dummy data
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
              }
            ]
          }
        ];

    if (regionalData) {
      // Regional SKUs
      if (regionalData.length > 0) {
        regionalData.forEach((regional: any) => {
          // Level 2: Regional SKU
          path.push({
            label: `Regional SKU (${regional.region || 'Region'})`,
            value: regional.sku,
            level: 1,
            hierarchyType: 'Regional SKU',
            region: regional.region
          });

          // Level 3: MFSKU (if exists)
          if (regional.mfsku) {
            path.push({
              label: 'MFSKU',
              value: regional.mfsku,
              level: 2,
              hierarchyType: 'MFSKU'
            });
          }

          // Marketplace IDs
          if (regional.marketplaceIds?.length > 0) {
            regional.marketplaceIds.forEach((marketplace: any) => {
              path.push({
                label: marketplace.marketplace === 'Amazon' ? 'ASIN' : 'Marketplace ID',
                value: marketplace.marketplaceId,
                level: regional.mfsku ? 3 : 2,
                marketplace: marketplace.marketplace
              });

              // Marketplace SKUs (count)
              if (marketplace.marketplaceSkus?.length > 0) {
                path.push({
                  label: 'Marketplace SKUs',
                  value: `${marketplace.marketplaceSkus.length} SKU${marketplace.marketplaceSkus.length > 1 ? 's' : ''}`,
                  level: regional.mfsku ? 4 : 3,
                  hierarchyType: 'Marketplace SKUs',
                  marketplaceSkus: marketplace.marketplaceSkus,
                  expandable: true
                });
              }
            });
          }
        });
      }
    }

    return path;
  };

  const path = buildPath();

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-1">
        <div className="flex items-center flex-wrap gap-1">
          {path.map((segment, index) => (
            <Fragment key={`${segment.label}-${index}`}>
              {index > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
              <div className="flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className={`flex items-center gap-1 rounded px-2 py-0.5 transition-colors ${
                      isActiveLevel(segment.hierarchyType || segment.label)
                        ? 'bg-[#7cb342] text-white ring-2 ring-[#7cb342]/30'
                        : 'bg-muted/50'
                    }`}>
                      <span className={`text-xs ${
                        isActiveLevel(segment.hierarchyType || segment.label) 
                          ? 'text-white font-medium' 
                          : 'text-muted-foreground'
                      }`}>
                        {segment.label}:
                      </span>
                      <code className={`text-xs font-mono ${
                        isActiveLevel(segment.hierarchyType || segment.label) 
                          ? 'text-white' 
                          : ''
                      }`}>
                        {segment.value}
                      </code>
                      {segment.expandable && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 ml-1 hover:bg-white/20"
                          onClick={() => setExpanded(!expanded)}
                        >
                          <ChevronDown className={`h-3 w-3 transition-transform ${
                            expanded ? 'rotate-180' : ''
                          } ${isActiveLevel(segment.hierarchyType || segment.label) ? 'text-white' : ''}`} />
                        </Button>
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="flex items-center gap-2">
                      <span>Click to copy {segment.label}</span>
                    </div>
                  </TooltipContent>
                </Tooltip>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0"
                  onClick={(e) => handleCopy(segment.value, segment.label, e)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </Fragment>
          ))}
        </div>

        {/* Expanded Marketplace SKUs */}
        {expanded && path.some(p => p.marketplaceSkus) && (
          <div className="ml-4 mt-2 space-y-1 border-l-2 border-muted pl-3">
            {path
              .filter(p => p.marketplaceSkus)
              .flatMap(p => p.marketplaceSkus)
              .map((mkSku: any, idx: number) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <Badge variant={mkSku.fulfillmentType === 'FBA' ? 'default' : 'secondary'} className="text-xs">
                    {mkSku.fulfillmentType}
                  </Badge>
                  <code className="font-mono">{mkSku.sku}</code>
                  <span className="text-muted-foreground">({mkSku.quantity} units @ ${mkSku.price?.toFixed(2) || '0.00'})</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0"
                    onClick={(e) => handleCopy(mkSku.sku, `${mkSku.fulfillmentType} SKU`, e)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
