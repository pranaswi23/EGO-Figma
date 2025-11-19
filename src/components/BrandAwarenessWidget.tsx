import { Alert, AlertDescription } from "./ui/alert";
import { Building, Info, Eye, X } from "lucide-react";
import { useBrand } from "../contexts/BrandContext";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";

interface BrandAwarenessWidgetProps {
  showWhenNoBrand?: boolean;
  className?: string;
}

/**
 * Small widget that shows which brand is currently selected
 * and provides helpful context with "View As" functionality
 */
export default function BrandAwarenessWidget({ 
  showWhenNoBrand = true,
  className = "" 
}: BrandAwarenessWidgetProps) {
  const { 
    selectedBrand, 
    brands, 
    viewingAsBrand, 
    setViewingAsBrandId 
  } = useBrand();

  if (!selectedBrand && !showWhenNoBrand) {
    return null;
  }

  if (!selectedBrand) {
    return (
      <Alert className={className}>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <span className="text-sm">
            No brand selected. {brands.length === 0 
              ? "Create your first brand to get started." 
              : "Select a brand above to view its products."}
          </span>
        </AlertDescription>
      </Alert>
    );
  }

  // Filter out the currently selected brand from the dropdown
  const otherBrands = brands.filter(b => b.id !== selectedBrand.id);

  return (
    <div className={`flex items-center gap-3 text-sm ${className}`}>
      <Building className="h-4 w-4 text-muted-foreground" />
      <span className="text-muted-foreground">Currently viewing:</span>
      
      {/* Show selected brand */}
      <Badge variant="outline" className="flex items-center gap-2">
        {selectedBrand.profileImage && (
          <img src={selectedBrand.profileImage} alt="" className="h-4 w-4 rounded" />
        )}
        {selectedBrand.brandName}
      </Badge>
      {selectedBrand.status && (
        <Badge variant="secondary" className="text-xs">
          {selectedBrand.status}
        </Badge>
      )}

      {/* Show "View As" indicator if active */}
      {viewingAsBrand && (
        <>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-blue-600" />
            <span className="text-xs text-muted-foreground">Viewing as:</span>
            <Badge variant="default" className="flex items-center gap-2 bg-blue-600">
              {viewingAsBrand.profileImage && (
                <img src={viewingAsBrand.profileImage} alt="" className="h-4 w-4 rounded" />
              )}
              {viewingAsBrand.brandName}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewingAsBrandId(null)}
              className="h-6 px-2"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </>
      )}

      {/* View As Brand Selector - only show if not already viewing as another brand and there are other brands */}
      {!viewingAsBrand && otherBrands.length > 0 && (
        <>
          <div className="h-4 w-px bg-border" />
          <Select
            value=""
            onValueChange={(brandId) => setViewingAsBrandId(brandId)}
          >
            <SelectTrigger className="h-7 w-[180px] text-xs">
              <div className="flex items-center gap-1.5">
                <Eye className="h-3 w-3" />
                <SelectValue placeholder="View as brand..." />
              </div>
            </SelectTrigger>
            <SelectContent>
              {otherBrands.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>
                  <div className="flex items-center gap-2">
                    {brand.profileImage && (
                      <img src={brand.profileImage} alt="" className="h-4 w-4 rounded" />
                    )}
                    <span>{brand.brandName}</span>
                    {brand.status && (
                      <Badge variant="secondary" className="text-xs ml-auto">
                        {brand.status}
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </>
      )}
    </div>
  );
}
