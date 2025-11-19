import React, { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  ArrowLeft, 
  Package, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Download,
  Filter,
  Search,
  ShoppingCart,
  Store,
  Globe,
  BarChart3,
  ArrowUpDown,
  Eye,
  ExternalLink,
  Warehouse,
  Clock,
  Activity,
  XCircle,
  MinusCircle,
  Ban,
  FileQuestion,
  PlayCircle
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface MarketplaceInventoryDashboardProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
}

interface MarketplaceInventoryItem {
  sku: string;
  productName: string;
  asin?: string;
  marketplaceId: string;
  availableQty: number;
  inboundQty: number;
  reservedQty: number;
  unfulfillableQty: number;
  totalQty: number;
  price: number;
  lastSyncTime: string;
  syncStatus: 'synced' | 'syncing' | 'error' | 'pending';
  listingStatus: 'active' | 'inactive' | 'closed' | 'missing-offer' | 'removed' | 'incomplete' | 'suppressed';
  lowStockThreshold: number;
  category?: string;
  imageUrl?: string;
}

interface MarketplaceAccount {
  id: string;
  marketplace: string;
  accountName: string;
  sellerName: string;
  region: string;
  currency: string;
  connected: boolean;
  lastSync: string;
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  activeListings: number;
  inactiveListings: number;
  missingOffers: number;
  closedListings: number;
  removedListings: number;
  icon: string;
  color: string;
}

const mockMarketplaceAccounts: MarketplaceAccount[] = [
  {
    id: 'amz-us-001',
    marketplace: 'Amazon',
    accountName: 'Amazon US - Main Account',
    sellerName: 'Epic Global Store',
    region: 'North America',
    currency: 'USD',
    connected: true,
    lastSync: '2 minutes ago',
    totalProducts: 1247,
    lowStockCount: 23,
    outOfStockCount: 5,
    activeListings: 1189,
    inactiveListings: 12,
    missingOffers: 8,
    closedListings: 5,
    removedListings: 10,
    icon: '📦',
    color: 'bg-orange-50 border-orange-200 text-orange-700'
  },
  {
    id: 'wmt-us-001',
    marketplace: 'Walmart',
    accountName: 'Walmart US Marketplace',
    sellerName: 'Epic Global',
    region: 'North America',
    currency: 'USD',
    connected: true,
    lastSync: '5 minutes ago',
    totalProducts: 856,
    lowStockCount: 15,
    outOfStockCount: 3,
    activeListings: 812,
    inactiveListings: 8,
    missingOffers: 5,
    closedListings: 3,
    removedListings: 7,
    icon: '🏪',
    color: 'bg-blue-50 border-blue-200 text-blue-700'
  },
  {
    id: 'ebay-us-001',
    marketplace: 'eBay',
    accountName: 'eBay US Store',
    sellerName: 'epicglobal_store',
    region: 'North America',
    currency: 'USD',
    connected: true,
    lastSync: '10 minutes ago',
    totalProducts: 634,
    lowStockCount: 8,
    outOfStockCount: 2,
    activeListings: 605,
    inactiveListings: 6,
    missingOffers: 4,
    closedListings: 2,
    removedListings: 5,
    icon: '🔴',
    color: 'bg-yellow-50 border-yellow-200 text-yellow-700'
  },
  {
    id: 'tiktok-us-001',
    marketplace: 'TikTok',
    accountName: 'TikTok Shop US',
    sellerName: 'EpicGlobalShop',
    region: 'North America',
    currency: 'USD',
    connected: true,
    lastSync: '3 minutes ago',
    totalProducts: 423,
    lowStockCount: 12,
    outOfStockCount: 1,
    activeListings: 402,
    inactiveListings: 5,
    missingOffers: 3,
    closedListings: 1,
    removedListings: 4,
    icon: '🎵',
    color: 'bg-pink-50 border-pink-200 text-pink-700'
  },
  {
    id: 'rakuten-jp-001',
    marketplace: 'Rakuten',
    accountName: 'Rakuten Japan',
    sellerName: 'Epic Global Japan',
    region: 'Asia Pacific',
    currency: 'JPY',
    connected: true,
    lastSync: '8 minutes ago',
    totalProducts: 512,
    lowStockCount: 7,
    outOfStockCount: 0,
    activeListings: 495,
    inactiveListings: 4,
    missingOffers: 2,
    closedListings: 0,
    removedListings: 3,
    icon: '🇯🇵',
    color: 'bg-red-50 border-red-200 text-red-700'
  },
  {
    id: 'lazada-sg-001',
    marketplace: 'Lazada',
    accountName: 'Lazada Singapore',
    sellerName: 'Epic Global SG',
    region: 'Southeast Asia',
    currency: 'SGD',
    connected: true,
    lastSync: '15 minutes ago',
    totalProducts: 389,
    lowStockCount: 11,
    outOfStockCount: 4,
    activeListings: 356,
    inactiveListings: 7,
    missingOffers: 6,
    closedListings: 4,
    removedListings: 8,
    icon: '🛒',
    color: 'bg-purple-50 border-purple-200 text-purple-700'
  },
  {
    id: 'shopee-sg-001',
    marketplace: 'Shopee',
    accountName: 'Shopee Singapore',
    sellerName: 'epicglobalsg',
    region: 'Southeast Asia',
    currency: 'SGD',
    connected: true,
    lastSync: '6 minutes ago',
    totalProducts: 567,
    lowStockCount: 19,
    outOfStockCount: 6,
    activeListings: 528,
    inactiveListings: 9,
    missingOffers: 7,
    closedListings: 6,
    removedListings: 11,
    icon: '🧡',
    color: 'bg-orange-50 border-orange-300 text-orange-700'
  },
  {
    id: 'jd-cn-001',
    marketplace: 'JD',
    accountName: 'JD.com China',
    sellerName: 'Epic Global CN',
    region: 'China',
    currency: 'CNY',
    connected: true,
    lastSync: '12 minutes ago',
    totalProducts: 445,
    lowStockCount: 9,
    outOfStockCount: 2,
    activeListings: 421,
    inactiveListings: 5,
    missingOffers: 3,
    closedListings: 2,
    removedListings: 6,
    icon: '🇨🇳',
    color: 'bg-red-50 border-red-300 text-red-700'
  },
  {
    id: 'coupang-kr-001',
    marketplace: 'Coupang',
    accountName: 'Coupang Korea',
    sellerName: 'Epic Global KR',
    region: 'Korea',
    currency: 'KRW',
    connected: true,
    lastSync: '4 minutes ago',
    totalProducts: 298,
    lowStockCount: 5,
    outOfStockCount: 1,
    activeListings: 283,
    inactiveListings: 3,
    missingOffers: 2,
    closedListings: 1,
    removedListings: 4,
    icon: '🇰🇷',
    color: 'bg-indigo-50 border-indigo-200 text-indigo-700'
  },
  {
    id: 'coupang-wing-001',
    marketplace: 'Coupang Wing',
    accountName: 'Coupang Wing Taiwan',
    sellerName: 'Epic Global TW',
    region: 'Taiwan',
    currency: 'TWD',
    connected: true,
    lastSync: '7 minutes ago',
    totalProducts: 201,
    lowStockCount: 4,
    outOfStockCount: 0,
    activeListings: 191,
    inactiveListings: 2,
    missingOffers: 1,
    closedListings: 0,
    removedListings: 3,
    icon: '🇹🇼',
    color: 'bg-cyan-50 border-cyan-200 text-cyan-700'
  }
];

// Mock inventory data generator
const generateMockInventory = (marketplaceId: string, count: number): MarketplaceInventoryItem[] => {
  const products = [
    { name: 'Samsung 65" 4K TV', sku: 'SAMSQ65-4K', category: 'Electronics' },
    { name: 'Sony WH-1000XM5 Headphones', sku: 'SONY-WH1000XM5', category: 'Audio' },
    { name: 'Apple AirPods Pro', sku: 'APPLE-AIRPODS-PRO', category: 'Audio' },
    { name: 'Nintendo Switch OLED', sku: 'NINTENDO-SW-OLED', category: 'Gaming' },
    { name: 'iPad Air 5th Gen', sku: 'APPLE-IPAD-AIR5', category: 'Tablets' },
    { name: 'Canon EOS R5', sku: 'CANON-EOS-R5', category: 'Cameras' },
    { name: 'DJI Mini 3 Pro Drone', sku: 'DJI-MINI3-PRO', category: 'Drones' },
    { name: 'LG C2 OLED 55"', sku: 'LG-C2-55OLED', category: 'TVs' },
    { name: 'Dyson V15 Vacuum', sku: 'DYSON-V15', category: 'Home Appliances' },
    { name: 'Kindle Paperwhite', sku: 'AMZ-KINDLE-PW', category: 'E-readers' }
  ];

  const listingStatuses: Array<'active' | 'inactive' | 'closed' | 'missing-offer' | 'removed' | 'incomplete' | 'suppressed'> = [
    'active', 'active', 'active', 'active', 'active', 'active', 'active',
    'inactive', 'missing-offer', 'closed', 'removed', 'incomplete', 'suppressed'
  ];

  return products.slice(0, count).map((product, index) => ({
    sku: product.sku,
    productName: product.name,
    asin: `B0${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    marketplaceId,
    availableQty: Math.floor(Math.random() * 500) + 10,
    inboundQty: Math.floor(Math.random() * 200),
    reservedQty: Math.floor(Math.random() * 50),
    unfulfillableQty: Math.floor(Math.random() * 10),
    totalQty: 0,
    price: Math.floor(Math.random() * 1000) + 50,
    lastSyncTime: `${Math.floor(Math.random() * 30) + 1} minutes ago`,
    syncStatus: ['synced', 'synced', 'synced', 'syncing', 'error'][Math.floor(Math.random() * 5)] as any,
    listingStatus: listingStatuses[Math.floor(Math.random() * listingStatuses.length)],
    lowStockThreshold: 50,
    category: product.category
  })).map(item => ({
    ...item,
    totalQty: item.availableQty + item.inboundQty + item.reservedQty + item.unfulfillableQty
  }));
};

export default function MarketplaceInventoryDashboard({ onBack, onNavigate }: MarketplaceInventoryDashboardProps) {
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncingMarketplaces, setSyncingMarketplaces] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterListingStatus, setFilterListingStatus] = useState<string>('all');

  // Generate inventory for all marketplaces
  const allInventory = useMemo(() => {
    return mockMarketplaceAccounts.flatMap(account => 
      generateMockInventory(account.id, 10)
    );
  }, []);

  const filteredInventory = useMemo(() => {
    let filtered = allInventory;

    // Filter by marketplace
    if (selectedMarketplace !== 'all') {
      filtered = filtered.filter(item => item.marketplaceId === selectedMarketplace);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.asin?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by stock status
    if (filterStatus === 'low-stock') {
      filtered = filtered.filter(item => item.availableQty <= item.lowStockThreshold);
    } else if (filterStatus === 'out-of-stock') {
      filtered = filtered.filter(item => item.availableQty === 0);
    } else if (filterStatus === 'in-stock') {
      filtered = filtered.filter(item => item.availableQty > item.lowStockThreshold);
    }

    // Filter by listing status
    if (filterListingStatus !== 'all') {
      filtered = filtered.filter(item => item.listingStatus === filterListingStatus);
    }

    return filtered;
  }, [allInventory, selectedMarketplace, searchQuery, filterStatus, filterListingStatus]);

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    const totalProducts = allInventory.length;
    const lowStockItems = allInventory.filter(item => item.availableQty <= item.lowStockThreshold).length;
    const outOfStockItems = allInventory.filter(item => item.availableQty === 0).length;
    const totalValue = allInventory.reduce((sum, item) => sum + (item.availableQty * item.price), 0);
    const totalUnits = allInventory.reduce((sum, item) => sum + item.availableQty, 0);
    
    // Listing status counts
    const activeListings = allInventory.filter(item => item.listingStatus === 'active').length;
    const inactiveListings = allInventory.filter(item => item.listingStatus === 'inactive').length;
    const missingOffers = allInventory.filter(item => item.listingStatus === 'missing-offer').length;
    const closedListings = allInventory.filter(item => item.listingStatus === 'closed').length;
    const removedListings = allInventory.filter(item => item.listingStatus === 'removed').length;
    const incompleteListings = allInventory.filter(item => item.listingStatus === 'incomplete').length;
    const suppressedListings = allInventory.filter(item => item.listingStatus === 'suppressed').length;

    return {
      totalProducts,
      lowStockItems,
      outOfStockItems,
      totalValue,
      totalUnits,
      healthyStock: totalProducts - lowStockItems - outOfStockItems,
      activeListings,
      inactiveListings,
      missingOffers,
      closedListings,
      removedListings,
      incompleteListings,
      suppressedListings
    };
  }, [allInventory]);

  const handleSyncMarketplace = (marketplaceId: string) => {
    setSyncingMarketplaces(prev => new Set(prev).add(marketplaceId));
    toast.info(`Syncing inventory from ${mockMarketplaceAccounts.find(m => m.id === marketplaceId)?.marketplace}...`);
    
    setTimeout(() => {
      setSyncingMarketplaces(prev => {
        const newSet = new Set(prev);
        newSet.delete(marketplaceId);
        return newSet;
      });
      toast.success('Inventory sync completed!');
    }, 2000);
  };

  const handleSyncAll = () => {
    mockMarketplaceAccounts.forEach(account => {
      setSyncingMarketplaces(prev => new Set(prev).add(account.id));
    });
    toast.info('Syncing all marketplace inventories...');
    
    setTimeout(() => {
      setSyncingMarketplaces(new Set());
      toast.success('All inventories synced successfully!');
    }, 3000);
  };

  const getStockStatusBadge = (item: MarketplaceInventoryItem) => {
    if (item.availableQty === 0) {
      return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Out of Stock</Badge>;
    } else if (item.availableQty <= item.lowStockThreshold) {
      return <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-300"><AlertTriangle className="h-3 w-3" />Low Stock</Badge>;
    } else {
      return <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300"><CheckCircle className="h-3 w-3" />In Stock</Badge>;
    }
  };

  const getSyncStatusBadge = (status: string) => {
    switch (status) {
      case 'synced':
        return <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300"><CheckCircle className="h-3 w-3" />Synced</Badge>;
      case 'syncing':
        return <Badge variant="outline" className="gap-1 bg-blue-50 text-blue-700 border-blue-300"><RefreshCw className="h-3 w-3 animate-spin" />Syncing</Badge>;
      case 'error':
        return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Error</Badge>;
      case 'pending':
        return <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" />Pending</Badge>;
      default:
        return null;
    }
  };

  const getListingStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300"><PlayCircle className="h-3 w-3" />Active</Badge>;
      case 'inactive':
        return <Badge variant="outline" className="gap-1 bg-gray-100 text-gray-700 border-gray-300"><MinusCircle className="h-3 w-3" />Inactive</Badge>;
      case 'missing-offer':
        return <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-300"><FileQuestion className="h-3 w-3" />Missing Offer</Badge>;
      case 'closed':
        return <Badge variant="outline" className="gap-1 bg-red-50 text-red-700 border-red-300"><XCircle className="h-3 w-3" />Closed</Badge>;
      case 'removed':
        return <Badge variant="destructive" className="gap-1"><Ban className="h-3 w-3" />Removed</Badge>;
      case 'incomplete':
        return <Badge variant="outline" className="gap-1 bg-yellow-50 text-yellow-700 border-yellow-300"><AlertTriangle className="h-3 w-3" />Incomplete</Badge>;
      case 'suppressed':
        return <Badge variant="outline" className="gap-1 bg-purple-50 text-purple-700 border-purple-300"><Ban className="h-3 w-3" />Suppressed</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl mb-1">Marketplace Inventory Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Real-time inventory levels across all connected marketplaces
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleSyncAll}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Sync All Marketplaces
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Overall Statistics */}
          <div className="grid grid-cols-6 gap-4 mt-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Products</p>
                    <p className="text-2xl mt-1">{overallStats.totalProducts}</p>
                  </div>
                  <Package className="h-8 w-8 text-muted-foreground opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Units</p>
                    <p className="text-2xl mt-1">{overallStats.totalUnits.toLocaleString()}</p>
                  </div>
                  <Warehouse className="h-8 w-8 text-muted-foreground opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Inventory Value</p>
                    <p className="text-2xl mt-1">${(overallStats.totalValue / 1000).toFixed(0)}K</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-muted-foreground opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Healthy Stock</p>
                    <p className="text-2xl mt-1 text-green-600">{overallStats.healthyStock}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Low Stock</p>
                    <p className="text-2xl mt-1 text-amber-600">{overallStats.lowStockItems}</p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-amber-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Out of Stock</p>
                    <p className="text-2xl mt-1 text-red-600">{overallStats.outOfStockItems}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Listing Status Statistics */}
          <div className="grid grid-cols-7 gap-4 mt-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl mt-1 text-green-600">{overallStats.activeListings}</p>
                  </div>
                  <PlayCircle className="h-8 w-8 text-green-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Inactive</p>
                    <p className="text-2xl mt-1 text-gray-600">{overallStats.inactiveListings}</p>
                  </div>
                  <MinusCircle className="h-8 w-8 text-gray-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Missing Offer</p>
                    <p className="text-2xl mt-1 text-amber-600">{overallStats.missingOffers}</p>
                  </div>
                  <FileQuestion className="h-8 w-8 text-amber-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Closed</p>
                    <p className="text-2xl mt-1 text-red-600">{overallStats.closedListings}</p>
                  </div>
                  <XCircle className="h-8 w-8 text-red-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Removed</p>
                    <p className="text-2xl mt-1 text-red-700">{overallStats.removedListings}</p>
                  </div>
                  <Ban className="h-8 w-8 text-red-700 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Incomplete</p>
                    <p className="text-2xl mt-1 text-yellow-600">{overallStats.incompleteListings}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-yellow-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Suppressed</p>
                    <p className="text-2xl mt-1 text-purple-600">{overallStats.suppressedListings}</p>
                  </div>
                  <Ban className="h-8 w-8 text-purple-600 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">
              <Globe className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="by-marketplace">
              <Store className="h-4 w-4 mr-2" />
              By Marketplace
            </TabsTrigger>
            <TabsTrigger value="detailed-inventory">
              <Package className="h-4 w-4 mr-2" />
              Detailed Inventory
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Alert className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200">
              <Activity className="h-5 w-5 text-blue-600" />
              <AlertDescription>
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>Multi-Marketplace Inventory Sync Active</strong> - All {mockMarketplaceAccounts.length} marketplace accounts are connected and syncing in real-time.
                </p>
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-6">
              {mockMarketplaceAccounts.map((account) => (
                <Card key={account.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-12 w-12 rounded-lg ${account.color} flex items-center justify-center text-2xl`}>
                          {account.icon}
                        </div>
                        <div>
                          <CardTitle className="text-base">{account.marketplace}</CardTitle>
                          <CardDescription>{account.accountName}</CardDescription>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSyncMarketplace(account.id)}
                        disabled={syncingMarketplaces.has(account.id)}
                      >
                        <RefreshCw className={`h-4 w-4 ${syncingMarketplaces.has(account.id) ? 'animate-spin' : ''}`} />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Seller Name:</span>
                        <span className="font-medium">{account.sellerName}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Region:</span>
                        <Badge variant="outline">{account.region}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Currency:</span>
                        <span className="font-medium">{account.currency}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Last Sync:</span>
                        <span className="text-xs text-muted-foreground">{account.lastSync}</span>
                      </div>
                      
                      <div className="pt-3 border-t space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Total Products</span>
                          <span className="font-semibold">{account.totalProducts}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Active Listings</span>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                            {account.activeListings}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Missing Offers</span>
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                            {account.missingOffers}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Closed</span>
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">
                            {account.closedListings}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Low Stock</span>
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                            {account.lowStockCount}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Out of Stock</span>
                          <Badge variant="destructive">
                            {account.outOfStockCount}
                          </Badge>
                        </div>
                      </div>

                      <Button 
                        className="w-full mt-3" 
                        variant="outline"
                        onClick={() => setSelectedMarketplace(account.id)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Inventory
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* By Marketplace Tab */}
          <TabsContent value="by-marketplace" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Marketplace Comparison</CardTitle>
                    <CardDescription>Compare inventory levels across all marketplaces</CardDescription>
                  </div>
                  <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                    <SelectTrigger className="w-64">
                      <SelectValue placeholder="Select marketplace..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Marketplaces</SelectItem>
                      {mockMarketplaceAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.icon} {account.marketplace} - {account.accountName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Marketplace</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead>Region</TableHead>
                      <TableHead className="text-right">Total Products</TableHead>
                      <TableHead className="text-right">In Stock</TableHead>
                      <TableHead className="text-right">Low Stock</TableHead>
                      <TableHead className="text-right">Out of Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockMarketplaceAccounts
                      .filter(account => selectedMarketplace === 'all' || account.id === selectedMarketplace)
                      .map((account) => (
                        <TableRow key={account.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{account.icon}</span>
                              <span className="font-medium">{account.marketplace}</span>
                            </div>
                          </TableCell>
                          <TableCell>{account.sellerName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{account.region}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">{account.totalProducts}</TableCell>
                          <TableCell className="text-right">
                            <span className="text-green-600 font-medium">
                              {account.totalProducts - account.lowStockCount - account.outOfStockCount}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                              {account.lowStockCount}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="destructive">{account.outOfStockCount}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1 bg-green-50 text-green-700 border-green-300">
                              <CheckCircle className="h-3 w-3" />
                              Connected
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleSyncMarketplace(account.id)}
                                disabled={syncingMarketplaces.has(account.id)}
                              >
                                <RefreshCw className={`h-4 w-4 ${syncingMarketplaces.has(account.id) ? 'animate-spin' : ''}`} />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Detailed Inventory Tab */}
          <TabsContent value="detailed-inventory" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Detailed Inventory View</CardTitle>
                    <CardDescription>Product-level inventory across all marketplaces</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Stock</SelectItem>
                        <SelectItem value="in-stock">In Stock</SelectItem>
                        <SelectItem value="low-stock">Low Stock</SelectItem>
                        <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterListingStatus} onValueChange={setFilterListingStatus}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Listing Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="missing-offer">Missing Offer</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                        <SelectItem value="removed">Removed</SelectItem>
                        <SelectItem value="incomplete">Incomplete</SelectItem>
                        <SelectItem value="suppressed">Suppressed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                      <SelectTrigger className="w-64">
                        <SelectValue placeholder="Filter by marketplace..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Marketplaces</SelectItem>
                        {mockMarketplaceAccounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.icon} {account.marketplace}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by SKU, product name, or ASIN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="max-w-md"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU / Product</TableHead>
                        <TableHead>Marketplace</TableHead>
                        <TableHead>ASIN</TableHead>
                        <TableHead className="text-right">Available</TableHead>
                        <TableHead className="text-right">Inbound</TableHead>
                        <TableHead className="text-right">Reserved</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sync Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.slice(0, 50).map((item, index) => {
                        const marketplace = mockMarketplaceAccounts.find(m => m.id === item.marketplaceId);
                        return (
                          <TableRow key={`${item.marketplaceId}-${item.sku}-${index}`}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{item.productName}</div>
                                <div className="text-xs text-muted-foreground">{item.sku}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{marketplace?.icon}</span>
                                <span className="text-sm">{marketplace?.marketplace}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{item.asin}</TableCell>
                            <TableCell className="text-right font-medium">{item.availableQty}</TableCell>
                            <TableCell className="text-right text-blue-600">{item.inboundQty}</TableCell>
                            <TableCell className="text-right text-amber-600">{item.reservedQty}</TableCell>
                            <TableCell className="text-right font-semibold">{item.totalQty}</TableCell>
                            <TableCell className="text-right">{marketplace?.currency} {item.price.toFixed(2)}</TableCell>
                            <TableCell>{getStockStatusBadge(item)}</TableCell>
                            <TableCell>{getSyncStatusBadge(item.syncStatus)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                {filteredInventory.length > 50 && (
                  <div className="mt-4 text-center text-sm text-muted-foreground">
                    Showing 50 of {filteredInventory.length} items
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
