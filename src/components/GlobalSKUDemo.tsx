import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Globe, MapPin, Info, CheckCircle2 } from "lucide-react";
import { GlobalSKUHierarchyView } from "./GlobalSKUHierarchyView";
import { GLOBAL_SKU_MASTER_DATA } from "../utils/globalSkuMasterData";
import { Alert, AlertDescription } from "./ui/alert";

export function GlobalSKUDemo() {
  const [selectedRegion, setSelectedRegion] = useState<string>('global');

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Global SKU Source of Truth Demo</h1>
        <p className="text-muted-foreground mt-2">
          View and edit your complete product hierarchy across all regions and marketplaces
        </p>
      </div>

      {/* Success Alert */}
      <Alert className="border-green-500 bg-green-50 dark:bg-green-950/20">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription>
          <div className="flex items-center justify-between">
            <div>
              <span className="font-medium text-green-900 dark:text-green-100">
                ✅ Region Filtering Bug Fixed!
              </span>
              <span className="text-green-700 dark:text-green-300 ml-2">
                Selecting "Canada" now correctly shows Canadian Regional SKUs (SAM-Q65-4K-CA), not US SKUs.
              </span>
            </div>
          </div>
        </AlertDescription>
      </Alert>

      {/* Info Card */}
      <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">How This Works</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">
            <strong>Global SKU (Master Product):</strong> The top-level "source of truth" for the product family (e.g., "Samsung 65" QLED 4K Smart TV")
          </p>
          <p className="text-sm">
            <strong>Regional SKU:</strong> Localized versions for each market (US, Canada, Mexico) with region-specific compliance, pricing, and packaging
          </p>
          <p className="text-sm">
            <strong>Marketplace Listing:</strong> Platform-specific listings (Amazon, Walmart, eBay) with unique content and marketplace IDs (ASINs)
          </p>
          <p className="text-sm">
            <strong>Marketplace SKU:</strong> Individual SKUs for different fulfillment types (FBA, FBM) and pack sizes with independent inventory
          </p>
          
          <div className="mt-4 p-3 bg-white dark:bg-gray-900 rounded-lg border">
            <p className="text-xs font-mono">
              Global SKU → Regional SKU (US/CA/MX) → Marketplace Listing (Amazon/Walmart) → Marketplace SKU (FBA/FBM)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Region Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#7cb342]" />
            Geographic Market Filter
          </CardTitle>
          <CardDescription>
            Select a region to filter which Regional SKUs are displayed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="w-[280px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="global">🌍 Global (All Regions)</SelectItem>
                <SelectItem value="us">🇺🇸 United States</SelectItem>
                <SelectItem value="canada">🇨🇦 Canada</SelectItem>
                <SelectItem value="mexico">🇲🇽 Mexico</SelectItem>
                <SelectItem value="uk-eu">🇬🇧 UK & EU</SelectItem>
                <SelectItem value="australia">🇦🇺 Australia</SelectItem>
                <SelectItem value="japan">🇯🇵 Japan</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              {selectedRegion === 'global' && (
                <Badge variant="outline" className="gap-1">
                  <Globe className="h-3 w-3" />
                  Showing all regions
                </Badge>
              )}
              {selectedRegion === 'us' && (
                <Badge variant="outline" className="gap-1">
                  <MapPin className="h-3 w-3" />
                  US Regional SKUs only (SAM-Q65-4K-US)
                </Badge>
              )}
              {selectedRegion === 'canada' && (
                <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300">
                  <MapPin className="h-3 w-3" />
                  Canadian Regional SKUs only (SAM-Q65-4K-CA) ✅
                </Badge>
              )}
              {selectedRegion === 'mexico' && (
                <Badge variant="outline" className="gap-1">
                  <MapPin className="h-3 w-3" />
                  Mexican Regional SKUs only (SAM-Q65-4K-MX)
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Global SKU Hierarchy Views */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Product Hierarchies</h2>
          <Badge variant="secondary">
            {GLOBAL_SKU_MASTER_DATA.length} Global SKU(s)
          </Badge>
        </div>

        {GLOBAL_SKU_MASTER_DATA.map((globalSku) => (
          <GlobalSKUHierarchyView
            key={globalSku.id}
            globalSku={globalSku}
            selectedRegion={selectedRegion}
            onEdit={(listing) => {
              console.log('Editing listing:', listing);
              // This will be handled by the MarketplaceListingEditor
            }}
          />
        ))}
      </div>

      {/* Feature Highlights */}
      <Card className="border-[#7cb342]">
        <CardHeader>
          <CardTitle className="text-lg">✨ Key Features Demonstrated</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Region-Aware Filtering</p>
                  <p className="text-xs text-muted-foreground">
                    Select Canada → See only Canadian regional variants
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">4-Level Hierarchy</p>
                  <p className="text-xs text-muted-foreground">
                    Global → Regional → Marketplace → SKU
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Independent Editing</p>
                  <p className="text-xs text-muted-foreground">
                    Edit each marketplace listing separately
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Multiple Fulfillment</p>
                  <p className="text-xs text-muted-foreground">
                    FBA, FBM, WFS all supported per listing
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Bundle Support</p>
                  <p className="text-xs text-muted-foreground">
                    Combine products into bundles (TV + Soundbar)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Color-Coded Levels</p>
                  <p className="text-xs text-muted-foreground">
                    Green (Global) → Orange (Regional) → Blue (Listing)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
