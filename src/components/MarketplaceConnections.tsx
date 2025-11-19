import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { ModuleHeader } from './ModuleHeader';
import { 
  Store, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Plus,
  Settings,
  Download,
  Upload,
  Link2,
  Unlink,
  TrendingUp,
  Clock,
  Database
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface MarketplaceConnectionsProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface MarketplaceAccount {
  id: string;
  marketplace: string;
  accountName: string;
  sellerId: string;
  region: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  lastSync?: string;
  apiStatus: 'active' | 'expired' | 'invalid';
  autoSync: boolean;
  syncInterval: number; // minutes
  totalProducts?: number;
  totalOrders?: number;
  dataSource: 'marketplace' | 'epic-global';
}

export default function MarketplaceConnections({ onBack, onNavigate }: MarketplaceConnectionsProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<MarketplaceAccount | null>(null);

  // Mock data - would come from API
  const mockAccounts: MarketplaceAccount[] = [
    {
      id: '1',
      marketplace: 'Amazon',
      accountName: 'Epic Global - US Seller Account',
      sellerId: 'A2EUQ1WTGCTBG2',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-08 09:30 AM',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 5,
      totalProducts: 1247,
      totalOrders: 3421,
      dataSource: 'epic-global'
    },
    {
      id: '2',
      marketplace: 'Amazon',
      accountName: 'Epic Global - EU Seller Account',
      sellerId: 'A1F83G8C2ARO7P',
      region: 'Europe',
      status: 'connected',
      lastSync: '2025-10-08 09:28 AM',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 5,
      totalProducts: 892,
      totalOrders: 2156,
      dataSource: 'epic-global'
    },
    {
      id: '3',
      marketplace: 'eBay',
      accountName: 'epicglobal_us',
      sellerId: 'epicglobal_us',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-08 09:25 AM',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 10,
      totalProducts: 543,
      totalOrders: 892,
      dataSource: 'epic-global'
    },
    {
      id: '4',
      marketplace: 'Walmart',
      accountName: 'Epic Global Walmart',
      sellerId: 'WMT-123456789',
      region: 'North America',
      status: 'syncing',
      lastSync: '2025-10-08 09:20 AM',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 15,
      totalProducts: 321,
      totalOrders: 567,
      dataSource: 'marketplace'
    },
    {
      id: '5',
      marketplace: 'Shopee',
      accountName: 'Epic Global SG',
      sellerId: 'SHP-SG-789012',
      region: 'Southeast Asia',
      status: 'connected',
      lastSync: '2025-10-08 08:45 AM',
      apiStatus: 'active',
      autoSync: false,
      syncInterval: 30,
      totalProducts: 678,
      totalOrders: 1234,
      dataSource: 'epic-global'
    },
    {
      id: '6',
      marketplace: 'Lazada',
      accountName: 'Epic Global MY',
      sellerId: 'LAZ-MY-456789',
      region: 'Southeast Asia',
      status: 'error',
      lastSync: '2025-10-07 02:15 PM',
      apiStatus: 'expired',
      autoSync: true,
      syncInterval: 30,
      totalProducts: 445,
      totalOrders: 789,
      dataSource: 'marketplace'
    }
  ];

  const [accounts, setAccounts] = useState<MarketplaceAccount[]>(mockAccounts);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      connected: { variant: 'default', icon: CheckCircle2, color: 'bg-green-100 text-green-800' },
      disconnected: { variant: 'outline', icon: XCircle, color: 'text-gray-600' },
      syncing: { variant: 'outline', icon: RefreshCw, color: 'text-blue-600' },
      error: { variant: 'destructive', icon: AlertCircle, color: 'text-red-600' }
    };
    const config = variants[status] || variants.disconnected;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getApiStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      invalid: 'bg-orange-100 text-orange-800'
    };
    return (
      <Badge variant="outline" className={colors[status] || ''}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getDataSourceBadge = (source: string) => {
    const config = source === 'epic-global' 
      ? { color: 'bg-blue-100 text-blue-800', label: 'Epic Global (Source of Truth)' }
      : { color: 'bg-gray-100 text-gray-800', label: 'Marketplace Data' };
    
    return (
      <Badge variant="outline" className={config.color}>
        <Database className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const handleSyncNow = (accountId: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId 
        ? { ...acc, status: 'syncing' as const }
        : acc
    ));
    
    // Simulate sync completion
    setTimeout(() => {
      setAccounts(prev => prev.map(acc => 
        acc.id === accountId 
          ? { ...acc, status: 'connected' as const, lastSync: new Date().toLocaleString() }
          : acc
      ));
    }, 3000);
  };

  const handleToggleAutoSync = (accountId: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId 
        ? { ...acc, autoSync: !acc.autoSync }
        : acc
    ));
  };

  const handleSwitchDataSource = (accountId: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId 
        ? { ...acc, dataSource: acc.dataSource === 'epic-global' ? 'marketplace' as const : 'epic-global' as const }
        : acc
    ));
  };

  const totalProducts = accounts.reduce((sum, acc) => sum + (acc.totalProducts || 0), 0);
  const totalOrders = accounts.reduce((sum, acc) => sum + (acc.totalOrders || 0), 0);
  const connectedAccounts = accounts.filter(acc => acc.status === 'connected').length;

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Marketplace Connections"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4" />
            Add Marketplace
          </Button>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Connected Accounts</CardDescription>
            <CardTitle className="text-3xl">{connectedAccounts}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Out of {accounts.length} total</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Products Synced</CardDescription>
            <CardTitle className="text-3xl">{totalProducts.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <TrendingUp className="h-4 w-4" />
              <span>Across all marketplaces</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{totalOrders.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <Store className="h-4 w-4" />
              <span>Lifetime orders</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Last Global Sync</CardDescription>
            <CardTitle className="text-3xl">5m</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>Auto-sync active</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Important Alert */}
      <Alert>
        <Database className="h-4 w-4" />
        <AlertDescription>
          <strong>Data Source Management:</strong> Accounts marked as "Epic Global (Source of Truth)" push data TO marketplaces.
          Accounts using "Marketplace Data" are in initial sync mode and pull data FROM the marketplace.
          Once setup is complete, switch accounts to use Epic Global as the source of truth.
        </AlertDescription>
      </Alert>

      {/* Tabs for Marketplace Gallery and Connected Accounts */}
      <Tabs defaultValue="connected" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="connected">Connected Accounts</TabsTrigger>
          <TabsTrigger value="gallery">Marketplace Gallery</TabsTrigger>
        </TabsList>

        {/* Connected Accounts Tab */}
        <TabsContent value="connected">
          <Card>
            <CardHeader>
              <CardTitle>Marketplace Accounts</CardTitle>
              <CardDescription>
                Manage all connected seller accounts and configure synchronization settings
              </CardDescription>
            </CardHeader>
            <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Marketplace</TableHead>
                <TableHead>Account Name</TableHead>
                <TableHead>Seller ID</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Connection Status</TableHead>
                <TableHead>API Status</TableHead>
                <TableHead>Data Source</TableHead>
                <TableHead>Last Sync</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Store className="h-4 w-4 text-gray-400" />
                      <span>{account.marketplace}</span>
                    </div>
                  </TableCell>
                  <TableCell>{account.accountName}</TableCell>
                  <TableCell><code className="text-sm">{account.sellerId}</code></TableCell>
                  <TableCell>{account.region}</TableCell>
                  <TableCell>{getStatusBadge(account.status)}</TableCell>
                  <TableCell>{getApiStatusBadge(account.apiStatus)}</TableCell>
                  <TableCell>{getDataSourceBadge(account.dataSource)}</TableCell>
                  <TableCell className="text-sm text-gray-600">{account.lastSync}</TableCell>
                  <TableCell>{account.totalProducts?.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedAccount(account)}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Marketplace Account Settings</DialogTitle>
                            <DialogDescription>
                              Configure synchronization and data flow for {account.accountName}
                            </DialogDescription>
                          </DialogHeader>
                          
                          <Tabs defaultValue="general" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="general">General</TabsTrigger>
                              <TabsTrigger value="sync">Sync Settings</TabsTrigger>
                              <TabsTrigger value="data">Data Source</TabsTrigger>
                            </TabsList>

                            <TabsContent value="general" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Marketplace</Label>
                                  <p>{account.marketplace}</p>
                                </div>
                                <div>
                                  <Label>Region</Label>
                                  <p>{account.region}</p>
                                </div>
                                <div>
                                  <Label>Account Name</Label>
                                  <p>{account.accountName}</p>
                                </div>
                                <div>
                                  <Label>Seller ID</Label>
                                  <p><code>{account.sellerId}</code></p>
                                </div>
                                <div>
                                  <Label>Connection Status</Label>
                                  <div>{getStatusBadge(account.status)}</div>
                                </div>
                                <div>
                                  <Label>API Status</Label>
                                  <div>{getApiStatusBadge(account.apiStatus)}</div>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Label>API Credentials</Label>
                                <Input type="password" placeholder="API Key" defaultValue="••••••••••••••••" />
                                <Input type="password" placeholder="API Secret" defaultValue="••••••••••••••••" />
                                <Button variant="outline" size="sm">Update Credentials</Button>
                              </div>

                              {account.apiStatus === 'expired' && (
                                <Alert variant="destructive">
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription>
                                    API credentials have expired. Please update your credentials to resume syncing.
                                  </AlertDescription>
                                </Alert>
                              )}
                            </TabsContent>

                            <TabsContent value="sync" className="space-y-4">
                              <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                  <Label>Automatic Synchronization</Label>
                                  <p className="text-sm text-gray-600">
                                    Automatically sync data every {account.syncInterval} minutes
                                  </p>
                                </div>
                                <Switch 
                                  checked={account.autoSync}
                                  onCheckedChange={() => handleToggleAutoSync(account.id)}
                                />
                              </div>

                              <div>
                                <Label>Sync Interval (minutes)</Label>
                                <Input 
                                  type="number" 
                                  defaultValue={account.syncInterval}
                                  min={5}
                                  max={60}
                                />
                                <p className="text-sm text-gray-600 mt-1">
                                  Recommended: 5-15 minutes for active marketplaces
                                </p>
                              </div>

                              <div className="space-y-2">
                                <Label>Sync Options</Label>
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Switch defaultChecked />
                                    <span className="text-sm">Sync Inventory Levels</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Switch defaultChecked />
                                    <span className="text-sm">Sync Orders</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Switch defaultChecked />
                                    <span className="text-sm">Sync Product Listings</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Switch defaultChecked />
                                    <span className="text-sm">Sync Pricing</span>
                                  </div>
                                </div>
                              </div>

                              <div className="pt-4">
                                <Button 
                                  className="w-full gap-2"
                                  onClick={() => handleSyncNow(account.id)}
                                >
                                  <RefreshCw className="h-4 w-4" />
                                  Sync Now
                                </Button>
                              </div>
                            </TabsContent>

                            <TabsContent value="data" className="space-y-4">
                              <Alert>
                                <Database className="h-4 w-4" />
                                <AlertDescription>
                                  Choose whether Epic Global pushes data to this marketplace, or pulls data from it.
                                </AlertDescription>
                              </Alert>

                              <div className="space-y-4">
                                <div 
                                  className={`p-4 border-2 rounded-lg cursor-pointer ${
                                    account.dataSource === 'epic-global' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                  }`}
                                  onClick={() => account.dataSource !== 'epic-global' && handleSwitchDataSource(account.id)}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Upload className="h-5 w-5 text-blue-600" />
                                      <Label className="text-base">Epic Global (Source of Truth)</Label>
                                    </div>
                                    {account.dataSource === 'epic-global' && (
                                      <CheckCircle2 className="h-5 w-5 text-blue-600" />
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600">
                                    Epic Global is the master source. All changes made here will sync TO the marketplace.
                                    Use this mode for normal operations.
                                  </p>
                                </div>

                                <div 
                                  className={`p-4 border-2 rounded-lg cursor-pointer ${
                                    account.dataSource === 'marketplace' ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                                  }`}
                                  onClick={() => account.dataSource !== 'marketplace' && handleSwitchDataSource(account.id)}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Download className="h-5 w-5 text-orange-600" />
                                      <Label className="text-base">Marketplace Data (Initial Sync)</Label>
                                    </div>
                                    {account.dataSource === 'marketplace' && (
                                      <CheckCircle2 className="h-5 w-5 text-orange-600" />
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600">
                                    Pull data FROM the marketplace to Epic Global. Use this when initially connecting
                                    an account to import existing listings and inventory.
                                  </p>
                                </div>
                              </div>

                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-medium mb-2">Current Status</h4>
                                <p className="text-sm text-gray-600">
                                  {account.dataSource === 'epic-global' 
                                    ? 'This account is currently using Epic Global as the source of truth. All changes will sync to the marketplace.'
                                    : 'This account is in initial sync mode. Data from the marketplace is being pulled into Epic Global.'}
                                </p>
                              </div>
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>

                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleSyncNow(account.id)}
                        disabled={account.status === 'syncing'}
                      >
                        <RefreshCw className={`h-4 w-4 ${account.status === 'syncing' ? 'animate-spin' : ''}`} />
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

        {/* Marketplace Gallery Tab */}
        <TabsContent value="gallery">
          <Card>
            <CardHeader>
              <CardTitle>Available Marketplaces</CardTitle>
              <CardDescription>
                Click on a marketplace to connect your seller account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Amazon */}
                <Card className="border-2 hover:border-orange-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                        <Store className="h-8 w-8 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Amazon</h3>
                        <p className="text-sm text-gray-600">Seller Central API</p>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        Most Popular
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Amazon
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* eBay */}
                <Card className="border-2 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <Store className="h-8 w-8 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">eBay</h3>
                        <p className="text-sm text-gray-600">Developer API</p>
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700">
                        Global Reach
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect eBay
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Walmart */}
                <Card className="border-2 hover:border-yellow-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-yellow-100 rounded-lg flex items-center justify-center group-hover:bg-yellow-200 transition-colors">
                        <Store className="h-8 w-8 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Walmart</h3>
                        <p className="text-sm text-gray-600">Marketplace API</p>
                      </div>
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                        High Volume
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Walmart
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Shopee */}
                <Card className="border-2 hover:border-red-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                        <Store className="h-8 w-8 text-red-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Shopee</h3>
                        <p className="text-sm text-gray-600">Southeast Asia</p>
                      </div>
                      <Badge variant="outline" className="bg-red-50 text-red-700">
                        SEA Leader
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Shopee
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Lazada */}
                <Card className="border-2 hover:border-purple-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                        <Store className="h-8 w-8 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Lazada</h3>
                        <p className="text-sm text-gray-600">Southeast Asia</p>
                      </div>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700">
                        Fast Growing
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Lazada
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* TikTok Shop */}
                <Card className="border-2 hover:border-pink-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-pink-100 rounded-lg flex items-center justify-center group-hover:bg-pink-200 transition-colors">
                        <Store className="h-8 w-8 text-pink-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">TikTok Shop</h3>
                        <p className="text-sm text-gray-600">Social Commerce</p>
                      </div>
                      <Badge variant="outline" className="bg-pink-50 text-pink-700">
                        Trending
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect TikTok
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Rakuten */}
                <Card className="border-2 hover:border-red-600 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                        <Store className="h-8 w-8 text-red-700" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Rakuten</h3>
                        <p className="text-sm text-gray-600">Japan Market</p>
                      </div>
                      <Badge variant="outline" className="bg-red-50 text-red-700">
                        Japan #1
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Rakuten
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* JD.com */}
                <Card className="border-2 hover:border-red-700 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                        <Store className="h-8 w-8 text-red-800" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">JD.com</h3>
                        <p className="text-sm text-gray-600">China Market</p>
                      </div>
                      <Badge variant="outline" className="bg-red-50 text-red-700">
                        Premium
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect JD.com
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Coupang */}
                <Card className="border-2 hover:border-indigo-500 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
                        <Store className="h-8 w-8 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Coupang</h3>
                        <p className="text-sm text-gray-600">Korea Market</p>
                      </div>
                      <Badge variant="outline" className="bg-indigo-50 text-indigo-700">
                        Korea #1
                      </Badge>
                      <Button 
                        className="w-full gap-2" 
                        variant="outline"
                        onClick={() => setShowAddDialog(true)}
                      >
                        <Plus className="h-4 w-4" />
                        Connect Coupang
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* More Marketplaces Coming Soon */}
                <Card className="border-2 border-dashed border-gray-300">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Plus className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-500">More Coming</h3>
                        <p className="text-sm text-gray-500">Request a marketplace</p>
                      </div>
                      <Button 
                        className="w-full gap-2" 
                        variant="ghost"
                        disabled
                      >
                        Coming Soon
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Marketplace Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Marketplace Account</DialogTitle>
            <DialogDescription>
              Connect a new marketplace seller account to Epic Global
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Marketplace</Label>
              <select className="w-full p-2 border rounded-md">
                <option>Amazon</option>
                <option>eBay</option>
                <option>Walmart</option>
                <option>Shopee</option>
                <option>Lazada</option>
                <option>TikTok Shop</option>
              </select>
            </div>
            <div>
              <Label>Region</Label>
              <select className="w-full p-2 border rounded-md">
                <option>North America</option>
                <option>Europe</option>
                <option>Southeast Asia</option>
                <option>East Asia</option>
              </select>
            </div>
            <div>
              <Label>Account Name</Label>
              <Input placeholder="e.g., Epic Global - US Seller" />
            </div>
            <div>
              <Label>Seller ID</Label>
              <Input placeholder="Enter your seller/merchant ID" />
            </div>
            <div>
              <Label>API Key</Label>
              <Input type="password" placeholder="Enter API key" />
            </div>
            <div>
              <Label>API Secret</Label>
              <Input type="password" placeholder="Enter API secret" />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1 gap-2">
                <Link2 className="h-4 w-4" />
                Connect Account
              </Button>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
