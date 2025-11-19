import React, { useState } from 'react';
import { Settings, Eye, EyeOff, RotateCcw, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { 
  columnVisibilityPreference, 
  type ColumnVisibilityConfig,
  COLUMN_LABELS,
  COLUMN_DESCRIPTIONS,
  COLUMN_GROUPS
} from '../utils/columnVisibilityPreference';
import { toast } from 'sonner@2.0.3';

interface ColumnSettingsPopoverProps {
  onVisibilityChange?: (config: ColumnVisibilityConfig) => void;
}

export function ColumnSettingsPopover({ onVisibilityChange }: ColumnSettingsPopoverProps) {
  const [config, setConfig] = useState<ColumnVisibilityConfig>(columnVisibilityPreference.get());
  const [open, setOpen] = useState(false);

  const handleToggle = (column: keyof ColumnVisibilityConfig) => {
    const newConfig = { ...config, [column]: !config[column] };
    setConfig(newConfig);
    columnVisibilityPreference.setColumnVisibility(column, !config[column]);
    onVisibilityChange?.(newConfig);
  };

  const handlePreset = (preset: 'minimal' | 'standard' | 'detailed' | 'all') => {
    columnVisibilityPreference.applyPreset(preset);
    const newConfig = columnVisibilityPreference.get();
    setConfig(newConfig);
    onVisibilityChange?.(newConfig);
    
    const presetLabels = {
      minimal: 'Minimal',
      standard: 'Standard',
      detailed: 'Detailed',
      all: 'All Columns'
    };
    toast.success(`Applied ${presetLabels[preset]} preset`);
  };

  const handleReset = () => {
    columnVisibilityPreference.reset();
    const newConfig = columnVisibilityPreference.get();
    setConfig(newConfig);
    onVisibilityChange?.(newConfig);
    toast.success('Column settings reset to default');
  };

  const visibleCount = Object.values(config).filter(Boolean).length;
  const totalCount = Object.keys(config).length;

  // Core columns that shouldn't be toggleable
  const coreColumns: (keyof ColumnVisibilityConfig)[] = ['productDetails', 'skuInformation', 'actions'];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Columns</span>
          <Badge variant="secondary" className="ml-1 px-1.5 text-xs">
            {visibleCount}
          </Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="end">
        <div className="p-4 border-b bg-muted/30">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="font-semibold">Customize Columns</h4>
              <p className="text-sm text-muted-foreground">
                {visibleCount} of {totalCount} columns visible
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
          </div>
          
          {/* Preset Buttons */}
          <div className="flex gap-2 mt-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handlePreset('minimal')}
              className="flex-1 text-xs"
            >
              Minimal
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handlePreset('standard')}
              className="flex-1 text-xs"
            >
              Standard
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handlePreset('detailed')}
              className="flex-1 text-xs"
            >
              Detailed
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handlePreset('all')}
              className="flex-1 text-xs"
            >
              All
            </Button>
          </div>
        </div>

        <ScrollArea className="h-[400px]">
          <div className="p-4 space-y-4">
            {Object.entries(COLUMN_GROUPS).map(([groupName, columns]) => (
              <div key={groupName}>
                <h5 className="text-sm font-medium mb-2 text-muted-foreground">
                  {groupName}
                </h5>
                <div className="space-y-2">
                  {columns.map((column) => {
                    const isCore = coreColumns.includes(column);
                    const isVisible = config[column];
                    
                    return (
                      <div
                        key={column}
                        className={`flex items-center justify-between p-2 rounded-md hover:bg-muted/50 transition-colors ${
                          isCore ? 'opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {isVisible ? (
                            <Eye className="h-4 w-4 text-green-600" />
                          ) : (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          )}
                          <div className="flex-1">
                            <Label
                              htmlFor={column}
                              className={`text-sm cursor-pointer ${isCore ? 'cursor-not-allowed' : ''}`}
                            >
                              {COLUMN_LABELS[column]}
                              {isCore && (
                                <Badge variant="outline" className="ml-2 text-xs">
                                  Required
                                </Badge>
                              )}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              {COLUMN_DESCRIPTIONS[column]}
                            </p>
                          </div>
                        </div>
                        <Switch
                          id={column}
                          checked={isVisible}
                          onCheckedChange={() => handleToggle(column)}
                          disabled={isCore}
                        />
                      </div>
                    );
                  })}
                </div>
                <Separator className="mt-4" />
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-muted/30">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Changes saved automatically</span>
            </div>
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
