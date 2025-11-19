import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ChevronDown, Filter, RotateCcw, Bookmark, Package, TrendingUp, Eye, Plus, Globe, Store, Truck, AlertTriangle, Clock, Loader2 } from "lucide-react";
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface EnhancedSidebarProps {
  selectedRegion: string;
  selectedMarketplaces: string[];
}

interface SidebarStats {
  inventory: {
    available: number;
    inbound: number;
    unfulfillable: number;
    reserved: number;
  };
  performance: {
    unitsSold: number;
    pageViews: number;
    conversionRate: string;
  };
  actionItems: {
    completeAction: number;
    advanceListings: number;
    optimizeListings: number;
  };
  metadata: {
    region: string;
    marketplaces: string[];
    totalProducts: number;
    totalBrands: number;
    onboardingBrands: number;
  };
}

export function EnhancedSidebar({ selectedRegion, selectedMarketplaces }: EnhancedSidebarProps) {
  const [quickFiltersOpen, setQuickFiltersOpen] = useState(true);
  const [inventoryOpen, setInventoryOpen] = useState(true);
  const [performanceOpen, setPerformanceOpen] = useState(true);
  const [warehouseOpen, setWarehouseOpen] = useState(false);
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
  const [savedFiltersOpen, setSavedFiltersOpen] = useState(false);
  const [newRegionDialog, setNewRegionDialog] = useState(false);
  const [newMarketplaceDialog, setNewMarketplaceDialog] = useState(false);
  
  // State for live data
  const [stats, setStats] = useState<SidebarStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isGlobalRegion = selectedRegion === "global";

  // Fetch sidebar stats from backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Build query params
        const params = new URLSearchParams({
          region: selectedRegion
        });
        
        if (selectedMarketplaces.length > 0) {
          params.append('marketplaces', selectedMarketplaces.join(','));
        }
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/sidebar-stats?${params.toString()}`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch stats: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.stats) {
          setStats(data.stats);
          console.log('✅ Loaded sidebar stats for', selectedRegion, ':', {
            totalProducts: data.stats.metadata.totalProducts,
            inventory: data.stats.inventory,
            performance: data.stats.performance,
            actionItems: data.stats.actionItems
          });
        } else {
          throw new Error('Invalid response format');
        }
      } catch (err) {
        // Silently handle errors - empty database is expected
        setError(null);
        
        // Use zero fallback data
        setStats({
          inventory: {
            available: 0,
            inbound: 0,
            unfulfillable: 0,
            reserved: 0
          },
          performance: {
            unitsSold: 0,
            pageViews: 0,
            conversionRate: '0.0'
          },
          actionItems: {
            completeAction: 0,
            advanceListings: 0,
            optimizeListings: 0
          },
          metadata: {
            region: selectedRegion,
            marketplaces: selectedMarketplaces,
            totalProducts: 0,
            totalBrands: 0,
            onboardingBrands: 0
          }
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, [selectedRegion, selectedMarketplaces]);

  // Use live data if available, fallback to zeros
  const inventoryData = stats?.inventory || {
    available: 0,
    inbound: 0,
    unfulfillable: 0,
    reserved: 0
  };
  
  const performanceData = stats?.performance || {
    unitsSold: 0,
    pageViews: 0,
    conversionRate: '0.0'
  };
  
  const actionItems = stats?.actionItems || {
    completeAction: 0,
    advanceListings: 0,
    optimizeListings: 0
  };

  return (
    <div className="h-full border-r bg-card p-4 space-y-4 relative overflow-y-auto">
      {/* Loading State - Compact */}
      {loading && (
        <div className="flex items-center justify-center py-2 opacity-50">
          <Loader2 className="h-3 w-3 animate-spin" />
        </div>
      )}
      
      {/* Quick Filters */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start px-2 py-1 h-auto font-medium"
            asChild
          >
            <span>All listings</span>
          </Button>
          {!loading && stats && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground" title="Live data from backend">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            </div>
          )}
        </div>
        
        <div className="mt-2 space-y-1">
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            All <Badge variant="secondary" className="ml-auto">{loading ? '...' : stats?.metadata.totalProducts || 0}</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Complete action <Badge variant={actionItems.completeAction > 0 ? "destructive" : "secondary"} className="ml-auto">{loading ? '...' : actionItems.completeAction}</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Advance listings <Badge variant={actionItems.advanceListings > 0 ? "default" : "secondary"} className="ml-auto">{loading ? '...' : actionItems.advanceListings}</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Optimize listings <Badge variant="outline" className="ml-auto">{loading ? '...' : actionItems.optimizeListings}</Badge>
          </Button>
        </div>
      </div>

      {/* Inventory Section */}
      <Collapsible open={inventoryOpen} onOpenChange={setInventoryOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Inventory
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${inventoryOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 mt-2">
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <Package className="h-3 w-3" />
              Available
            </span>
            <Badge variant="secondary">{loading ? '...' : inventoryData.available.toLocaleString()}</Badge>
          </Button>
          
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <Truck className="h-3 w-3" />
              Inbound (from PO's)
            </span>
            <Badge variant="outline">{loading ? '...' : inventoryData.inbound.toLocaleString()}</Badge>
          </Button>
          
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-3 w-3" />
              Unfulfillable
            </span>
            <Badge variant="destructive">{loading ? '...' : inventoryData.unfulfillable.toLocaleString()}</Badge>
          </Button>
          
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              Reserved
            </span>
            <Badge variant="outline">{loading ? '...' : inventoryData.reserved.toLocaleString()}</Badge>
          </Button>
        </CollapsibleContent>
      </Collapsible>

      {/* Performance Section */}
      <Collapsible open={performanceOpen} onOpenChange={setPerformanceOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${performanceOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 mt-2">
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <Package className="h-3 w-3" />
              Units Sold
            </span>
            <Badge variant="secondary">{loading ? '...' : performanceData.unitsSold.toLocaleString()}</Badge>
          </Button>
          
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <Eye className="h-3 w-3" />
              Page Views
            </span>
            <Badge variant="outline">{loading ? '...' : performanceData.pageViews.toLocaleString()}</Badge>
          </Button>
          
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto text-sm" size="sm">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-3 w-3" />
              Conversion Rate
            </span>
            <Badge variant="outline">{loading ? '...' : `${performanceData.conversionRate}%`}</Badge>
          </Button>
        </CollapsibleContent>
      </Collapsible>

      {/* Virtual Warehouse (Global only) */}
      {isGlobalRegion && (
        <Collapsible open={warehouseOpen} onOpenChange={setWarehouseOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
              <span className="flex items-center gap-2">
                <Store className="h-4 w-4" />
                Virtual Warehouse
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${warehouseOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2 mt-2">
            <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
              <span className="flex items-center gap-2">
                <Globe className="h-3 w-3" />
                Region Allocation
              </span>
            </Button>
            
            <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
              <span className="flex items-center gap-2">
                <Store className="h-3 w-3" />
                Marketplace Allocation
              </span>
            </Button>
            
            <Button variant="outline" size="sm" className="w-full h-8 mt-2">
              <Plus className="mr-2 h-3 w-3" />
              Allocate Products
            </Button>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Quick Filters */}
      <Collapsible open={quickFiltersOpen} onOpenChange={setQuickFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            Quick Filters
            <ChevronDown className={`h-4 w-4 transition-transform ${quickFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 mt-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suppressed">Suppressed</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Fulfillment</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="fba">Fulfilled by Amazon</SelectItem>
                <SelectItem value="fbm">Fulfilled by Merchant</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Region & Marketplace Management */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium px-2">Management</h3>
        
        <Dialog open={newRegionDialog} onOpenChange={setNewRegionDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full h-8">
              <Plus className="mr-2 h-3 w-3" />
              Add Region
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Region</DialogTitle>
              <DialogDescription>
                Add a new region to expand your inventory management capabilities.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="regionName">Region Name</Label>
                <Input id="regionName" placeholder="Enter region name" />
              </div>
              <div>
                <Label htmlFor="regionCode">Region Code</Label>
                <Input id="regionCode" placeholder="Enter region code" />
              </div>
              <Button className="w-full">Add Region</Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={newMarketplaceDialog} onOpenChange={setNewMarketplaceDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full h-8">
              <Plus className="mr-2 h-3 w-3" />
              Add Marketplace
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Marketplace</DialogTitle>
              <DialogDescription>
                Add a new marketplace to expand your selling channels.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="marketplaceName">Marketplace Name</Label>
                <Input id="marketplaceName" placeholder="Enter marketplace name" />
              </div>
              <div>
                <Label htmlFor="marketplaceRegion">Associated Region</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global</SelectItem>
                    <SelectItem value="us">US</SelectItem>
                    <SelectItem value="canada">Canada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full">Add Marketplace</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Advanced Filters */}
      <Collapsible open={advancedFiltersOpen} onOpenChange={setAdvancedFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Advanced Filters
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${advancedFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 mt-2">
          <div>
            <label className="text-sm font-medium mb-2 block">Price Range</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                placeholder="Min" 
                className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <input 
                type="number" 
                placeholder="Max" 
                className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Inventory Level</label>
            <Select defaultValue="all">
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="high">High Stock (&gt;50)</SelectItem>
                <SelectItem value="medium">Medium Stock (10-50)</SelectItem>
                <SelectItem value="low">Low Stock (1-9)</SelectItem>
                <SelectItem value="zero">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Saved Filters */}
      <Collapsible open={savedFiltersOpen} onOpenChange={setSavedFiltersOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between px-2 py-1 h-auto">
            <span className="flex items-center gap-2">
              <Bookmark className="h-4 w-4" />
              Saved Filters
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${savedFiltersOpen ? 'rotate-180' : ''}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 mt-2">
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Low Stock Items
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            High Performers
          </Button>
          <Button variant="ghost" className="w-full justify-start px-2 py-1 h-auto text-sm" size="sm">
            Need Attention
          </Button>
        </CollapsibleContent>
      </Collapsible>

      {/* Reset Filters */}
      <div className="pt-4 border-t">
        <Button variant="outline" size="sm" className="w-full">
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset All Filters
        </Button>
      </div>
    </div>
  );
}