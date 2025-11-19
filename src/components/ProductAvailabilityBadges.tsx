import React from 'react';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Globe, MapPin, Store, CheckCircle } from 'lucide-react';

interface ProductAvailabilityBadgesProps {
  availableCountries?: string[];
  availableMarketplaces?: string[];
  activeMarketplaces?: string[];
  compact?: boolean;
}

const MARKETPLACE_COLORS: Record<string, string> = {
  'Amazon': 'bg-[#FF9900] text-white border-[#FF9900]',
  'Walmart': 'bg-[#0071CE] text-white border-[#0071CE]',
  'eBay': 'bg-[#E53238] text-white border-[#E53238]',
  'TikTok': 'bg-black text-white border-black',
  'Other': 'bg-gray-500 text-white border-gray-500'
};

const COUNTRY_FLAGS: Record<string, string> = {
  'US': '🇺🇸',
  'CA': '🇨🇦',
  'MX': '🇲🇽',
  'UK': '🇬🇧',
  'DE': '🇩🇪',
  'FR': '🇫🇷',
  'IT': '🇮🇹',
  'ES': '🇪🇸',
  'JP': '🇯🇵',
  'AU': '🇦🇺',
  'CN': '🇨🇳',
  'IN': '🇮🇳',
  'BR': '🇧🇷',
};

export function ProductAvailabilityBadges({ 
  availableCountries = [], 
  availableMarketplaces = [],
  activeMarketplaces = [],
  compact = false 
}: ProductAvailabilityBadgesProps) {
  
  if (!availableCountries.length && !availableMarketplaces.length) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {availableMarketplaces.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Badge variant="outline" className="gap-1">
                  <Store className="h-3 w-3" />
                  {availableMarketplaces.length}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1">
                  <p className="font-medium text-xs">Available Marketplaces:</p>
                  {availableMarketplaces.map(mp => (
                    <div key={mp} className="flex items-center gap-2 text-xs">
                      {activeMarketplaces.includes(mp) && (
                        <CheckCircle className="h-3 w-3 text-[#7cb342]" />
                      )}
                      <span>{mp}</span>
                      {activeMarketplaces.includes(mp) && (
                        <span className="text-[#7cb342]">(Active)</span>
                      )}
                    </div>
                  ))}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
        
        {availableCountries.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Badge variant="outline" className="gap-1">
                  <Globe className="h-3 w-3" />
                  {availableCountries.length}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <div className="space-y-1">
                  <p className="font-medium text-xs">Available Countries:</p>
                  <div className="flex flex-wrap gap-1">
                    {availableCountries.map(country => (
                      <span key={country} className="text-xs">
                        {COUNTRY_FLAGS[country.toUpperCase()] || '🌍'} {country}
                      </span>
                    ))}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {availableMarketplaces.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Store className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Available Marketplaces:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {availableMarketplaces.map(marketplace => {
              const isActive = activeMarketplaces.includes(marketplace);
              const colorClass = MARKETPLACE_COLORS[marketplace] || MARKETPLACE_COLORS['Other'];
              
              return (
                <TooltipProvider key={marketplace}>
                  <Tooltip>
                    <TooltipTrigger>
                      <Badge 
                        className={`${colorClass} gap-1`}
                      >
                        {marketplace}
                        {isActive && <CheckCircle className="h-3 w-3" />}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">
                        {isActive ? 'Active listing on ' : 'Available for '}{marketplace}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        </div>
      )}
      
      {availableCountries.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Available Countries:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {availableCountries.map(country => (
              <Badge key={country} variant="outline" className="gap-1">
                <span>{COUNTRY_FLAGS[country.toUpperCase()] || '🌍'}</span>
                <span>{country}</span>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
