import { useState } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Layers, Globe, MapPin, Factory, ShoppingCart, Check } from "lucide-react";
import { hierarchyLevelPreference, HIERARCHY_LEVEL_OPTIONS, type HierarchyLevel } from "../utils/skuHierarchyLevel";
import { toast } from "sonner@2.0.3";

interface HierarchyLevelSelectorProps {
  onLevelChange?: (level: HierarchyLevel) => void;
  currentLevel?: HierarchyLevel;
}

const iconMap = {
  Globe,
  MapPin,
  Factory,
  ShoppingCart
};

export function HierarchyLevelSelector({ onLevelChange, currentLevel }: HierarchyLevelSelectorProps) {
  const [selectedLevel, setSelectedLevel] = useState<HierarchyLevel>(
    currentLevel || hierarchyLevelPreference.get()
  );

  const handleLevelChange = (level: HierarchyLevel) => {
    setSelectedLevel(level);
    hierarchyLevelPreference.set(level);
    onLevelChange?.(level);
    
    const option = HIERARCHY_LEVEL_OPTIONS.find(opt => opt.value === level);
    toast.success(`Hierarchy View Changed`, {
      description: `Now viewing at ${option?.label}`
    });
  };

  const currentOption = HIERARCHY_LEVEL_OPTIONS.find(opt => opt.value === selectedLevel);
  const CurrentIcon = currentOption ? iconMap[currentOption.icon] : Layers;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <CurrentIcon className="h-4 w-4 text-[#7cb342]" />
          Hierarchy Level
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>View Hierarchy At</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {HIERARCHY_LEVEL_OPTIONS.map((option) => {
          const Icon = iconMap[option.icon];
          const isSelected = selectedLevel === option.value;
          
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => handleLevelChange(option.value)}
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
