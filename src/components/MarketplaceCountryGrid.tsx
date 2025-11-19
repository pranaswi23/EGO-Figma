import { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Search, X, Info } from 'lucide-react';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

// Marketplace instance type
export interface MarketplaceInstance {
  id: string;
  type: string;
  customName: string;
  countries: string[];
}

interface MarketplaceCountryGridProps {
  // Value: country -> instance IDs mapping
  marketplacesByCountry: Record<string, string[]>;
  onUpdate: (marketplacesByCountry: Record<string, string[]>) => void;
  readOnly?: boolean;
  title?: string;
  description?: string;
}

export default function MarketplaceCountryGrid({
  marketplacesByCountry,
  onUpdate,
  readOnly = false,
  title = "Marketplace & Country Availability",
  description = "Select which marketplace instances are available for each country"
}: MarketplaceCountryGridProps) {
  const [allInstances, setAllInstances] = useState<MarketplaceInstance[]>([]);
  const [activeCountries, setActiveCountries] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadMarketplaceConfig();
  }, []);

  // Extract active countries from admin config whenever instances are loaded
  useEffect(() => {
    if (allInstances.length > 0) {
      const countriesSet = new Set<string>();
      allInstances.forEach(instance => {
        instance.countries.forEach(country => countriesSet.add(country));
      });
      setActiveCountries(Array.from(countriesSet).sort());
    }
  }, [allInstances]);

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
        
        // Convert from country-based format to flat instances
        if (data.instances) {
          const flatInstances = convertToFlatInstances(data.instances);
          setAllInstances(flatInstances);
        } else {
          setAllInstances([]);
        }
      } else {
        setAllInstances([]);
      }
    } catch (error) {
      console.error('Failed to load marketplace config:', error);
      setAllInstances([]);
      toast.error('Failed to load marketplace configuration');
    } finally {
      setIsLoading(false);
    }
  };

  // Convert country-based format to flat instances
  const convertToFlatInstances = (countryBasedConfig: Record<string, Array<{id: string; type: string; customName: string}>>): MarketplaceInstance[] => {
    const instanceMap = new Map<string, MarketplaceInstance>();
    
    Object.entries(countryBasedConfig).forEach(([country, instances]) => {
      instances.forEach(inst => {
        if (instanceMap.has(inst.id)) {
          const existing = instanceMap.get(inst.id)!;
          if (!existing.countries.includes(country)) {
            existing.countries.push(country);
          }
        } else {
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

  // Check if an instance is available for a country
  const isInstanceAvailableForCountry = (instance: MarketplaceInstance, country: string): boolean => {
    return instance.countries.includes(country);
  };

  // Check if an instance is selected for a country
  const isInstanceSelectedForCountry = (instanceId: string, country: string): boolean => {
    return (marketplacesByCountry[country] || []).includes(instanceId);
  };

  // Toggle instance for a country
  const toggleInstance = (instanceId: string, country: string, shouldSelect: boolean) => {
    if (readOnly) return;

    const currentInstances = marketplacesByCountry[country] || [];
    
    let newInstances: string[];
    if (shouldSelect) {
      // Add if not already present
      if (!currentInstances.includes(instanceId)) {
        newInstances = [...currentInstances, instanceId];
      } else {
        newInstances = currentInstances;
      }
    } else {
      // Remove the instance
      newInstances = currentInstances.filter(id => id !== instanceId);
    }

    const updated = {
      ...marketplacesByCountry,
      [country]: newInstances
    };

    // Clean up empty arrays
    if (newInstances.length === 0) {
      delete updated[country];
    }

    onUpdate(updated);
  };



  // Filter based on search
  const filteredCountries = activeCountries.filter(country =>
    country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInstances = allInstances.filter(instance =>
    instance.customName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    instance.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // For read-only mode, filter to only show countries and instances that are selected
  const displayCountries = readOnly 
    ? filteredCountries.filter(country => (marketplacesByCountry[country]?.length || 0) > 0)
    : filteredCountries;

  const displayInstances = readOnly
    ? filteredInstances.filter(instance => 
        instance.countries.some(country => 
          isInstanceSelectedForCountry(instance.id, country)
        )
      )
    : filteredInstances;

  // Stats
  const totalAssignedCountries = Object.keys(marketplacesByCountry).filter(
    country => marketplacesByCountry[country]?.length > 0
  ).length;

  const totalAssignments = Object.values(marketplacesByCountry).reduce(
    (sum, instances) => sum + instances.length,
    0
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

  if (allInstances.length === 0) {
    return (
      <Alert>
        <AlertDescription>
          <strong>No marketplace instances configured.</strong> An administrator needs to configure 
          marketplace instances in the Admin Console before they can be assigned to brands.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {!readOnly && (
          <div className="text-right">
            <div className="text-2xl font-bold text-[#7cb342]">{totalAssignedCountries}</div>
            <div className="text-xs text-muted-foreground">countries configured</div>
          </div>
        )}
      </div>

      {/* Stats Alert */}
      {totalAssignedCountries > 0 && (
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-sm text-blue-900">
            <strong>{totalAssignments} marketplace-country assignments</strong> across {totalAssignedCountries} countries.
            {!readOnly && " Click checkboxes to modify assignments."}
          </AlertDescription>
        </Alert>
      )}

      {/* Search */}
      {!readOnly && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search marketplaces or countries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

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
                  {displayCountries.map((country) => {
                    return (
                      <th
                        key={country}
                        className="border-r border-b p-2 text-center min-w-[100px] max-w-[120px]"
                        title={country}
                      >
                        <div className="text-xs truncate w-full text-center font-medium">{country}</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {displayInstances.length > 0 ? (
                  displayInstances.map((instance) => {
                    return (
                      <tr key={instance.id} className="border-b hover:bg-muted/50 transition-colors">
                        {/* Instance Name */}
                        <td className="sticky left-0 bg-background border-r p-2 min-w-[280px] z-10">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="shrink-0 text-xs">
                              {instance.type}
                            </Badge>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm truncate" title={instance.customName}>
                                {instance.customName}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Country Checkboxes */}
                        {displayCountries.map((country) => {
                          const isAvailable = isInstanceAvailableForCountry(instance, country);
                          const isSelected = isInstanceSelectedForCountry(instance.id, country);

                          return (
                            <td key={country} className="p-2 text-center border-r">
                              <div className="flex items-center justify-center">
                                {isAvailable ? (
                                  <Checkbox
                                    checked={isSelected}
                                    onCheckedChange={(checked) => toggleInstance(instance.id, country, checked === true)}
                                    className="h-4 w-4 data-[state=checked]:bg-[#7cb342] data-[state=checked]:border-[#7cb342]"
                                    disabled={readOnly}
                                  />
                                ) : (
                                  <span className="text-muted-foreground text-xs">—</span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={displayCountries.length + 1} className="p-8 text-center text-muted-foreground">
                      {searchTerm ? (
                        <>No results found for "{searchTerm}"</>
                      ) : readOnly ? (
                        <>No marketplace assignments yet</>
                      ) : (
                        <>Select checkboxes to assign marketplace instances to countries</>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {!readOnly && (
        <Alert>
          <AlertDescription className="text-sm">
            <strong>How to use:</strong> Click individual checkboxes to assign specific marketplace instances to specific countries.
            A dash (—) means the marketplace instance is not configured for that country.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
