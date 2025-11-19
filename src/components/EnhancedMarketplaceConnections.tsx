import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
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
  Database,
  Edit,
  Trash2,
  Copy,
  Eye,
  Filter,
  Search,
  Building2,
  Globe,
  Info,
  Zap,
  ShoppingBag
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface MarketplaceConnectionsProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface MarketplaceAccount {
  id: string;
  marketplace: string;
  accountName: string;
  accountLabel: string; // User-friendly label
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
  brandId?: string; // Link to brand
  brandName?: string;
  connectionType: 'oauth' | 'api-key'; // OAuth or manual API keys
  credentials: {
    apiKey?: string;
    apiSecret?: string;
    accessToken?: string;
    refreshToken?: string;
    tokenExpiry?: string;
  };
  createdAt: string;
  isPrimary?: boolean; // Primary account for this brand+marketplace combo
  oauthScopes?: string[]; // Granted permissions
}

interface Brand {
  id: string;
  name: string;
  logo?: string;
}

export default function EnhancedMarketplaceConnections({ onBack, onNavigate }: MarketplaceConnectionsProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<MarketplaceAccount | null>(null);
  const [filterMarketplace, setFilterMarketplace] = useState<string>('all');
  const [filterBrand, setFilterBrand] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [addStep, setAddStep] = useState(1);
  const [connectionMethod, setConnectionMethod] = useState<'oauth' | 'api-key'>('oauth');
  const [showOAuthDialog, setShowOAuthDialog] = useState(false);
  const [oauthMarketplace, setOauthMarketplace] = useState<string>('');

  // OAuth configurations per marketplace
  const oauthConfigs: Record<string, {
    name: string;
    authUrl: string;
    scopes: string[];
    description: string;
    icon?: string;
  }> = {
    'Amazon': {
      name: 'Login with Amazon (LWA)',
      authUrl: 'https://sellercentral.amazon.com/apps/authorize/consent',
      scopes: ['read_inventory', 'write_inventory', 'read_orders', 'write_orders', 'read_listings', 'write_listings'],
      description: 'Securely connect your Amazon Seller Central account with one click'
    },
    'eBay': {
      name: 'eBay OAuth 2.0',
      authUrl: 'https://auth.ebay.com/oauth2/authorize',
      scopes: ['sell.inventory', 'sell.account', 'sell.fulfillment', 'sell.marketing'],
      description: 'Grant Epic Global permission to manage your eBay seller account'
    },
    'Walmart': {
      name: 'Walmart OAuth',
      authUrl: 'https://marketplace.walmartapis.com/v3/oauth/authorize',
      scopes: ['items.read', 'items.write', 'orders.read', 'inventory.read', 'inventory.write'],
      description: 'Connect your Walmart Marketplace seller account'
    },
    'Shopify': {
      name: 'Shopify OAuth',
      authUrl: 'https://[store].myshopify.com/admin/oauth/authorize',
      scopes: ['read_products', 'write_products', 'read_orders', 'write_orders', 'read_inventory', 'write_inventory'],
      description: 'Install Epic Global app on your Shopify store'
    },
    'Etsy': {
      name: 'Etsy OAuth 2.0',
      authUrl: 'https://www.etsy.com/oauth/connect',
      scopes: ['listings_r', 'listings_w', 'transactions_r', 'shops_r'],
      description: 'Connect your Etsy shop with OAuth'
    },
    'TikTok': {
      name: 'TikTok Shop OAuth',
      authUrl: 'https://auth.tiktok-shops.com/oauth/authorize',
      scopes: ['product.read', 'product.write', 'order.read', 'fulfillment.write'],
      description: 'Authorize Epic Global for TikTok Shop'
    },
    'Shopee': {
      name: 'Shopee OAuth',
      authUrl: 'https://partner.shopeemobile.com/api/v2/shop/auth_partner',
      scopes: ['item', 'order', 'logistics', 'finance'],
      description: 'Connect your Shopee seller account'
    },
    'Lazada': {
      name: 'Lazada OAuth',
      authUrl: 'https://auth.lazada.com/oauth/authorize',
      scopes: ['Product', 'Order', 'Finance', 'Logistics'],
      description: 'Authorize Epic Global for Lazada'
    }
  };

  // Mock brands
  const [brands] = useState<Brand[]>([
    { id: 'brand-1', name: 'TechGadgets Inc.' },
    { id: 'brand-2', name: 'FashionForward Co.' },
    { id: 'brand-3', name: 'HomeEssentials LLC' },
    { id: 'brand-4', name: 'BeautyBliss' }
  ]);

  // Mock marketplace accounts with multiple accounts per marketplace
  const [accounts, setAccounts] = useState<MarketplaceAccount[]>([
    {
      id: '1',
      marketplace: 'Amazon',
      accountName: 'A2EUQ1WTGCTBG2',
      accountLabel: 'Amazon US - TechGadgets Main',
      sellerId: 'A2EUQ1WTGCTBG2',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:30:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 5,
      totalProducts: 847,
      totalOrders: 2341,
      dataSource: 'epic-global',
      brandId: 'brand-1',
      brandName: 'TechGadgets Inc.',
      connectionType: 'oauth',
      credentials: {
        accessToken: '••••••••••••',
        refreshToken: 'Atzr|••••••••••••',
        tokenExpiry: '2025-10-10 14:30:00'
      },
      createdAt: '2025-01-15',
      isPrimary: true,
      oauthScopes: ['read_inventory', 'write_inventory', 'read_orders', 'write_orders', 'read_listings', 'write_listings']
    },
    {
      id: '2',
      marketplace: 'Amazon',
      accountLabel: 'Amazon US - TechGadgets Liquidation',
      accountName: 'A1RKKUPIHCS9HS',
      sellerId: 'A1RKKUPIHCS9HS',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:25:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 15,
      totalProducts: 156,
      totalOrders: 423,
      dataSource: 'epic-global',
      brandId: 'brand-1',
      brandName: 'TechGadgets Inc.',
      connectionType: 'api-key',
      credentials: {
        apiKey: 'amzn1.sp.••••••••.prod',
        apiSecret: '••••••••••••',
        refreshToken: '••••••••••••'
      },
      createdAt: '2025-03-20',
      isPrimary: false
    },
    {
      id: '3',
      marketplace: 'Amazon',
      accountLabel: 'Amazon EU - TechGadgets Europe',
      accountName: 'A1F83G8C2ARO7P',
      sellerId: 'A1F83G8C2ARO7P',
      region: 'Europe',
      status: 'connected',
      lastSync: '2025-10-09 14:28:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 5,
      totalProducts: 623,
      totalOrders: 1456,
      dataSource: 'epic-global',
      brandId: 'brand-1',
      brandName: 'TechGadgets Inc.',
      connectionType: 'oauth',
      credentials: {
        accessToken: '••••••••••••',
        refreshToken: 'Atzr|••••••••••••',
        tokenExpiry: '2025-10-10 14:28:00'
      },
      createdAt: '2025-02-01',
      isPrimary: true,
      oauthScopes: ['read_inventory', 'write_inventory', 'read_orders', 'write_orders']
    },
    {
      id: '4',
      marketplace: 'Amazon',
      accountLabel: 'Amazon US - FashionForward',
      accountName: 'A3P5ROKL5A1OLE',
      sellerId: 'A3P5ROKL5A1OLE',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:20:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 10,
      totalProducts: 1234,
      totalOrders: 3567,
      dataSource: 'epic-global',
      brandId: 'brand-2',
      brandName: 'FashionForward Co.',
      connectionType: 'oauth',
      credentials: {
        accessToken: '••••••••••••',
        refreshToken: 'Atzr|••••••••••••',
        tokenExpiry: '2025-10-10 14:20:00'
      },
      createdAt: '2025-01-10',
      isPrimary: true,
      oauthScopes: ['read_inventory', 'write_inventory', 'read_orders', 'write_orders', 'read_listings', 'write_listings']
    },
    {
      id: '5',
      marketplace: 'eBay',
      accountLabel: 'eBay US - TechGadgets',
      accountName: 'techgadgets_us',
      sellerId: 'techgadgets_us',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:15:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 10,
      totalProducts: 543,
      totalOrders: 892,
      dataSource: 'epic-global',
      brandId: 'brand-1',
      brandName: 'TechGadgets Inc.',
      connectionType: 'oauth',
      credentials: {
        accessToken: 'v^1.1|••••••••',
        refreshToken: 'v^1.1|••••••••',
        tokenExpiry: '2025-10-10 14:15:00'
      },
      createdAt: '2025-02-15',
      isPrimary: true,
      oauthScopes: ['sell.inventory', 'sell.account', 'sell.fulfillment']
    },
    {
      id: '6',
      marketplace: 'eBay',
      accountLabel: 'eBay US - FashionForward',
      accountName: 'fashionforward_us',
      sellerId: 'fashionforward_us',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:10:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 15,
      totalProducts: 892,
      totalOrders: 1234,
      dataSource: 'epic-global',
      brandId: 'brand-2',
      brandName: 'FashionForward Co.',
      connectionType: 'api-key',
      credentials: {
        apiKey: 'v^1.1.••••••••',
        apiSecret: '••••••••••••'
      },
      createdAt: '2025-01-25',
      isPrimary: true
    },
    {
      id: '7',
      marketplace: 'Walmart',
      accountLabel: 'Walmart US - TechGadgets',
      accountName: 'WMT-123456789',
      sellerId: 'WMT-123456789',
      region: 'North America',
      status: 'syncing',
      lastSync: '2025-10-09 13:45:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 15,
      totalProducts: 321,
      totalOrders: 567,
      dataSource: 'marketplace',
      brandId: 'brand-1',
      brandName: 'TechGadgets Inc.',
      connectionType: 'oauth',
      credentials: {
        accessToken: '••••••••••••',
        refreshToken: '••••••••••••',
        tokenExpiry: '2025-10-10 13:45:00'
      },
      createdAt: '2025-03-01',
      isPrimary: true,
      oauthScopes: ['items.read', 'items.write', 'orders.read', 'inventory.read', 'inventory.write']
    },
    {
      id: '8',
      marketplace: 'Walmart',
      accountLabel: 'Walmart US - HomeEssentials',
      accountName: 'WMT-987654321',
      sellerId: 'WMT-987654321',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:05:00',
      apiStatus: 'active',
      autoSync: true,
      syncInterval: 20,
      totalProducts: 445,
      totalOrders: 789,
      dataSource: 'epic-global',
      brandId: 'brand-3',
      brandName: 'HomeEssentials LLC',
      connectionType: 'api-key',
      credentials: {
        apiKey: 'wmt_prod_••••••••',
        apiSecret: '••••••••••••'
      },
      createdAt: '2025-02-10',
      isPrimary: true
    },
    {
      id: '9',
      marketplace: 'TikTok',
      accountLabel: 'TikTok Shop - FashionForward',
      accountName: 'fashionforward_tiktok',
      sellerId: 'TT-FF-123456',
      region: 'North America',
      status: 'connected',
      lastSync: '2025-10-09 14:00:00',
      apiStatus: 'active',
      autoSync: false,
      syncInterval: 30,
      totalProducts: 234,
      totalOrders: 456,
      dataSource: 'marketplace',
      brandId: 'brand-2',
      brandName: 'FashionForward Co.',
      connectionType: 'oauth',
      credentials: {
        accessToken: '••••••••••••',
        refreshToken: '••••••••••••',
        tokenExpiry: '2025-10-10 14:00:00'
      },
      createdAt: '2025-04-01',
      isPrimary: true,
      oauthScopes: ['product.read', 'product.write', 'order.read', 'fulfillment.write']
    },
    {
      id: '10',
      marketplace: 'Shopee',
      accountLabel: 'Shopee SG - BeautyBliss',
      accountName: 'beautybliss_sg',
      sellerId: 'SHP-SG-789012',
      region: 'Southeast Asia',
      status: 'error',
      lastSync: '2025-10-08 10:30:00',
      apiStatus: 'expired',
      autoSync: true,
      syncInterval: 30,
      totalProducts: 567,
      totalOrders: 890,
      dataSource: 'marketplace',
      brandId: 'brand-4',
      brandName: 'BeautyBliss',
      connectionType: 'api-key',
      credentials: {
        apiKey: 'shopee_••••••••',
        apiSecret: '••••••••••••'
      },
      createdAt: '2025-03-15',
      isPrimary: true
    }
  ]);

  const [newAccount, setNewAccount] = useState<Partial<MarketplaceAccount>>({
    marketplace: '',
    accountLabel: '',
    sellerId: '',
    region: '',
    brandId: '',
    autoSync: true,
    syncInterval: 5,
    dataSource: 'epic-global',
    connectionType: 'oauth',
    credentials: {},
    oauthScopes: []
  });

  // OAuth connection handler
  const handleOAuthConnect = (marketplace: string, brandId: string) => {
    const config = oauthConfigs[marketplace];
    if (!config) {
      toast.error('OAuth not supported for this marketplace');
      return;
    }

    // In a real implementation, this would redirect to the marketplace OAuth page
    // For demo purposes, we'll simulate the OAuth flow
    toast.loading('Redirecting to ' + marketplace + ' authorization...', { id: 'oauth' });
    
    // Simulate OAuth redirect and callback
    setTimeout(() => {
      toast.success('Authorization granted! Creating account...', { id: 'oauth' });
      
      // Auto-populate account details from OAuth
      const brand = brands.find(b => b.id === brandId);
      const sellerId = marketplace === 'Amazon' ? `A${Math.random().toString(36).substring(7).toUpperCase()}` :
                       marketplace === 'eBay' ? `${brand?.name.toLowerCase().replace(/\s/g, '')}_oauth` :
                       marketplace === 'Walmart' ? `WMT-${Math.floor(Math.random() * 1000000000)}` :
                       `${marketplace.toLowerCase()}_${Date.now()}`;
      
      const account: MarketplaceAccount = {
        id: Date.now().toString(),
        marketplace: marketplace,
        accountName: sellerId,
        accountLabel: `${marketplace} - ${brand?.name} (OAuth)`,
        sellerId: sellerId,
        region: newAccount.region || 'North America',
        status: 'connected',
        apiStatus: 'active',
        autoSync: true,
        syncInterval: 5,
        dataSource: 'epic-global',
        brandId: brandId,
        brandName: brand?.name,
        connectionType: 'oauth',
        credentials: {
          accessToken: '••••••••••••',
          refreshToken: '••••••••••••',
          tokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        createdAt: new Date().toISOString().split('T')[0],
        isPrimary: accounts.filter(a => a.marketplace === marketplace && a.brandId === brandId).length === 0,
        oauthScopes: config.scopes
      };

      setAccounts([...accounts, account]);
      setShowOAuthDialog(false);
      toast.success(`${marketplace} account connected via OAuth!`);
    }, 2000);
  };

  // Filter accounts
  const filteredAccounts = accounts.filter(account => {
    const matchesMarketplace = filterMarketplace === 'all' || account.marketplace === filterMarketplace;
    const matchesBrand = filterBrand === 'all' || account.brandId === filterBrand;
    const matchesStatus = filterStatus === 'all' || account.status === filterStatus;
    const matchesSearch = !searchQuery || 
      account.accountLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.sellerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.brandName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesMarketplace && matchesBrand && matchesStatus && matchesSearch;
  });

  // Group accounts by marketplace
  const groupedAccounts = filteredAccounts.reduce((acc, account) => {
    if (!acc[account.marketplace]) {
      acc[account.marketplace] = [];
    }
    acc[account.marketplace].push(account);
    return acc;
  }, {} as Record<string, MarketplaceAccount[]>);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      connected: { variant: 'default', icon: CheckCircle2, color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
      disconnected: { variant: 'outline', icon: XCircle, color: 'text-gray-600' },
      syncing: { variant: 'outline', icon: RefreshCw, color: 'text-blue-600' },
      error: { variant: 'destructive', icon: AlertCircle, color: 'text-red-600' }
    };
    const config = variants[status] || variants.disconnected;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.color}>
        <Icon className={`h-3 w-3 mr-1 ${status === 'syncing' ? 'animate-spin' : ''}`} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getApiStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      expired: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      invalid: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
    };
    return (
      <Badge variant="outline" className={colors[status] || ''}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getDataSourceBadge = (source: string) => {
    const config = source === 'epic-global' 
      ? { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300', label: 'Epic Global (Source of Truth)', icon: Zap }
      : { color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300', label: 'Marketplace Data', icon: Database };
    
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getConnectionTypeBadge = (type: 'oauth' | 'api-key') => {
    const config = type === 'oauth'
      ? { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', label: 'OAuth Connected', icon: CheckCircle2 }
      : { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', label: 'API Key', icon: Settings };
    
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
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
    
    toast.loading('Syncing account...', { id: accountId });
    
    setTimeout(() => {
      setAccounts(prev => prev.map(acc => 
        acc.id === accountId 
          ? { ...acc, status: 'connected' as const, lastSync: new Date().toLocaleString() }
          : acc
      ));
      toast.success('Account synced successfully!', { id: accountId });
    }, 3000);
  };

  const handleToggleAutoSync = (accountId: string) => {
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId 
        ? { ...acc, autoSync: !acc.autoSync }
        : acc
    ));
    toast.success('Auto-sync settings updated');
  };

  const handleSwitchDataSource = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    const newSource = account?.dataSource === 'epic-global' ? 'marketplace' : 'epic-global';
    
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId 
        ? { ...acc, dataSource: newSource as const }
        : acc
    ));
    
    toast.success(`Data source switched to ${newSource === 'epic-global' ? 'Epic Global' : 'Marketplace'}`);
  };

  const handleAddAccount = () => {
    if (!newAccount.marketplace || !newAccount.accountLabel || !newAccount.sellerId || !newAccount.brandId) {
      toast.error('Please fill in all required fields');
      return;
    }

    const brand = brands.find(b => b.id === newAccount.brandId);
    
    // Determine connection status based on whether credentials were provided
    const hasCredentials = newAccount.credentials?.apiKey || newAccount.credentials?.apiSecret;
    
    const account: MarketplaceAccount = {
      id: Date.now().toString(),
      marketplace: newAccount.marketplace!,
      accountName: newAccount.sellerId!,
      accountLabel: newAccount.accountLabel!,
      sellerId: newAccount.sellerId!,
      region: newAccount.region || 'North America',
      status: hasCredentials ? 'connected' : 'disconnected',
      apiStatus: hasCredentials ? 'active' : 'invalid',
      autoSync: newAccount.autoSync ?? true,
      syncInterval: newAccount.syncInterval ?? 5,
      dataSource: newAccount.dataSource as any ?? 'epic-global',
      brandId: newAccount.brandId!,
      brandName: brand?.name,
      connectionType: 'api-key', // Manual credentials = api-key type
      credentials: newAccount.credentials || {},
      createdAt: new Date().toISOString().split('T')[0],
      isPrimary: accounts.filter(a => a.marketplace === newAccount.marketplace && a.brandId === newAccount.brandId).length === 0
    };

    setAccounts([...accounts, account]);
    setShowAddDialog(false);
    setNewAccount({
      marketplace: '',
      accountLabel: '',
      sellerId: '',
      region: '',
      brandId: '',
      autoSync: true,
      syncInterval: 5,
      dataSource: 'epic-global',
      credentials: {}
    });
    setAddStep(1);
    toast.success(`Account "${account.accountLabel}" added successfully!`);
  };

  const handleEditAccount = () => {
    if (!selectedAccount) return;
    
    setAccounts(prev => prev.map(acc => 
      acc.id === selectedAccount.id ? selectedAccount : acc
    ));
    setShowEditDialog(false);
    setSelectedAccount(null);
    toast.success('Account updated successfully!');
  };

  const handleDeleteAccount = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    if (confirm(`Are you sure you want to delete "${account?.accountLabel}"?`)) {
      setAccounts(accounts.filter(a => a.id !== accountId));
      toast.success('Account deleted');
    }
  };

  const totalProducts = filteredAccounts.reduce((sum, acc) => sum + (acc.totalProducts || 0), 0);
  const totalOrders = filteredAccounts.reduce((sum, acc) => sum + (acc.totalOrders || 0), 0);
  const connectedAccounts = filteredAccounts.filter(acc => acc.status === 'connected').length;
  const uniqueMarketplaces = new Set(accounts.map(a => a.marketplace)).size;

  const marketplaceOptions = [
    'Amazon', 'eBay', 'Walmart', 'Etsy', 'TikTok', 'Shopify', 
    'Shopee', 'Lazada', 'Rakuten', 'Mercado Libre', 'Allegro', 'Cdiscount'
  ];

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Marketplace Connections"
        subtitle="Manage multiple seller accounts across all marketplaces"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onNavigate('brand-management')}>
              <Building2 className="h-4 w-4 mr-2" />
              Manage Brands
            </Button>
            <Button size="sm" onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Account
            </Button>
          </div>
        }
      />

      <div className="p-6 space-y-6 max-w-[1800px] mx-auto h-full overflow-y-auto">

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Accounts</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5 text-blue-600" />
                {accounts.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Across {uniqueMarketplaces} marketplaces</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Connected</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                {connectedAccounts}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{((connectedAccounts / accounts.length) * 100).toFixed(0)}% active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Products</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-purple-600" />
                {totalProducts.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Synced products</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Orders</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-orange-600" />
                {totalOrders.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">This period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Brands</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600" />
                {brands.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Managed brands</p>
            </CardContent>
          </Card>
        </div>

        {/* Info Alert */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Multi-Account Management with OAuth</AlertTitle>
          <AlertDescription>
            Connect unlimited seller accounts per marketplace using secure OAuth or API keys. <strong>OAuth is recommended</strong> - grant permissions in one click without entering API credentials. Each brand can have dedicated accounts on Amazon, eBay, Walmart, and more. Set one account as "Primary" per brand/marketplace combination for default operations.
          </AlertDescription>
        </Alert>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label>Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Account name, seller ID..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div>
                <Label>Marketplace</Label>
                <Select value={filterMarketplace} onValueChange={setFilterMarketplace}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Marketplaces</SelectItem>
                    {Array.from(new Set(accounts.map(a => a.marketplace))).map(mp => (
                      <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Brand</Label>
                <Select value={filterBrand} onValueChange={setFilterBrand}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Brands</SelectItem>
                    {brands.map(brand => (
                      <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="connected">Connected</SelectItem>
                    <SelectItem value="disconnected">Disconnected</SelectItem>
                    <SelectItem value="syncing">Syncing</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Accounts by Marketplace */}
        <div className="space-y-6">
          {Object.entries(groupedAccounts).map(([marketplace, marketplaceAccounts]) => (
            <Card key={marketplace}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Store className="h-5 w-5" />
                      {marketplace}
                    </CardTitle>
                    <CardDescription>
                      {marketplaceAccounts.length} account{marketplaceAccounts.length !== 1 ? 's' : ''} • 
                      {marketplaceAccounts.filter(a => a.status === 'connected').length} connected
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {oauthConfigs[marketplace] && (
                      <Button 
                        size="sm"
                        onClick={() => {
                          setOauthMarketplace(marketplace);
                          setShowOAuthDialog(true);
                        }}
                      >
                        <Link2 className="h-4 w-4 mr-2" />
                        Connect via OAuth
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        setNewAccount({ ...newAccount, marketplace });
                        setShowAddDialog(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Manually
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {marketplaceAccounts.map(account => (
                    <div key={account.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{account.accountLabel}</h4>
                            {account.isPrimary && (
                              <Badge variant="secondary" className="text-xs">
                                <Zap className="h-3 w-3 mr-1" />
                                Primary
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>Seller ID: {account.sellerId}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {account.brandName}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Globe className="h-3 w-3" />
                              {account.region}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {getStatusBadge(account.status)}
                          {getApiStatusBadge(account.apiStatus)}
                          {getConnectionTypeBadge(account.connectionType)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Products</p>
                          <p className="font-medium">{account.totalProducts?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Orders</p>
                          <p className="font-medium">{account.totalOrders?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Last Sync</p>
                          <p className="text-sm">{account.lastSync ? new Date(account.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Data Source</p>
                          {getDataSourceBadge(account.dataSource)}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={account.autoSync}
                              onCheckedChange={() => handleToggleAutoSync(account.id)}
                            />
                            <span className="text-sm">Auto-sync every {account.syncInterval}min</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleSyncNow(account.id)}
                            disabled={account.status === 'syncing'}
                          >
                            <RefreshCw className={`h-4 w-4 mr-2 ${account.status === 'syncing' ? 'animate-spin' : ''}`} />
                            Sync Now
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleSwitchDataSource(account.id)}
                          >
                            <Database className="h-4 w-4 mr-2" />
                            Switch Source
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedAccount(account);
                              setShowEditDialog(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleDeleteAccount(account.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredAccounts.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No accounts found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your filters or add a new marketplace account</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Account
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Add Account Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Marketplace Account</DialogTitle>
              <DialogDescription>
                Connect a new seller account. You can add multiple accounts per marketplace for different brands or regions.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {addStep === 1 && (
                <>
                  {/* Connection Method Selection */}
                  {oauthConfigs[newAccount.marketplace || ''] && (
                    <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          OAuth Available for {newAccount.marketplace}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          For faster and more secure setup, use OAuth instead of manual API keys.
                        </p>
                        <Button 
                          variant="outline" 
                          className="w-full border-green-600 text-green-600 hover:bg-green-50"
                          onClick={() => {
                            setOauthMarketplace(newAccount.marketplace || '');
                            setShowAddDialog(false);
                            setShowOAuthDialog(true);
                          }}
                        >
                          <Link2 className="h-4 w-4 mr-2" />
                          Switch to OAuth Connection
                        </Button>
                        <Separator />
                        <p className="text-xs text-muted-foreground">Or continue with manual API key setup below</p>
                      </CardContent>
                    </Card>
                  )}

                  <div>
                    <Label>Marketplace *</Label>
                    <Select 
                      value={newAccount.marketplace} 
                      onValueChange={(value) => setNewAccount({ ...newAccount, marketplace: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select marketplace" />
                      </SelectTrigger>
                      <SelectContent>
                        {marketplaceOptions.map(mp => (
                          <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Brand *</Label>
                    <Select 
                      value={newAccount.brandId} 
                      onValueChange={(value) => setNewAccount({ ...newAccount, brandId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map(brand => (
                          <SelectItem key={brand.id} value={brand.id}>
                            <div className="flex items-center gap-2">
                              <Building2 className="h-4 w-4" />
                              {brand.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      Select the brand this account belongs to. <button onClick={() => onNavigate('brand-management')} className="underline">Manage brands</button>
                    </p>
                  </div>

                  <div>
                    <Label>Account Label *</Label>
                    <Input 
                      placeholder="e.g., Amazon US - TechGadgets Main"
                      value={newAccount.accountLabel}
                      onChange={(e) => setNewAccount({ ...newAccount, accountLabel: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Friendly name to identify this account in Epic Global
                    </p>
                  </div>

                  <div>
                    <Label>Seller ID / Account ID *</Label>
                    <Input 
                      placeholder="e.g., A2EUQ1WTGCTBG2"
                      value={newAccount.sellerId}
                      onChange={(e) => setNewAccount({ ...newAccount, sellerId: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label>Region</Label>
                    <Select 
                      value={newAccount.region} 
                      onValueChange={(value) => setNewAccount({ ...newAccount, region: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="North America">North America</SelectItem>
                        <SelectItem value="Europe">Europe</SelectItem>
                        <SelectItem value="Asia Pacific">Asia Pacific</SelectItem>
                        <SelectItem value="Latin America">Latin America</SelectItem>
                        <SelectItem value="Middle East">Middle East</SelectItem>
                        <SelectItem value="Africa">Africa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {addStep === 2 && (
                <>
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      API credentials are encrypted and stored securely. Never share your credentials.
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label>API Key / Client ID</Label>
                    <Input 
                      type="password"
                      placeholder="Enter API key"
                      value={newAccount.credentials?.apiKey || ''}
                      onChange={(e) => setNewAccount({ 
                        ...newAccount, 
                        credentials: { ...newAccount.credentials, apiKey: e.target.value }
                      })}
                    />
                  </div>

                  <div>
                    <Label>API Secret / Client Secret</Label>
                    <Input 
                      type="password"
                      placeholder="Enter API secret"
                      value={newAccount.credentials?.apiSecret || ''}
                      onChange={(e) => setNewAccount({ 
                        ...newAccount, 
                        credentials: { ...newAccount.credentials, apiSecret: e.target.value }
                      })}
                    />
                  </div>

                  <div>
                    <Label>Refresh Token (if applicable)</Label>
                    <Textarea 
                      placeholder="Enter refresh token"
                      value={newAccount.credentials?.refreshToken || ''}
                      onChange={(e) => setNewAccount({ 
                        ...newAccount, 
                        credentials: { ...newAccount.credentials, refreshToken: e.target.value }
                      })}
                    />
                  </div>

                  <div>
                    <Label>Auto-Sync</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <Switch 
                        checked={newAccount.autoSync}
                        onCheckedChange={(checked) => setNewAccount({ ...newAccount, autoSync: checked })}
                      />
                      <span className="text-sm">Enable automatic synchronization</span>
                    </div>
                  </div>

                  {newAccount.autoSync && (
                    <div>
                      <Label>Sync Interval (minutes)</Label>
                      <Select 
                        value={newAccount.syncInterval?.toString()} 
                        onValueChange={(value) => setNewAccount({ ...newAccount, syncInterval: parseInt(value) })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">Every 5 minutes</SelectItem>
                          <SelectItem value="10">Every 10 minutes</SelectItem>
                          <SelectItem value="15">Every 15 minutes</SelectItem>
                          <SelectItem value="30">Every 30 minutes</SelectItem>
                          <SelectItem value="60">Every hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </>
              )}
            </div>

            <DialogFooter>
              {addStep === 2 && (
                <Button variant="outline" onClick={() => setAddStep(1)}>
                  Back
                </Button>
              )}
              {addStep === 1 ? (
                <Button onClick={() => {
                  // Validate required fields before proceeding to step 2
                  if (!newAccount.marketplace) {
                    toast.error('Please select a marketplace');
                    return;
                  }
                  if (!newAccount.brandId) {
                    toast.error('Please select a brand');
                    return;
                  }
                  if (!newAccount.accountLabel) {
                    toast.error('Please enter an account label');
                    return;
                  }
                  if (!newAccount.sellerId) {
                    toast.error('Please enter a Seller ID');
                    return;
                  }
                  setAddStep(2);
                }}>
                  Next
                </Button>
              ) : (
                <Button onClick={handleAddAccount}>
                  <Link2 className="h-4 w-4 mr-2" />
                  Connect Account
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Account Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Account</DialogTitle>
              <DialogDescription>
                Update account settings and credentials
              </DialogDescription>
            </DialogHeader>

            {selectedAccount && (
              <div className="space-y-4">
                <div>
                  <Label>Account Label</Label>
                  <Input 
                    value={selectedAccount.accountLabel}
                    onChange={(e) => setSelectedAccount({ ...selectedAccount, accountLabel: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Sync Interval (minutes)</Label>
                  <Select 
                    value={selectedAccount.syncInterval.toString()} 
                    onValueChange={(value) => setSelectedAccount({ ...selectedAccount, syncInterval: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">Every 5 minutes</SelectItem>
                      <SelectItem value="10">Every 10 minutes</SelectItem>
                      <SelectItem value="15">Every 15 minutes</SelectItem>
                      <SelectItem value="30">Every 30 minutes</SelectItem>
                      <SelectItem value="60">Every hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label>Primary Account</Label>
                    <Switch 
                      checked={selectedAccount.isPrimary}
                      onCheckedChange={(checked) => setSelectedAccount({ ...selectedAccount, isPrimary: checked })}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Set as default account for this brand/marketplace combination
                  </p>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditAccount}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* OAuth Quick Connect Dialog */}
        <Dialog open={showOAuthDialog} onOpenChange={setShowOAuthDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Link2 className="h-5 w-5" />
                Connect via OAuth - {oauthMarketplace}
              </DialogTitle>
              <DialogDescription>
                Grant Epic Global permission to manage your {oauthMarketplace} seller account securely
              </DialogDescription>
            </DialogHeader>

            {oauthConfigs[oauthMarketplace] && (
              <div className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertTitle className="text-blue-900">No App Store Registration Required</AlertTitle>
                  <AlertDescription className="text-blue-800">
                    You don't need to submit anything to Amazon's App Store. This OAuth works directly with your seller account. If OAuth isn't configured yet, click "Add Manually" to paste your API keys instead.
                  </AlertDescription>
                </Alert>

                <Alert>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertTitle>Recommended Method</AlertTitle>
                  <AlertDescription>
                    OAuth is the most secure way to connect. You'll grant specific permissions and can revoke access anytime from your {oauthMarketplace} account.
                  </AlertDescription>
                </Alert>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">How It Works</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                        1
                      </div>
                      <div>
                        <p className="font-medium">Click "Authorize" below</p>
                        <p className="text-sm text-muted-foreground">You'll be redirected to {oauthMarketplace}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                        2
                      </div>
                      <div>
                        <p className="font-medium">Log in to your {oauthMarketplace} account</p>
                        <p className="text-sm text-muted-foreground">Use your existing credentials</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                        3
                      </div>
                      <div>
                        <p className="font-medium">Grant permissions</p>
                        <p className="text-sm text-muted-foreground">Review and approve the requested permissions</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">
                        4
                      </div>
                      <div>
                        <p className="font-medium">Automatic setup</p>
                        <p className="text-sm text-muted-foreground">Epic Global will configure your account instantly</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Permissions Requested</CardTitle>
                    <CardDescription>Epic Global will request the following permissions:</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {oauthConfigs[oauthMarketplace].scopes.map((scope, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-muted rounded">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{scope.replace(/_/g, ' ').replace(/\./g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div>
                  <Label>Select Brand for this Account *</Label>
                  <Select 
                    value={newAccount.brandId} 
                    onValueChange={(value) => setNewAccount({ ...newAccount, brandId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map(brand => (
                        <SelectItem key={brand.id} value={brand.id}>
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4" />
                            {brand.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Region</Label>
                  <Select 
                    value={newAccount.region} 
                    onValueChange={(value) => setNewAccount({ ...newAccount, region: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="North America">North America</SelectItem>
                      <SelectItem value="Europe">Europe</SelectItem>
                      <SelectItem value="Asia Pacific">Asia Pacific</SelectItem>
                      <SelectItem value="Latin America">Latin America</SelectItem>
                      <SelectItem value="Middle East">Middle East</SelectItem>
                      <SelectItem value="Africa">Africa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <p className="font-medium mb-1">Privacy & Security</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Epic Global never sees your {oauthMarketplace} password</li>
                      <li>Permissions can be revoked anytime from your {oauthMarketplace} account</li>
                      <li>All data transmission is encrypted</li>
                      <li>Tokens are refreshed automatically before expiry</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowOAuthDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (!newAccount.brandId) {
                    toast.error('Please select a brand');
                    return;
                  }
                  handleOAuthConnect(oauthMarketplace, newAccount.brandId);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <Link2 className="h-4 w-4 mr-2" />
                Authorize {oauthMarketplace}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
