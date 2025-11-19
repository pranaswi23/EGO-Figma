import { useState, useEffect, useMemo } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { MoreHorizontal, Eye, Edit, Trash2, Package, TrendingUp, TrendingDown, Store, Globe, Plus, BarChart3 } from "lucide-react";

interface InventoryItem {
  id: string;
  image: string;
  title: string;
  sku: string;
  globalSku: string;
  regionalSku: string;
  marketplaceId: string;
  offerSku: string;
  condition: string;
  status: 'Available' | 'Out of stock' | 'Suppressed' | 'Reserved';
  quantity: number;
  sales: number;
  price: number;
  shippingCost: number;
  estimatedFees: number;
  performance: 'good' | 'poor' | 'neutral';
  region: string;
  marketplaces: string[];
  regions?: string[];
  analytics: {
    [marketplace: string]: {
      unitsSold: number;
      pageViews: number;
      conversionRate: number;
      sales: number;
    };
  };
  allocation: {
    [region: string]: {
      [marketplace: string]: number;
    };
  };
  allocationPercentages: {
    [marketplace: string]: number;
  };
}

interface EnhancedInventoryTableProps {
  selectedRegion: string;
  selectedMarketplaces: string[];
  onEditListing: (listingId: string) => void;
  highlightedProduct?: string | null;
  onRegionNavigation?: (region: string, productId?: string) => void;
}

const MARKETPLACES = [
  'Amazon', 'Walmart', 'eBay', 'TikTok', 'Rakuten', 'Lazada', 'Shopee', 'JD', 'Coupang', 'Coupang Wing'
];

// Reduced mock data for better performance - only showing first 3 items
const mockItems: InventoryItem[] = [
  {
    id: "1",
    image: "https://images.unsplash.com/photo-1674027392842-29f8354e236c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXRhaWwlMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTkzMDYzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "65\" UHD Samsung Television Quantum 4K Pro",
    sku: "SAMSQ65-4K",
    globalSku: "GLB-TV-001",
    regionalSku: "US-TV-001",
    marketplaceId: "B08N5WRWNW",
    offerSku: "OFF-TV-001",
    condition: "New",
    status: "Available",
    quantity: 5,
    sales: 23,
    price: 799.99,
    shippingCost: 0,
    estimatedFees: 119.99,
    performance: 'good',
    region: 'global',
    marketplaces: ['Amazon', 'Walmart', 'eBay'],
    regions: ['US', 'Canada', 'UK & EU'],
    analytics: {
      'Amazon': { unitsSold: 15, pageViews: 1250, conversionRate: 1.2, sales: 11999.85 }
    },
    allocation: {
      'us': { 'Amazon': 50, 'Walmart': 30, 'eBay': 20 }
    },
    allocationPercentages: {
      'Amazon': 45,
      'Walmart': 30,
      'eBay': 25
    }
  },
  {
    id: "2", 
    image: "https://images.unsplash.com/photo-1645684084216-b52ba9e12aaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMGdhZGdldHN8ZW58MXx8fHwxNzU5MzM0OTk5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Wireless Bluetooth Headphones Premium Sound Quality",
    sku: "WBH-PREM-001",
    globalSku: "GLB-HDP-002",
    regionalSku: "US-HDP-002",
    marketplaceId: "B07K4NRKSN",
    offerSku: "OFF-HDP-002",
    condition: "New",
    status: "Available", 
    quantity: 12,
    sales: 45,
    price: 199.99,
    shippingCost: 9.99,
    estimatedFees: 29.99,
    performance: 'good',
    region: 'global',
    marketplaces: ['Amazon', 'TikTok', 'eBay'],
    regions: ['US', 'Canada', 'Mexico'],
    analytics: {
      'Amazon': { unitsSold: 25, pageViews: 2100, conversionRate: 1.19, sales: 4999.75 },
      'TikTok': { unitsSold: 15, pageViews: 1800, conversionRate: 0.83, sales: 2999.85 },
      'eBay': { unitsSold: 5, pageViews: 680, conversionRate: 0.74, sales: 999.95 }
    },
    allocation: {
      'us': { 'Amazon': 100, 'TikTok': 80, 'eBay': 50 },
      'canada': { 'Amazon': 40, 'eBay': 20 },
      'uk-eu': { 'Amazon': 60, 'eBay': 25 }
    },
    allocationPercentages: {
      'Amazon': 50,
      'TikTok': 30,
      'eBay': 20
    }
  },
  {
    id: "3",
    image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400",
    title: "Smartphone Case Protective Clear Cover iPhone 15 Pro",
    sku: "SPC-IP15P-001",
    globalSku: "GLB-CSE-003",
    regionalSku: "US-CSE-003",
    marketplaceId: "B09KMVXT4K",
    offerSku: "OFF-CSE-003",
    condition: "New",
    status: "Available",
    quantity: 250,
    sales: 189,
    price: 24.99,
    shippingCost: 4.99,
    estimatedFees: 3.75,
    performance: 'good',
    region: 'global',
    marketplaces: ['Amazon', 'eBay', 'TikTok', 'Walmart'],
    regions: ['US', 'Canada', 'UK & EU', 'Australia', 'Japan'],
    analytics: {
      'Amazon': { unitsSold: 120, pageViews: 5500, conversionRate: 2.18, sales: 2999.88 },
      'eBay': { unitsSold: 45, pageViews: 2100, conversionRate: 2.14, sales: 1124.55 },
      'TikTok': { unitsSold: 15, pageViews: 800, conversionRate: 1.88, sales: 374.85 },
      'Walmart': { unitsSold: 9, pageViews: 450, conversionRate: 2.0, sales: 224.91 }
    },
    allocation: {
      'us': { 'Amazon': 150, 'eBay': 50, 'TikTok': 30, 'Walmart': 20 },
      'canada': { 'Amazon': 25, 'eBay': 15 }
    },
    allocationPercentages: {
      'Amazon': 60,
      'eBay': 20,
      'TikTok': 12,
      'Walmart': 8
    }
  },
  {
    id: "4",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400",
    title: "Gaming Mechanical Keyboard RGB Backlit Wireless",
    sku: "GMK-RGB-W001",
    globalSku: "GLB-KBD-004",
    regionalSku: "US-KBD-004",
    marketplaceId: "B08RJQX3KF",
    offerSku: "OFF-KBD-004",
    condition: "New",
    status: "Available",
    quantity: 45,
    sales: 67,
    price: 129.99,
    shippingCost: 12.99,
    estimatedFees: 19.50,
    performance: 'good',
    region: 'global',
    marketplaces: ['Amazon', 'Newegg', 'eBay'],
    regions: ['US', 'Canada', 'UK & EU'],
    analytics: {
      'Amazon': { unitsSold: 42, pageViews: 1800, conversionRate: 2.33, sales: 5459.58 },
      'Newegg': { unitsSold: 18, pageViews: 850, conversionRate: 2.12, sales: 2339.82 },
      'eBay': { unitsSold: 7, pageViews: 380, conversionRate: 1.84, sales: 909.93 }
    },
    allocation: {
      'us': { 'Amazon': 30, 'Newegg': 10, 'eBay': 5 }
    },
    allocationPercentages: {
      'Amazon': 65,
      'Newegg': 25,
      'eBay': 10
    }
  },
  {
    id: "5",
    image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=400",
    title: "Fitness Tracker Smart Watch Health Monitor",
    sku: "FTW-HM-001",
    globalSku: "GLB-WAT-005",
    regionalSku: "US-WAT-005",
    marketplaceId: "B087DGZKQ7",
    offerSku: "OFF-WAT-005",
    condition: "New",
    status: "Out of stock",
    quantity: 0,
    sales: 156,
    price: 89.99,
    shippingCost: 6.99,
    estimatedFees: 13.50,
    performance: 'poor',
    region: 'global',
    marketplaces: ['Amazon', 'Walmart', 'Target'],
    regions: ['US', 'Canada', 'Australia'],
    analytics: {
      'Amazon': { unitsSold: 98, pageViews: 4200, conversionRate: 2.33, sales: 8819.02 },
      'Walmart': { unitsSold: 35, pageViews: 1850, conversionRate: 1.89, sales: 3149.65 },
      'Target': { unitsSold: 23, pageViews: 1200, conversionRate: 1.92, sales: 2069.77 }
    },
    allocation: {
      'us': { 'Amazon': 0, 'Walmart': 0, 'Target': 0 }
    },
    allocationPercentages: {
      'Amazon': 50,
      'Walmart': 30,
      'Target': 20
    }
  },
  // Canada-specific items
  {
    id: "6",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    title: "Winter Jacket Insulated Waterproof Outdoor Coat",
    sku: "WJ-CAD-001",
    globalSku: "GLB-JAC-006",
    regionalSku: "CA-JAC-006",
    marketplaceId: "CA-B09HGFXR21",
    offerSku: "OFF-JAC-CA-006",
    condition: "New",
    status: "Available",
    quantity: 85,
    sales: 34,
    price: 149.99,
    shippingCost: 15.99,
    estimatedFees: 22.50,
    performance: 'good',
    region: 'canada',
    marketplaces: ['Amazon', 'Canadian Tire', 'Shoppers'],
    analytics: {
      'Amazon': { unitsSold: 22, pageViews: 980, conversionRate: 2.24, sales: 3299.78 },
      'Canadian Tire': { unitsSold: 8, pageViews: 450, conversionRate: 1.78, sales: 1199.92 },
      'Shoppers': { unitsSold: 4, pageViews: 200, conversionRate: 2.0, sales: 599.96 }
    },
    allocation: {
      'canada': { 'Amazon': 60, 'Canadian Tire': 20, 'Shoppers': 5 }
    },
    allocationPercentages: {
      'Amazon': 70,
      'Canadian Tire': 20,
      'Shoppers': 10
    }
  },
  // UK & EU items
  {
    id: "7",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
    title: "Premium Coffee Maker Espresso Machine Stainless Steel",
    sku: "PCM-EU-001",
    globalSku: "GLB-COF-007",
    regionalSku: "EU-COF-007",
    marketplaceId: "EU-B08STQR4HY",
    offerSku: "OFF-COF-EU-007",
    condition: "New",
    status: "Available",
    quantity: 28,
    sales: 67,
    price: 299.99,
    shippingCost: 25.99,
    estimatedFees: 45.00,
    performance: 'good',
    region: 'uk-eu',
    marketplaces: ['Amazon', 'eBay', 'Allegro'],
    analytics: {
      'Amazon': { unitsSold: 45, pageViews: 1850, conversionRate: 2.43, sales: 13499.55 },
      'eBay': { unitsSold: 15, pageViews: 720, conversionRate: 2.08, sales: 4499.85 },
      'Allegro': { unitsSold: 7, pageViews: 280, conversionRate: 2.5, sales: 2099.93 }
    },
    allocation: {
      'uk-eu': { 'Amazon': 20, 'eBay': 6, 'Allegro': 2 }
    },
    allocationPercentages: {
      'Amazon': 65,
      'eBay': 25,
      'Allegro': 10
    }
  }
];

export function EnhancedInventoryTable({ selectedRegion, selectedMarketplaces, onEditListing, highlightedProduct, onRegionNavigation }: EnhancedInventoryTableProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("title");
  const [allocationDialog, setAllocationDialog] = useState<string | null>(null);
  const [analyticsDialog, setAnalyticsDialog] = useState<string | null>(null);
  const [addMarketplaceDialog, setAddMarketplaceDialog] = useState<string | null>(null);

  // Filter items based on selected region and marketplaces
  const regionFilteredItems = selectedRegion === "global" 
    ? mockItems.filter(item => item.region === "global")
    : mockItems.filter(item => item.region === selectedRegion || item.region === "global");

  const marketplaceFilteredItems = selectedMarketplaces.length === 0 
    ? regionFilteredItems 
    : regionFilteredItems.filter(item => 
        item.marketplaces.some(marketplace => selectedMarketplaces.includes(marketplace))
      );

  const handleSelectAll = (checked: boolean) => {
    setSelectedItems(checked ? marketplaceFilteredItems.map(item => item.id) : []);
  };

  const handleSelectItem = (itemId: string, checked: boolean) => {
    setSelectedItems(prev => 
      checked 
        ? [...prev, itemId]
        : prev.filter(id => id !== itemId)
    );
  };

  const filteredItems = marketplaceFilteredItems.filter(item => 
    statusFilter === "all" || item.status.toLowerCase() === statusFilter
  );

  // Reset selected items when region changes
  useEffect(() => {
    setSelectedItems([]);
  }, [selectedRegion, selectedMarketplaces]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Available': return 'default';
      case 'Out of stock': return 'destructive';
      case 'Suppressed': return 'secondary';
      case 'Reserved': return 'outline';
      default: return 'default';
    }
  };

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'good': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'poor': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <TrendingUp className="h-4 w-4 text-gray-500" />;
    }
  };

  const convertRegionName = (displayName: string): string => {
    const regionMap: { [key: string]: string } = {
      'US': 'us',
      'Canada': 'canada',
      'Mexico': 'mexico',
      'UK & EU': 'uk-eu',
      'Australia': 'australia',
      'Japan': 'japan',
      'India': 'india',
      'Korea': 'korea',
      'Philippines': 'philippines',
      'China': 'china'
    };
    return regionMap[displayName] || displayName.toLowerCase().replace(/\s+/g, '-').replace('&', '');
  };

  const selectedItem = allocationDialog ? mockItems.find(item => item.id === allocationDialog) : null;
  const analyticsItem = analyticsDialog ? mockItems.find(item => item.id === analyticsDialog) : null;

  return (
    <div className="space-y-4">
      {/* Bulk Actions and Filters */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={selectedItems.length === 0}>
                Complete action ({selectedItems.length} selected)
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <Package className="mr-2 h-4 w-4" />
                Update Inventory
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Listings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Globe className="mr-2 h-4 w-4" />
                Allocate to Regions
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Store className="mr-2 h-4 w-4" />
                Add to Marketplaces
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Items
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="out of stock">Out of Stock</SelectItem>
              <SelectItem value="suppressed">Suppressed</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="quantity">Quantity</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="performance">Performance</SelectItem>
            </SelectContent>
          </Select>
        </div>


      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-4 text-left">
                  <Checkbox 
                    checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 text-left">Listing details</th>
                <th className="p-4 text-left">Product details</th>
                <th className="p-4 text-left">SKU Information</th>
                {selectedRegion === "global" && <th className="p-4 text-left">Regions</th>}
                <th className="p-4 text-left">Marketplaces</th>
                <th className="p-4 text-left">Performance</th>
                <th className="p-4 text-left">Inventory</th>
                <th className="p-4 text-left">Price and shipping cost</th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr 
                  key={item.id} 
                  className={`border-b hover:bg-muted/30 transition-colors ${
                    highlightedProduct === item.id ? 'bg-yellow-100 dark:bg-yellow-900/20 ring-2 ring-yellow-400 dark:ring-yellow-600' : ''
                  }`}
                >
                  <td className="p-4">
                    <Checkbox 
                      checked={selectedItems.includes(item.id)}
                      onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback 
                        src={item.image} 
                        alt={item.title}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div>
                        <p className="max-w-xs truncate">{item.title}</p>
                        <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>{item.condition}</p>
                      <Badge variant={getStatusBadgeVariant(item.status)} className="mt-1">
                        {item.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      {selectedRegion === "global" ? (
                        <p className="text-xs text-muted-foreground">Global: <span className="font-mono">{item.globalSku}</span></p>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">Global: <span className="font-mono">{item.globalSku}</span></p>
                          <p className="text-xs text-muted-foreground">Regional: <span className="font-mono">{item.regionalSku}</span></p>
                          <p className="text-xs text-muted-foreground">Marketplace: <span className="font-mono">{item.marketplaceId}</span></p>
                          <p className="text-xs text-muted-foreground">Offer: <span className="font-mono">{item.offerSku}</span></p>
                        </>
                      )}
                    </div>
                  </td>
                  {selectedRegion === "global" && (
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-40">
                        {item.regions?.slice(0, 3).map(region => (
                          <Badge 
                            key={region} 
                            variant="outline" 
                            className="text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => onRegionNavigation?.(convertRegionName(region), item.id)}
                          >
                            {region}
                          </Badge>
                        ))}
                        {(item.regions?.length || 0) > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{(item.regions?.length || 0) - 3}
                          </Badge>
                        )}
                      </div>
                    </td>
                  )}
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1 max-w-40">
                      {item.marketplaces.slice(0, 3).map(marketplace => (
                        <Badge key={marketplace} variant="outline" className="text-xs">
                          {marketplace}
                        </Badge>
                      ))}
                      {item.marketplaces.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{item.marketplaces.length - 3}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getPerformanceIcon(item.performance)}
                      <div>
                        <p className="text-sm">{item.sales} sales</p>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 p-1 text-xs"
                          onClick={() => setAnalyticsDialog(item.id)}
                        >
                          <BarChart3 className="h-3 w-3 mr-1" />
                          View Analytics
                        </Button>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>{item.quantity} available</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity > 5 ? 'In stock' : item.quantity === 0 ? 'Out of stock' : 'Low stock'}
                      </p>
                      {selectedRegion === "global" && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 p-1 text-xs mt-1"
                          onClick={() => setAllocationDialog(item.id)}
                        >
                          <Globe className="h-3 w-3 mr-1" />
                          Allocate
                        </Button>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>${item.price.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.shippingCost === 0 ? 'Free shipping' : `+$${item.shippingCost.toFixed(2)} shipping`}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEditListing(item.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Listing
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setAddMarketplaceDialog(item.id)}>
                          <Store className="mr-2 h-4 w-4" />
                          Add to Marketplaces
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Package className="mr-2 h-4 w-4" />
                          Update Inventory
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No items found matching the current filters.
        </div>
      )}

      {/* Allocation Dialog */}
      <Dialog open={!!allocationDialog} onOpenChange={(open) => !open && setAllocationDialog(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Virtual Warehouse Allocation - {selectedItem?.title}</DialogTitle>
            <DialogDescription>
              Manage inventory allocation across regions and marketplaces for this product.
            </DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <Tabs defaultValue="regions" className="w-full">
              <TabsList>
                <TabsTrigger value="regions">Region Allocation</TabsTrigger>
                <TabsTrigger value="marketplaces">Marketplace Allocation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="regions" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(selectedItem.allocation).map(([region, marketplaces]) => (
                    <div key={region} className="border rounded-lg p-4">
                      <h4 className="font-medium mb-3 capitalize">{region}</h4>
                      <div className="space-y-2">
                        {Object.entries(marketplaces).map(([marketplace, quantity]) => (
                          <div key={marketplace} className="flex items-center justify-between">
                            <span className="text-sm">{marketplace}</span>
                            <Input 
                              type="number" 
                              defaultValue={quantity} 
                              className="w-20 h-8" 
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full">Update Allocation</Button>
              </TabsContent>
              
              <TabsContent value="marketplaces" className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  {MARKETPLACES.map(marketplace => (
                    <div key={marketplace} className="border rounded-lg p-4">
                      <h4 className="font-medium mb-2">{marketplace}</h4>
                      <Label className="text-sm">Quantity</Label>
                      <Input type="number" className="h-8 mt-1" placeholder="0" />
                    </div>
                  ))}
                </div>
                <Button className="w-full">Save Marketplace Allocation</Button>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog */}
      <Dialog open={!!analyticsDialog} onOpenChange={(open) => !open && setAnalyticsDialog(null)}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Product Analytics - {analyticsItem?.title}</DialogTitle>
            <DialogDescription>
              View detailed performance metrics and analytics for this product across all marketplaces.
            </DialogDescription>
          </DialogHeader>
          {analyticsItem && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium">Total Units Sold</h4>
                  <p className="text-2xl font-bold">
                    {Object.values(analyticsItem.analytics).reduce((sum, data) => sum + data.unitsSold, 0)}
                  </p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium">Total Page Views</h4>
                  <p className="text-2xl font-bold">
                    {Object.values(analyticsItem.analytics).reduce((sum, data) => sum + data.pageViews, 0).toLocaleString()}
                  </p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium">Average Conversion Rate</h4>
                  <p className="text-2xl font-bold">
                    {(Object.values(analyticsItem.analytics).reduce((sum, data) => sum + data.conversionRate, 0) / Object.keys(analyticsItem.analytics).length).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium">Total Sales</h4>
                  <p className="text-2xl font-bold">
                    ${Object.values(analyticsItem.analytics).reduce((sum, data) => sum + data.sales, 0).toLocaleString()}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium">Marketplace Breakdown</h4>
                <div className="grid gap-4">
                  {Object.entries(analyticsItem.analytics).map(([marketplace, data]) => (
                    <div key={marketplace} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium">{marketplace}</h5>
                        <Badge variant="outline">{data.conversionRate}% conversion</Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Units Sold</p>
                          <p className="font-medium">{data.unitsSold}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Page Views</p>
                          <p className="font-medium">{data.pageViews.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Conversion Rate</p>
                          <p className="font-medium">{data.conversionRate}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Sales</p>
                          <p className="font-medium">${data.sales.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add to Marketplaces Dialog */}
      <Dialog open={!!addMarketplaceDialog} onOpenChange={(open) => !open && setAddMarketplaceDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product to Marketplaces</DialogTitle>
            <DialogDescription>
              Select the marketplaces where you want to list this product.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {MARKETPLACES.filter(marketplace => 
                !selectedItem?.marketplaces.includes(marketplace)
              ).map(marketplace => (
                <div key={marketplace} className="flex items-center space-x-2">
                  <Checkbox id={marketplace} />
                  <Label htmlFor={marketplace}>{marketplace}</Label>
                </div>
              ))}
            </div>
            <Button className="w-full">Add to Selected Marketplaces</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}