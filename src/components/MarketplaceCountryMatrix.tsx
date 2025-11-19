import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Alert, AlertDescription } from './ui/alert';
import { Search, Globe, Sparkles, X, Info } from 'lucide-react';
import { COUNTRIES_BY_REGION } from '../utils/marketplaceCountryConstants';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MarketplaceInstance {
  id: string;
  type: string;
  customName: string;
}

interface MarketplaceCountryMatrixProps {
  marketplacesByCountry: Record<string, string[]>; // Now stores instance IDs instead of marketplace types
  onUpdate: (marketplacesByCountry: Record<string, string[]>) => void;
  readOnly?: boolean;
}

export default function MarketplaceCountryMatrix({
  marketplacesByCountry,
  onUpdate,
  readOnly = false
}: MarketplaceCountryMatrixProps) {
  const [countrySearch, setCountrySearch] = useState('');
  const [availableInstances, setAvailableInstances] = useState<Record<string, MarketplaceInstance[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Load marketplace availability configuration from admin settings
  useEffect(() => {
    loadMarketplaceAvailability();
  }, []);

  // Migrate old format to new format if needed
  useEffect(() => {
    if (isLoading || Object.keys(availableInstances).length === 0) return;
    
    // Check if marketplacesByCountry contains old format (marketplace type names instead of instance IDs)
    const needsMigration = Object.entries(marketplacesByCountry).some(([country, values]) => {
      const instances = availableInstances[country] || [];
      // If any value is not an instance ID, it needs migration
      return values.some(value => !instances.some(inst => inst.id === value));
    });

    if (needsMigration) {
      console.log('🔄 Migrating marketplace data from old format to new instance-based format');
      const migrated: Record<string, string[]> = {};
      
      Object.entries(marketplacesByCountry).forEach(([country, values]) => {
        const instances = availableInstances[country] || [];
        // Convert marketplace types to instance IDs
        const instanceIds = values.map(value => {
          // Check if it's already an instance ID
          const directMatch = instances.find(inst => inst.id === value);
          if (directMatch) return value;
          
          // Otherwise, try to match by type and take the first instance of that type
          const typeMatch = instances.find(inst => inst.type === value);
          return typeMatch ? typeMatch.id : value; // Keep original if no match found
        }).filter(id => {
          // Validate that the instance ID exists
          return instances.some(inst => inst.id === id);
        });
        
        if (instanceIds.length > 0) {
          migrated[country] = instanceIds;
        }
      });
      
      // Only update if migration changed something
      if (JSON.stringify(migrated) !== JSON.stringify(marketplacesByCountry)) {
        console.log('✅ Migration complete, updating data');
        onUpdate(migrated);
      }
    }
  }, [isLoading, availableInstances, marketplacesByCountry]);

  const loadMarketplaceAvailability = async () => {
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
        
        // Load instance-based format
        if (data.instances) {
          setAvailableInstances(data.instances);
        } else {
          // No configuration set yet
          setAvailableInstances({});
        }
      } else {
        // No configuration set yet - use empty object so nothing shows
        setAvailableInstances({});
      }
    } catch (error) {
      console.error('Failed to load marketplace availability:', error);
      // Use empty object instead of defaults when loading fails
      setAvailableInstances({});
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRegions = Object.entries(COUNTRIES_BY_REGION).map(([region, countries]) => ({
    region,
    countries: countries.filter(country => {
      const matchesSearch = country.toLowerCase().includes(countrySearch.toLowerCase());
      
      // Only show countries that are configured in the admin console
      const isConfigured = (availableInstances[country]?.length || 0) > 0;
      
      // In read-only mode, additionally filter by assigned marketplaces
      const hasAssignedMarketplaces = readOnly 
        ? (marketplacesByCountry[country]?.length || 0) > 0
        : true;
      
      return matchesSearch && isConfigured && hasAssignedMarketplaces;
    })
  })).filter(({ countries }) => countries.length > 0);

  const toggleMarketplaceForCountry = (country: string, instanceId: string) => {
    const currentInstances = marketplacesByCountry[country] || [];
    const newInstances = currentInstances.includes(instanceId)
      ? currentInstances.filter(id => id !== instanceId)
      : [...currentInstances, instanceId];

    onUpdate({
      ...marketplacesByCountry,
      [country]: newInstances
    });
  };

  const applySuggestedMarketplaces = (country: string) => {
    const instances = availableInstances[country] || [];
    const allInstanceIds = instances.map(inst => inst.id);
    onUpdate({
      ...marketplacesByCountry,
      [country]: allInstanceIds
    });
    toast.success(`Applied all available marketplace instances for ${country}`);
  };

  const clearCountryMarketplaces = (country: string) => {
    const { [country]: removed, ...rest } = marketplacesByCountry;
    onUpdate(rest);
  };

  // Get display name for an instance ID (for backward compatibility and display)
  const getInstanceDisplayName = (country: string, instanceId: string): string => {
    const instances = availableInstances[country] || [];
    const instance = instances.find(inst => inst.id === instanceId);
    return instance ? instance.customName : instanceId;
  };

  const assignedCountriesCount = Object.keys(marketplacesByCountry).filter(
    country => marketplacesByCountry[country]?.length > 0
  ).length;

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
    <div className="space-y-6">
      {/* Header with Summary */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg mb-1">Marketplace by Country Assignment</h3>
          <p className="text-sm text-muted-foreground">
            {readOnly 
              ? 'View which marketplaces are assigned to this brand' 
              : 'Select marketplaces for this brand from configured options'}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-[#7cb342]">{assignedCountriesCount}</div>
          <div className="text-xs text-muted-foreground">countries configured</div>
        </div>
      </div>

      {assignedCountriesCount > 0 && (
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-900">
            <strong>{assignedCountriesCount} countries configured.</strong> {readOnly ? 'These are your assigned marketplaces.' : 'Expand countries below to modify marketplace assignments.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Search */}
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search countries..."
          value={countrySearch}
          onChange={(e) => setCountrySearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Countries by Region with Marketplace Selection */}
      <ScrollArea className="h-[500px] border rounded-lg p-4">
        <div className="space-y-6">
          {filteredRegions.map(({ region, countries }) => (
            <div key={region}>
              <h4 className="font-semibold text-sm mb-3 text-[#7cb342] flex items-center gap-2">
                <Globe className="h-4 w-4" />
                {region}
              </h4>
              <div className="space-y-3">
                {countries.map((country) => {
                  const selectedInstanceIds = marketplacesByCountry[country] || [];
                  const availableForCountry = availableInstances[country] || [];
                  const searchTerm = countrySearch.toLowerCase();
                  const countryLower = country.toLowerCase();
                  const highlightIndex = searchTerm ? countryLower.indexOf(searchTerm) : -1;

                  // For read-only mode, filter to only show selected instances
                  const instancesToDisplay = readOnly 
                    ? availableForCountry.filter(inst => selectedInstanceIds.includes(inst.id))
                    : availableForCountry;

                  return (
                    <Card key={country} className={selectedInstanceIds.length > 0 ? "border-[#7cb342]/30" : ""}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-sm">
                              {highlightIndex !== -1 && searchTerm ? (
                                <>
                                  {country.substring(0, highlightIndex)}
                                  <span className="bg-yellow-200 dark:bg-yellow-900">
                                    {country.substring(highlightIndex, highlightIndex + searchTerm.length)}
                                  </span>
                                  {country.substring(highlightIndex + searchTerm.length)}
                                </>
                              ) : (
                                country
                              )}
                            </CardTitle>
                            {selectedInstanceIds.length > 0 && (
                              <Badge variant="default" className="bg-[#7cb342]">
                                {selectedInstanceIds.length} marketplace{selectedInstanceIds.length !== 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                          {!readOnly && (
                            <div className="flex gap-2">
                              {availableForCountry.length > 0 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => applySuggestedMarketplaces(country)}
                                  className="h-7 text-xs"
                                >
                                  <Sparkles className="h-3 w-3 mr-1" />
                                  Select All Available
                                </Button>
                              )}
                              {selectedInstanceIds.length > 0 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => clearCountryMarketplaces(country)}
                                  className="h-7 text-xs"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        {instancesToDisplay.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {instancesToDisplay.map((instance) => {
                              const isSelected = selectedInstanceIds.includes(instance.id);

                              return (
                                <div
                                  key={instance.id}
                                  className={`flex items-center space-x-2 p-2 rounded border transition-colors ${
                                    readOnly ? '' : 'cursor-pointer'
                                  } ${
                                    isSelected
                                      ? 'bg-[#7cb342]/10 border-[#7cb342]'
                                      : 'border-border hover:border-[#7cb342]/50'
                                  }`}
                                  onClick={() => !readOnly && toggleMarketplaceForCountry(country, instance.id)}
                                >
                                  <Checkbox
                                    id={`${country}-${instance.id}`}
                                    checked={isSelected}
                                    onCheckedChange={() => !readOnly && toggleMarketplaceForCountry(country, instance.id)}
                                    disabled={readOnly}
                                  />
                                  <label
                                    htmlFor={`${country}-${instance.id}`}
                                    className={`text-xs flex-1 ${readOnly ? '' : 'cursor-pointer'}`}
                                  >
                                    <div className="font-medium">{instance.customName}</div>
                                    <div className="text-[10px] text-muted-foreground">{instance.type}</div>
                                  </label>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription className="text-sm">
                              No marketplace instances configured for this country. Contact your administrator to enable marketplaces.
                            </AlertDescription>
                          </Alert>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
          
          {/* Empty state: No search results */}
          {filteredRegions.length === 0 && countrySearch && Object.keys(availableInstances).length > 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No countries found matching "{countrySearch}"</p>
            </div>
          )}
          
          {/* Empty state: No marketplaces configured in admin */}
          {Object.keys(availableInstances).length === 0 && (
            <div className="text-center py-12">
              <Globe className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h4 className="text-lg font-semibold mb-2">No Marketplaces Configured</h4>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                No marketplace instances have been configured yet. Please contact your administrator to configure marketplaces in the Admin Console before proceeding.
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
