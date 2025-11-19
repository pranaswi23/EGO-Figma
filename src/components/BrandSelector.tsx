import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Building, Plus } from "lucide-react";
import { useBrand } from "../contexts/BrandContext";
import { Button } from "./ui/button";

interface BrandSelectorProps {
  onAddNew?: () => void;
  showLabel?: boolean;
  className?: string;
}

export default function BrandSelector({ onAddNew, showLabel = true, className = "" }: BrandSelectorProps) {
  const { selectedBrandId, setSelectedBrandId, brands } = useBrand();

  return (
    <div className={`space-y-2 ${className}`}>
      {showLabel && <Label className="flex items-center gap-2">
        <Building className="h-4 w-4" />
        Select Brand
      </Label>}
      <div className="flex gap-2">
        <Select
          value={selectedBrandId || ""}
          onValueChange={(value) => setSelectedBrandId(value)}
        >
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select a brand..." />
          </SelectTrigger>
          <SelectContent>
            {brands.length === 0 ? (
              <SelectItem value="none" disabled>
                No brands available
              </SelectItem>
            ) : (
              brands.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>
                  <div className="flex items-center gap-2">
                    {brand.profileImage && (
                      <img src={brand.profileImage} alt="" className="h-4 w-4 rounded" />
                    )}
                    <span>{brand.brandName}</span>
                    {brand.status && (
                      <span className="text-xs text-muted-foreground">
                        ({brand.status})
                      </span>
                    )}
                  </div>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {onAddNew && (
          <Button onClick={onAddNew} variant="outline" size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>
      {brands.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No brands found. Create your first brand to get started.
        </p>
      )}
    </div>
  );
}
