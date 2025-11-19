import { useState } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Layout, ChevronRight, Network, ChevronDown, Eye, Check } from "lucide-react";
import { skuViewPreference, SKU_VIEW_OPTIONS, type SKUViewType } from "../utils/skuViewPreference";
import { toast } from "sonner@2.0.3";

interface SKUViewSelectorProps {
  onViewChange?: (viewType: SKUViewType) => void;
  currentView?: SKUViewType;
}

const iconMap = {
  ChevronRight,
  Network,
  ChevronDown,
  Eye
};

export function SKUViewSelector({ onViewChange, currentView }: SKUViewSelectorProps) {
  const [selectedView, setSelectedView] = useState<SKUViewType>(
    currentView || skuViewPreference.get()
  );

  const handleViewChange = (viewType: SKUViewType) => {
    setSelectedView(viewType);
    skuViewPreference.set(viewType);
    onViewChange?.(viewType);
    
    const option = SKU_VIEW_OPTIONS.find(opt => opt.value === viewType);
    toast.success(`SKU View Changed`, {
      description: `Now using ${option?.label} view`
    });
  };

  // Get the current view label
  const currentViewLabel = SKU_VIEW_OPTIONS.find(opt => opt.value === selectedView)?.label || 'SKU View';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Layout className="h-4 w-4" />
          {currentViewLabel}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>SKU Hierarchy Display</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {SKU_VIEW_OPTIONS.map((option) => {
          const Icon = iconMap[option.icon];
          const isSelected = selectedView === option.value;
          
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => handleViewChange(option.value)}
              className="flex items-start gap-3 py-3"
            >
              <Icon className="h-4 w-4 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={isSelected ? 'font-medium' : ''}>{option.label}</span>
                  {isSelected && <Check className="h-3 w-3 text-[#7cb342]" />}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {option.description}
                </p>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
