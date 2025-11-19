import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Search, Save, RotateCcw, CheckCircle, AlertTriangle, Plus, Trash2, GripVertical, Edit2, X } from 'lucide-react';
import { MARKETPLACES, COUNTRIES_BY_REGION } from '../utils/marketplaceCountryConstants';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { InlineEditableField } from './InlineEditableField';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

// Marketplace instance type
export interface MarketplaceInstance {
  id: string;
  type: string; // e.g., "Amazon", "eBay", "Walmart"
  customName: string; // e.g., "Amazon - Main Account", "Amazon - Secondary"
  countries: string[]; // List of countries this instance is enabled for
}

// All countries flattened
const ALL_COUNTRIES = Object.values(COUNTRIES_BY_REGION).flat();

// Generate unique ID for marketplace instances
const generateId = () => `mp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Drag and Drop Item Type
const ITEM_TYPE = 'MARKETPLACE_INSTANCE';

interface DraggableRowProps {
  instance: MarketplaceInstance;
  index: number;
  allCountries: string[];
  onReorder: (dragIndex: number, hoverIndex: number) => void;
  onDragEnd: () => void;
  onUpdateName: (instanceId: string, newName: string) => void;
  onRemove: (instanceId: string) => void;
  onToggleCountry: (instanceId: string, country: string) => void;
}

function DraggableMarketplaceRow({
  instance,
  index,
  allCountries,
  onReorder,
  onDragEnd,
  onUpdateName,
  onRemove,
  onToggleCountry
}: DraggableRowProps) {
  const ref = useRef<HTMLTableRowElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: ITEM_TYPE,
    item: { index, id: instance.id },
    end: () => {
      onDragEnd();
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: ITEM_TYPE,
    hover: (item: { index: number; id: string }, monitor) => {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;
      
      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;
      
      onReorder(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  drag(drop(ref));

  return (
    <tr
      ref={ref}
      className={`border-b hover:bg-muted/50 transition-colors ${
        isDragging ? 'opacity-50' : ''
      } ${isOver ? 'bg-[#7cb342]/10' : ''}`}
    >
      {/* Drag Handle + Instance Name */}
      <td className="sticky left-0 bg-background border-r p-2 min-w-[280px] z-10">
        <div className="flex items-center gap-2">
          <div className="shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
            <GripVertical className="h-4 w-4" />
          </div>
          <Badge variant="outline" className="shrink-0 text-xs">
            {instance.type}
          </Badge>
          <div className="flex-1 min-w-0">
            <InlineEditableField
              value={instance.customName}
              onSave={(newValue) => onUpdateName(instance.id, String(newValue))}
              className="text-sm"
              placeholder="Marketplace Name"
              maxLength={100}
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(instance.id)}
            className="h-6 w-6 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 shrink-0"
            title="Remove"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </td>

      {/* Country Checkboxes */}
      {allCountries.map((country) => {
        const isEnabled = instance.countries.includes(country);
        return (
          <td key={country} className="p-2 text-center border-r">
            <div className="flex items-center justify-center">
              <Checkbox
                checked={isEnabled}
                onCheckedChange={() => onToggleCountry(instance.id, country)}
                className="h-4 w-4"
              />
            </div>
          </td>
        );
      })}
    </tr>
  );
}

export default function MarketplaceAvailabilityConfig() {
  const [marketplaceInstances, setMarketplaceInstances] = useState<MarketplaceInstance[]>([]);
  const [activeCountries, setActiveCountries] = useState<string[]>([]); // Countries to show as columns
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newMarketplaceType, setNewMarketplaceType] = useState('');
  const [newMarketplaceName, setNewMarketplaceName] = useState('');
  const [isAddCountryDialogOpen, setIsAddCountryDialogOpen] = useState(false);
  const [countryToAdd, setCountryToAdd] = useState('');

  useEffect(() => {
    loadMarketplaceConfig();
  }, []);

  const loadMarketplaceConfig = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/admin/marketplace-availability`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // Convert from old country-based format to new instance-based format
        if (data.instances) {
          // New format: Record<country, Instance[]>
          const flatInstances = convertToFlatInstances(data.instances);
          setMarketplaceInstances(flatInstances);
          
          // Extract active countries from the data
          const countriesInUse = new Set<string>();
          Object.keys(data.instances).forEach(country => {
            countriesInUse.add(country);
          });
          setActiveCountries(Array.from(countriesInUse));
        } else {
          // No data yet
          setMarketplaceInstances([]);
          setActiveCountries([]);
        }
      } else {
        setMarketplaceInstances([]);
        setActiveCountries([]);
      }
    } catch (error) {
      console.error('Failed to load marketplace config:', error);
      setMarketplaceInstances([]);
      toast.error('Failed to load configuration');
    } finally {
      setIsLoading(false);
    }
  };

  // Convert old format (country -> instances[]) to flat list with countries array
  const convertToFlatInstances = (countryBasedConfig: Record<string, Array<{id: string; type: string; customName: string}>>): MarketplaceInstance[] => {
    const instanceMap = new Map<string, MarketplaceInstance>();
    
    Object.entries(countryBasedConfig).forEach(([country, instances]) => {
      instances.forEach(inst => {
        if (instanceMap.has(inst.id)) {
          // Instance already exists, add country to its list
          const existing = instanceMap.get(inst.id)!;
          if (!existing.countries.includes(country)) {
            existing.countries.push(country);
          }
        } else {
          // New instance
          instanceMap.set(inst.id, {
            id: inst.id,
            type: inst.type,
            customName: inst.customName,
            countries: [country]
          });
        }
      });
    });
    
    return Array.from(instanceMap.values());
  };

  // Convert flat instances back to country-based format for storage
  const convertToCountryBased = (instances: MarketplaceInstance[]): Record<string, Array<{id: string; type: string; customName: string}>> => {
    const countryBased: Record<string, Array<{id: string; type: string; customName: string}>> = {};
    
    instances.forEach(instance => {
      instance.countries.forEach(country => {
        if (!countryBased[country]) {
          countryBased[country] = [];
        }
        countryBased[country].push({
          id: instance.id,
          type: instance.type,
          customName: instance.customName
        });
      });
    });
    
    return countryBased;
  };

  const saveMarketplaceConfig = async (showToast: boolean = true) => {
    setIsSaving(true);
    try {
      const countryBasedData = convertToCountryBased(marketplaceInstances);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/admin/marketplace-availability`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ instances: countryBasedData })
        }
      );

      if (response.ok) {
        if (showToast) {
          toast.success('Marketplace configuration saved!');
        }
        setHasUnsavedChanges(false);
        return true;
      } else {
        throw new Error('Save failed');
      }
    } catch (error) {
      console.error('Failed to save marketplace config:', error);
      if (showToast) {
        toast.error('Failed to save configuration');
      }
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Auto-save helper
  const autoSave = async (updatedInstances: MarketplaceInstance[]) => {
    try {
      const countryBasedData = convertToCountryBased(updatedInstances);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/admin/marketplace-availability`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ instances: countryBasedData })
        }
      );

      if (response.ok) {
        setHasUnsavedChanges(false);
        return true;
      } else {
        throw new Error('Auto-save failed');
      }
    } catch (error) {
      console.error('Failed to auto-save marketplace config:', error);
      setHasUnsavedChanges(true);
      return false;
    }
  };

  const addMarketplaceInstance = async () => {
    if (!newMarketplaceType || !newMarketplaceName.trim()) {
      toast.error('Please provide both marketplace type and name');
      return;
    }

    const newInstance: MarketplaceInstance = {
      id: generateId(),
      type: newMarketplaceType,
      customName: newMarketplaceName.trim(),
      countries: []
    };

    const updatedInstances = [...marketplaceInstances, newInstance];
    setMarketplaceInstances(updatedInstances);
    
    // Auto-save
    await autoSave(updatedInstances);
    
    // Reset form
    setNewMarketplaceType('');
    setNewMarketplaceName('');
    setIsAddDialogOpen(false);
    
    toast.success('Marketplace instance added');
  };

  const removeMarketplaceInstance = async (instanceId: string) => {
    const instance = marketplaceInstances.find(i => i.id === instanceId);
    if (!instance) return;

    if (!confirm(`Remove "${instance.customName}"? This will remove it from all countries.`)) {
      return;
    }

    const updatedInstances = marketplaceInstances.filter(i => i.id !== instanceId);
    setMarketplaceInstances(updatedInstances);
    
    // Auto-save
    await autoSave(updatedInstances);
    toast.success('Marketplace instance removed');
  };

  const updateInstanceName = async (instanceId: string, newName: string) => {
    const updatedInstances = marketplaceInstances.map(instance =>
      instance.id === instanceId
        ? { ...instance, customName: newName }
        : instance
    );

    setMarketplaceInstances(updatedInstances);
    
    // Auto-save
    await autoSave(updatedInstances);
  };

  const toggleCountry = async (instanceId: string, country: string) => {
    const updatedInstances = marketplaceInstances.map(instance => {
      if (instance.id !== instanceId) return instance;
      
      const hasCountry = instance.countries.includes(country);
      const newCountries = hasCountry
        ? instance.countries.filter(c => c !== country)
        : [...instance.countries, country];
      
      return { ...instance, countries: newCountries };
    });

    setMarketplaceInstances(updatedInstances);
    
    // Auto-save
    await autoSave(updatedInstances);
  };

  const reorderInstances = (dragIndex: number, hoverIndex: number) => {
    const reordered = [...marketplaceInstances];
    const [removed] = reordered.splice(dragIndex, 1);
    reordered.splice(hoverIndex, 0, removed);
    setMarketplaceInstances(reordered);
  };

  const handleDragEnd = async () => {
    // Auto-save after reordering
    await autoSave(marketplaceInstances);
  };

  const addCountry = async () => {
    if (!countryToAdd) {
      toast.error('Please select a country');
      return;
    }

    if (activeCountries.includes(countryToAdd)) {
      toast.error('Country already added');
      return;
    }

    const updatedCountries = [...activeCountries, countryToAdd];
    setActiveCountries(updatedCountries);
    setCountryToAdd('');
    setIsAddCountryDialogOpen(false);
    
    toast.success(`Added ${countryToAdd} to grid`);
  };

  const removeCountry = async (country: string) => {
    // Check if any instances use this country
    const instancesUsingCountry = marketplaceInstances.filter(i => 
      i.countries.includes(country)
    );

    if (instancesUsingCountry.length > 0) {
      if (!confirm(
        `"${country}" is used by ${instancesUsingCountry.length} marketplace instance(s). ` +
        `Removing it will uncheck all instances for this country. Continue?`
      )) {
        return;
      }

      // Remove country from all instances
      const updatedInstances = marketplaceInstances.map(instance => ({
        ...instance,
        countries: instance.countries.filter(c => c !== country)
      }));

      setMarketplaceInstances(updatedInstances);
      await autoSave(updatedInstances);
    }

    const updatedCountries = activeCountries.filter(c => c !== country);
    setActiveCountries(updatedCountries);
    
    toast.success(`Removed ${country} from grid`);
  };

  const resetToDefaults = () => {
    if (confirm('Clear all marketplace instances? This cannot be undone.')) {
      setMarketplaceInstances([]);
      setHasUnsavedChanges(true);
      toast.success('Cleared all instances');
    }
  };

  // Filter countries and instances based on search
  const filteredCountries = activeCountries.filter(country =>
    country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInstances = marketplaceInstances.filter(instance =>
    instance.customName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    instance.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Available countries to add (not already in activeCountries)
  const availableCountriesToAdd = ALL_COUNTRIES.filter(
    country => !activeCountries.includes(country)
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7cb342] mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading marketplace configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Marketplace Availability Configuration</h2>
            <p className="text-sm text-muted-foreground">
              Configure which marketplace instances are available for each country
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={resetToDefaults}
              disabled={isSaving}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear All
            </Button>
            <Button
              variant="default"
              onClick={() => saveMarketplaceConfig()}
              disabled={isSaving || !hasUnsavedChanges}
              className="bg-[#7cb342] hover:bg-[#6fa038]"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Saving...
                </>
              ) : hasUnsavedChanges ? (
                <>
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Saved
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-[#7cb342]">{marketplaceInstances.length}</div>
              <div className="text-xs text-muted-foreground">Total Marketplace Instances</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-[#ff8c42]">
                {activeCountries.length}
              </div>
              <div className="text-xs text-muted-foreground">Active Countries</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">
                {marketplaceInstances.reduce((sum, i) => sum + i.countries.length, 0)}
              </div>
              <div className="text-xs text-muted-foreground">Total Marketplace-Country Pairs</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Add */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search marketplaces or countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => setIsAddCountryDialogOpen(true)}
            variant="outline"
            className="border-[#ff8c42] text-[#ff8c42] hover:bg-[#ff8c42]/10"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Country
          </Button>
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-[#7cb342] hover:bg-[#6fa038]"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Marketplace
          </Button>
        </div>

        {/* Grid */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-auto max-h-[600px]">
              <table className="w-full border-collapse text-sm">
                <thead className="sticky top-0 bg-muted z-20">
                  <tr>
                    <th className="sticky left-0 bg-muted border-r border-b p-3 text-left min-w-[280px] z-30">
                      Marketplace Instance
                    </th>
                    {filteredCountries.map((country) => (
                      <th
                        key={country}
                        className="border-r border-b p-2 text-center min-w-[100px] max-w-[120px]"
                        title={country}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <div className="text-xs truncate w-full text-center">{country}</div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCountry(country)}
                            className="h-5 w-5 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            title={`Remove ${country}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeCountries.length === 0 ? (
                    <tr>
                      <td colSpan={1} className="p-8 text-center text-muted-foreground">
                        <div className="space-y-2">
                          <p className="font-medium">No countries added yet</p>
                          <p className="text-sm">Click "Add Country" to add countries to the grid, then add marketplace instances.</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredInstances.length > 0 ? (
                    filteredInstances.map((instance, index) => (
                      <DraggableMarketplaceRow
                        key={instance.id}
                        instance={instance}
                        index={index}
                        allCountries={filteredCountries}
                        onReorder={reorderInstances}
                        onDragEnd={handleDragEnd}
                        onUpdateName={updateInstanceName}
                        onRemove={removeMarketplaceInstance}
                        onToggleCountry={toggleCountry}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={filteredCountries.length + 1} className="p-8 text-center text-muted-foreground">
                        {searchTerm ? (
                          <>No results found for "{searchTerm}"</>
                        ) : (
                          <>No marketplace instances configured. Click "Add Marketplace" to get started.</>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Alert>
          <AlertDescription className="text-sm">
            <strong>How to use:</strong> First, click "Add Country" to add countries as columns in the grid. Then click "Add Marketplace" 
            to create marketplace instances (e.g., "Amazon US Main", "Amazon US Secondary"). Check the boxes to enable each instance 
            for specific countries. Drag the handle (≡) to reorder instances. Click the X in country headers to remove countries. 
            All changes auto-save immediately.
          </AlertDescription>
        </Alert>

        {/* Add Marketplace Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Marketplace Instance</DialogTitle>
              <DialogDescription>
                Create a new marketplace instance with a custom name
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="marketplace-type">Marketplace Type</Label>
                <Select value={newMarketplaceType} onValueChange={setNewMarketplaceType}>
                  <SelectTrigger id="marketplace-type">
                    <SelectValue placeholder="Select marketplace type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MARKETPLACES.map((marketplace) => (
                      <SelectItem key={marketplace} value={marketplace}>
                        {marketplace}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="marketplace-name">Custom Name</Label>
                <Input
                  id="marketplace-name"
                  placeholder="e.g., Amazon US Main Account"
                  value={newMarketplaceName}
                  onChange={(e) => setNewMarketplaceName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addMarketplaceInstance();
                    }
                  }}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={addMarketplaceInstance}
                className="bg-[#7cb342] hover:bg-[#6fa038]"
                disabled={!newMarketplaceType || !newMarketplaceName.trim()}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Instance
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Country Dialog */}
        <Dialog open={isAddCountryDialogOpen} onOpenChange={setIsAddCountryDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Countries to Grid</DialogTitle>
              <DialogDescription>
                Add individual countries or entire regions to the marketplace availability grid
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              {/* Quick Add Regions */}
              <div className="space-y-2">
                <Label>Quick Add Regions</Label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(COUNTRIES_BY_REGION).map(([region, countries]) => {
                    const availableInRegion = countries.filter(c => availableCountriesToAdd.includes(c));
                    const allAdded = availableInRegion.length === 0;
                    
                    return (
                      <Button
                        key={region}
                        variant="outline"
                        size="sm"
                        disabled={allAdded}
                        onClick={() => {
                          const newCountries = [...activeCountries, ...availableInRegion];
                          setActiveCountries(newCountries);
                          toast.success(`Added ${availableInRegion.length} countries from ${region}`);
                        }}
                        className="justify-start text-left h-auto py-2"
                      >
                        <div className="flex-1">
                          <div className="font-medium text-xs">{region}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {allAdded ? 'All added' : `${availableInRegion.length} available`}
                          </div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or add individually</span>
                </div>
              </div>

              {/* Individual Country Selection */}
              <div className="space-y-2">
                <Label htmlFor="country-select">Select Individual Country</Label>
                <Select value={countryToAdd} onValueChange={setCountryToAdd}>
                  <SelectTrigger id="country-select">
                    <SelectValue placeholder="Select a country..." />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(COUNTRIES_BY_REGION).map(([region, countries]) => {
                      const availableInRegion = countries.filter(c => availableCountriesToAdd.includes(c));
                      if (availableInRegion.length === 0) return null;
                      
                      return (
                        <div key={region}>
                          <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                            {region}
                          </div>
                          {availableInRegion.map((country) => (
                            <SelectItem key={country} value={country}>
                              {country}
                            </SelectItem>
                          ))}
                        </div>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {availableCountriesToAdd.length === 0 && (
                <Alert>
                  <AlertDescription className="text-sm">
                    All countries have been added to the grid.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsAddCountryDialogOpen(false);
                setCountryToAdd('');
              }}>
                Close
              </Button>
              {countryToAdd && (
                <Button
                  onClick={addCountry}
                  className="bg-[#ff8c42] hover:bg-[#e67a32]"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add {countryToAdd}
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DndProvider>
  );
}