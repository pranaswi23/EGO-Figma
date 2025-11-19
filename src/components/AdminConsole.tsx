import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ArrowLeft, Users, Plus, Edit, Trash2, Shield, Settings, UserCheck, UserX, Link, Unlink, CheckCircle, XCircle, AlertCircle, RefreshCw, Store, ExternalLink, Building2, Key, Database } from "lucide-react";
import { toast } from "sonner@2.0.3";
import OrganizationManagement from "./OrganizationManagement";
import { SellerAccount } from "./SellerAccountSelector";
import MarketplaceAvailabilityConfig from "./MarketplaceAvailabilityConfig";
import { APIKeyManagement } from "./APIKeyManagement";
import { migrateDraftProductsToLive, checkDraftProducts } from "../utils/migrateDraftProductsToLive";

interface AdminConsoleProps {
  onBack: () => void;
  sellerAccounts?: SellerAccount[];
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'Manager' | 'User' | 'Viewer';
  status: 'Active' | 'Inactive' | 'Pending';
  permissions: string[];
  lastLogin: string;
  department: string;
}

const mockUsers: User[] = [
  {
    id: '1',
    email: 'john.doe@epicglobal.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'Admin',
    status: 'Active',
    permissions: ['inventory.read', 'inventory.write', 'po.read', 'po.write', 'admin.read', 'admin.write'],
    lastLogin: '2024-01-16 09:30',
    department: 'Operations'
  },
  {
    id: '2',
    email: 'sarah.wilson@epicglobal.com',
    firstName: 'Sarah',
    lastName: 'Wilson',
    role: 'Manager',
    status: 'Active',
    permissions: ['inventory.read', 'inventory.write', 'po.read', 'po.write'],
    lastLogin: '2024-01-15 16:45',
    department: 'Purchasing'
  },
  {
    id: '3',
    email: 'mike.chen@epicglobal.com',
    firstName: 'Mike',
    lastName: 'Chen',
    role: 'User',
    status: 'Active',
    permissions: ['inventory.read', 'po.read'],
    lastLogin: '2024-01-16 08:15',
    department: 'Warehouse'
  },
  {
    id: '4',
    email: 'emma.brown@epicglobal.com',
    firstName: 'Emma',
    lastName: 'Brown',
    role: 'Viewer',
    status: 'Pending',
    permissions: ['inventory.read'],
    lastLogin: 'Never',
    department: 'Finance'
  }
];

const PERMISSION_GROUPS = {
  'Inventory Management': ['inventory.read', 'inventory.write', 'inventory.delete'],
  'Purchase Orders': ['po.read', 'po.write', 'po.approve', 'po.delete'],
  'Brand Management': ['brand.read', 'brand.write', 'brand.delete'],
  'Warehouse Management': ['wms.read', 'wms.write', 'wms.manage'],
  'Analytics & Reports': ['analytics.read', 'reports.generate', 'reports.export'],
  'Administration': ['admin.read', 'admin.write', 'user.manage', 'settings.manage']
};

interface MarketplaceAccount {
  id: string;
  marketplace: string;
  accountName: string;
  sellerId: string;
  sellerAccountId?: string; // NEW: Links to seller account
  status: 'Connected' | 'Disconnected' | 'Error' | 'Syncing';
  lastSync: string;
  apiCredentials: {
    hasAccessKey: boolean;
    hasSecretKey: boolean;
    hasRefreshToken: boolean;
  };
  syncSettings: {
    autoSync: boolean;
    syncFrequency: string;
    syncTypes: string[];
  };
  accountInfo: {
    region: string;
    currency: string;
    totalListings: number;
    activeListings: number;
  };
}

const mockMarketplaceAccounts: MarketplaceAccount[] = [
  {
    id: '1',
    marketplace: 'Amazon',
    accountName: 'Epic Global - US Store',
    sellerId: 'A1BCDEF2GH3IJK',
    sellerAccountId: 'sa-001', // Assigned to Premium Brands
    status: 'Connected',
    lastSync: '2024-01-16 08:30',
    apiCredentials: {
      hasAccessKey: true,
      hasSecretKey: true,
      hasRefreshToken: true
    },
    syncSettings: {
      autoSync: true,
      syncFrequency: 'hourly',
      syncTypes: ['inventory', 'orders', 'listings', 'pricing']
    },
    accountInfo: {
      region: 'US',
      currency: 'USD',
      totalListings: 1247,
      activeListings: 1158
    }
  },
  {
    id: '2',
    marketplace: 'Walmart',
    accountName: 'Epic Global Marketplace',
    sellerId: 'WM_12345678',
    sellerAccountId: 'sa-002', // Assigned to Budget Electronics
    status: 'Connected',
    lastSync: '2024-01-16 07:45',
    apiCredentials: {
      hasAccessKey: true,
      hasSecretKey: true,
      hasRefreshToken: false
    },
    syncSettings: {
      autoSync: true,
      syncFrequency: 'daily',
      syncTypes: ['inventory', 'orders', 'listings']
    },
    accountInfo: {
      region: 'US',
      currency: 'USD',
      totalListings: 892,
      activeListings: 834
    }
  },
  {
    id: '3',
    marketplace: 'eBay',
    accountName: 'epicglobal_store',
    sellerId: 'epicglobal_2024',
    sellerAccountId: 'sa-001', // Also assigned to Premium Brands
    status: 'Error',
    lastSync: '2024-01-15 14:22',
    apiCredentials: {
      hasAccessKey: true,
      hasSecretKey: false,
      hasRefreshToken: true
    },
    syncSettings: {
      autoSync: false,
      syncFrequency: 'daily',
      syncTypes: ['inventory', 'orders']
    },
    accountInfo: {
      region: 'US',
      currency: 'USD',
      totalListings: 567,
      activeListings: 423
    }
  },
  {
    id: '4',
    marketplace: 'Shopify',
    accountName: 'Epic Global Store',
    sellerId: 'epicglobal.myshopify.com',
    status: 'Disconnected',
    lastSync: 'Never',
    apiCredentials: {
      hasAccessKey: false,
      hasSecretKey: false,
      hasRefreshToken: false
    },
    syncSettings: {
      autoSync: false,
      syncFrequency: 'daily',
      syncTypes: []
    },
    accountInfo: {
      region: 'US',
      currency: 'USD',
      totalListings: 0,
      activeListings: 0
    }
  }
];

const SUPPORTED_MARKETPLACES = [
  { 
    name: 'Amazon', 
    icon: '🛒', 
    description: 'Amazon Seller Central integration',
    regions: ['US', 'CA', 'UK', 'DE', 'FR', 'IT', 'ES', 'JP', 'AU'],
    apiDocs: 'https://developer.amazon.com/sp-api'
  },
  { 
    name: 'Walmart', 
    icon: '🛍️', 
    description: 'Walmart Marketplace integration',
    regions: ['US', 'CA'],
    apiDocs: 'https://developer.walmart.com/'
  },
  { 
    name: 'eBay', 
    icon: '🏪', 
    description: 'eBay Seller Hub integration',
    regions: ['US', 'UK', 'DE', 'AU', 'CA'],
    apiDocs: 'https://developer.ebay.com/'
  },
  { 
    name: 'Shopify', 
    icon: '🏬', 
    description: 'Shopify store integration',
    regions: ['Global'],
    apiDocs: 'https://developers.shopify.com/'
  },
  { 
    name: 'Etsy', 
    icon: '🎨', 
    description: 'Etsy shop integration',
    regions: ['Global'],
    apiDocs: 'https://developers.etsy.com/'
  },
  { 
    name: 'Facebook Marketplace', 
    icon: '📘', 
    description: 'Facebook Shop integration',
    regions: ['Global'],
    apiDocs: 'https://developers.facebook.com/docs/commerce-platform'
  }
];

export function AdminConsole({ onBack, sellerAccounts = [] }: AdminConsoleProps) {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  
  // Marketplace integration states
  const [marketplaceAccounts, setMarketplaceAccounts] = useState<MarketplaceAccount[]>(mockMarketplaceAccounts);
  const [showConnectMarketplace, setShowConnectMarketplace] = useState(false);
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('');
  const [selectedAccount, setSelectedAccount] = useState<MarketplaceAccount | null>(null);
  const [selectedSellerAccountFilter, setSelectedSellerAccountFilter] = useState<string>('all');
  
  // Migration states
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationStats, setMigrationStats] = useState<{ total: number; draft: number; updated: number } | null>(null);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Filter marketplace accounts by seller account
  const filteredMarketplaceAccounts = selectedSellerAccountFilter === 'all' 
    ? marketplaceAccounts
    : marketplaceAccounts.filter(acc => acc.sellerAccountId === selectedSellerAccountFilter);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return 'bg-red-100 text-red-800';
      case 'Manager': return 'bg-blue-100 text-blue-800';
      case 'User': return 'bg-green-100 text-green-800';
      case 'Viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-red-100 text-red-800';
      case 'Pending': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMarketplaceStatusColor = (status: string) => {
    switch (status) {
      case 'Connected': return 'bg-green-100 text-green-800';
      case 'Disconnected': return 'bg-gray-100 text-gray-800';
      case 'Error': return 'bg-red-100 text-red-800';
      case 'Syncing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMarketplaceStatusIcon = (status: string) => {
    switch (status) {
      case 'Connected': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'Disconnected': return <XCircle className="h-4 w-4 text-gray-400" />;
      case 'Error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'Syncing': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      default: return <XCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const handleConnectMarketplace = (marketplace: string) => {
    setSelectedMarketplace(marketplace);
    setShowConnectMarketplace(true);
  };

  const handleOAuthConnect = (marketplace: string) => {
    // OAuth endpoints for each marketplace
    // Get the base URL without any query parameters
    const baseUrl = window.location.origin + window.location.pathname.replace(/\/$/, '');
    
    const oauthConfig: Record<string, { authUrl: string; simulatorUrl: string; clientId: string; scopes: string; redirectUri: string; useSimulator: boolean; useRealAPI: boolean }> = {
      'Amazon': {
        authUrl: 'https://sellercentral.amazon.com/apps/authorize/consent',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'amzn1.application-oa2-client.3147a09db1f246239b3e6eff233fe45c', // Your real Client ID
        scopes: 'sellingpartnerapi::notifications sellingpartnerapi::migration', // SP-API scopes (add more as needed)
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: false, // Using REAL Amazon SP-API now!
        useRealAPI: true,
        // Amazon SP-API specific parameters
        requiresVersion: true, // Needs version=beta parameter
        requiresApplicationId: true // Uses application_id instead of client_id
      },
      'Walmart': {
        authUrl: 'https://marketplace.walmartapis.com/v3/oauth/authorize',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'walmart-client-id-test',
        scopes: 'orders inventory listings pricing',
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: true,
        useRealAPI: false // Will be true when Walmart integration is ready
      },
      'eBay': {
        authUrl: 'https://auth.ebay.com/oauth2/authorize',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'ebay-client-id-test',
        scopes: 'https://api.ebay.com/oauth/api_scope https://api.ebay.com/oauth/api_scope/sell.inventory',
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: true,
        useRealAPI: false // Will be true when eBay integration is ready
      },
      'Shopify': {
        authUrl: 'https://your-store.myshopify.com/admin/oauth/authorize',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'shopify-api-key-test',
        scopes: 'read_products write_products read_orders read_inventory',
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: true,
        useRealAPI: false // Will be true when Shopify integration is ready
      },
      'Etsy': {
        authUrl: 'https://www.etsy.com/oauth/connect',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'etsy-api-key-test',
        scopes: 'listings_r listings_w transactions_r',
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: true,
        useRealAPI: false // Will be true when Etsy integration is ready
      },
      'Facebook Marketplace': {
        authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
        simulatorUrl: `${baseUrl}?oauth=simulator`,
        clientId: 'facebook-app-id-test',
        scopes: 'commerce_manage_orders commerce_manage_products',
        redirectUri: `${baseUrl}?oauth=callback`,
        useSimulator: true,
        useRealAPI: false // Will be true when Facebook integration is ready
      }
    };

    const config = oauthConfig[marketplace];
    
    if (!config) {
      toast.error(`OAuth not configured for ${marketplace}`);
      return;
    }

    // Build OAuth URL parameters
    const state = `${marketplace}_${Date.now()}`;
    
    // Amazon SP-API uses different parameter names
    const params = new URLSearchParams();
    
    if (marketplace === 'Amazon') {
      // Amazon SP-API specific parameters
      params.append('application_id', config.clientId);
      params.append('state', state);
      params.append('version', 'beta'); // Required for SP-API
      params.append('redirect_uri', config.redirectUri);
    } else {
      // Standard OAuth parameters for other marketplaces
      params.append('client_id', config.clientId);
      params.append('response_type', 'code');
      params.append('scope', config.scopes);
      params.append('redirect_uri', config.redirectUri);
      params.append('state', state);
    }

    // Use simulator for testing or real OAuth URL for production
    const oauthUrl = config.useSimulator 
      ? `${config.simulatorUrl}?${params.toString()}`
      : `${config.authUrl}?${params.toString()}`;

    toast.info(`Opening ${marketplace} authorization window...`, {
      description: 'Please authorize Epic Global to access your account'
    });

    // Open OAuth window
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const oauthWindow = window.open(
      oauthUrl,
      `${marketplace} OAuth`,
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes`
    );

    if (!oauthWindow) {
      toast.error('Failed to open authorization window', {
        description: 'Please allow popups for this site'
      });
      return;
    }

    // Listen for OAuth callback
    const messageHandler = async (event: MessageEvent) => {
      if (event.data.type === 'oauth_success') {
        const { marketplace: callbackMarketplace, code, state } = event.data;
        
        toast.info(`Connecting to ${callbackMarketplace}...`, {
          description: 'Exchanging authorization code for tokens'
        });

        // Exchange code for tokens via backend (REAL API)
        let tokenData: any = null;
        let backendAccountId: string = '';
        
        try {
          const { projectId, publicAnonKey } = await import('../utils/supabase/info');
          const response = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/oauth/token`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`
              },
              body: JSON.stringify({ code, state })
            }
          );

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.hint || errorData.error || 'Token exchange failed');
          }

          tokenData = await response.json();
          backendAccountId = tokenData.accountId;
          console.log('✅ Real Amazon token exchange successful!', tokenData);

          toast.success(`Successfully connected to ${callbackMarketplace}!`, {
            description: 'Tokens stored securely. Starting catalog import...'
          });
        } catch (error) {
          console.error('❌ OAuth token exchange error:', error);
          toast.error(`Failed to connect to ${callbackMarketplace}`, {
            description: error.message || 'Token exchange failed. Check Supabase secrets.'
          });
          window.removeEventListener('message', messageHandler);
          return;
        }

        // Add new connected account to UI
        const newAccount: MarketplaceAccount = {
          id: backendAccountId || `new_${Date.now()}`,
          marketplace: callbackMarketplace,
          accountName: `${callbackMarketplace} Account`,
          sellerId: tokenData?.sellerInfo?.sellerId || `SELLER_${Date.now()}`,
          status: 'Syncing',
          lastSync: 'Importing catalog...',
          apiCredentials: {
            hasAccessKey: true,
            hasSecretKey: true,
            hasRefreshToken: true
          },
          syncSettings: {
            autoSync: true,
            syncFrequency: 'hourly',
            syncTypes: ['inventory', 'orders', 'listings', 'pricing']
          },
          accountInfo: {
            region: tokenData?.sellerInfo?.region || 'US',
            currency: 'USD',
            totalListings: 0,
            activeListings: 0
          }
        };

        setMarketplaceAccounts(prev => [...prev, newAccount]);
        setShowConnectMarketplace(false);
        setSelectedMarketplace('');

        // Import catalog from Amazon (REAL API CALL)
        try {
          const { projectId, publicAnonKey } = await import('../utils/supabase/info');
          const catalogResponse = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/import-catalog`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${publicAnonKey}`
              },
              body: JSON.stringify({ accountId: backendAccountId })
            }
          );

          if (catalogResponse.ok) {
            const catalogData = await catalogResponse.json();
            console.log(`✅ Imported ${catalogData.itemCount} products from Amazon!`, catalogData);
            
            setMarketplaceAccounts(prev =>
              prev.map(acc =>
                acc.id === newAccount.id
                  ? {
                      ...acc,
                      status: 'Connected' as const,
                      lastSync: new Date().toLocaleString(),
                      accountInfo: {
                        ...acc.accountInfo,
                        totalListings: catalogData.itemCount,
                        activeListings: catalogData.itemCount
                      }
                    }
                  : acc
              )
            );
            toast.success(`${callbackMarketplace} catalog imported!`, {
              description: `Successfully imported ${catalogData.itemCount} products`
            });
          } else {
            throw new Error('Catalog import failed');
          }
        } catch (error) {
          console.error('❌ Catalog import error:', error);
          // Still mark as connected even if catalog import fails
          setMarketplaceAccounts(prev =>
            prev.map(acc =>
              acc.id === newAccount.id
                ? { ...acc, status: 'Connected' as const, lastSync: new Date().toLocaleString() }
                : acc
            )
          );
          toast.warning('Account connected but catalog import failed', {
            description: 'You can try syncing again later'
          });
        }

        window.removeEventListener('message', messageHandler);
      } else if (event.data.type === 'oauth_error') {
        toast.error(`Failed to connect: ${event.data.error}`);
        window.removeEventListener('message', messageHandler);
      }
    };

    window.addEventListener('message', messageHandler);

    // Fallback if window is closed without completing OAuth
    const checkWindow = setInterval(() => {
      if (oauthWindow?.closed) {
        clearInterval(checkWindow);
        window.removeEventListener('message', messageHandler);
      }
    }, 1000);
  };

  const handleDisconnectAccount = (accountId: string) => {
    setMarketplaceAccounts(prev => 
      prev.map(account => 
        account.id === accountId 
          ? { ...account, status: 'Disconnected' as const, lastSync: 'Never' }
          : account
      )
    );
  };

  const handleSyncAccount = (accountId: string) => {
    setMarketplaceAccounts(prev => 
      prev.map(account => 
        account.id === accountId 
          ? { ...account, status: 'Syncing' as const }
          : account
      )
    );
    
    // Simulate sync completion
    setTimeout(() => {
      setMarketplaceAccounts(prev => 
        prev.map(account => 
          account.id === accountId 
            ? { ...account, status: 'Connected' as const, lastSync: new Date().toLocaleString() }
            : account
        )
      );
    }, 3000);
  };

  const handleMigrateDraftProducts = async () => {
    setIsMigrating(true);
    toast.loading('Migrating draft products to live...', { id: 'migrate-products' });
    
    try {
      const result = await migrateDraftProductsToLive();
      
      setMigrationStats({
        total: result.totalProducts,
        draft: result.draftProducts,
        updated: result.updated
      });
      
      if (result.success) {
        toast.success(
          `✅ Successfully migrated ${result.updated} product${result.updated !== 1 ? 's' : ''} from draft to live status! Inventory will auto-refresh.`,
          { id: 'migrate-products', duration: 5000 }
        );
      } else if (result.updated > 0) {
        toast.warning(
          `⚠️ Migrated ${result.updated} products, but ${result.failed} failed`,
          { id: 'migrate-products', duration: 5000 }
        );
      } else if (result.draftProducts === 0) {
        toast.success(
          '✅ No draft products found - all products are already live!',
          { id: 'migrate-products', duration: 3000 }
        );
      } else {
        toast.error(
          `❌ Migration failed: ${result.errors[0]?.error || 'Unknown error'}`,
          { id: 'migrate-products' }
        );
      }
    } catch (error) {
      console.error('Migration error:', error);
      toast.error(
        `❌ Failed to migrate products: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { id: 'migrate-products' }
      );
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCheckDraftProducts = async () => {
    toast.loading('Checking for draft products...', { id: 'check-drafts' });
    
    try {
      const result = await checkDraftProducts();
      
      if (result.draftProducts === 0) {
        toast.success(
          `✅ No draft products found! All ${result.totalProducts} products are live.`,
          { id: 'check-drafts', duration: 3000 }
        );
      } else {
        toast.info(
          `📊 Found ${result.draftProducts} draft product${result.draftProducts !== 1 ? 's' : ''} out of ${result.totalProducts} total products`,
          { id: 'check-drafts', duration: 5000 }
        );
        console.log('Draft products:', result.draftSkus);
      }
    } catch (error) {
      console.error('Check error:', error);
      toast.error(
        `❌ Failed to check products: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { id: 'check-drafts' }
      );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Inventory
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Admin Console</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
        <Tabs defaultValue="organization" className="space-y-6">
          <TabsList>
            <TabsTrigger value="organization">
              <Building2 className="mr-2 h-4 w-4" />
              Organization
            </TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="marketplaces">Marketplace Integrations</TabsTrigger>
            <TabsTrigger value="marketplace-config">
              <Store className="mr-2 h-4 w-4" />
              Marketplace Availability
            </TabsTrigger>
            <TabsTrigger value="api-keys">
              <Key className="mr-2 h-4 w-4" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="settings">System Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="organization" className="space-y-6">
            <OrganizationManagement />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            {/* User Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{users.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-green-500" />
                    Active Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-600">{users.filter(u => u.status === 'Active').length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserX className="h-4 w-4 text-orange-500" />
                    Pending Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-orange-600">{users.filter(u => u.status === 'Pending').length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    Admins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-600">{users.filter(u => u.role === 'Admin').length}</p>
                </CardContent>
              </Card>
            </div>

            {/* User Management */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Manager">Manager</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="Viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={() => setShowAddUser(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </div>

            {/* User List */}
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr className="text-left">
                        <th className="p-4">User</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Department</th>
                        <th className="p-4">Last Login</th>
                        <th className="p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b last:border-0">
                          <td className="p-4">
                            <div>
                              <p className="font-medium">{user.firstName} {user.lastName}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
                          </td>
                          <td className="p-4">
                            <Badge className={getStatusColor(user.status)}>{user.status}</Badge>
                          </td>
                          <td className="p-4">{user.department}</td>
                          <td className="p-4 text-sm">{user.lastLogin}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => setSelectedUser(user)}>
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-800">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marketplaces" className="space-y-6">
            {/* Seller Account Filter */}
            <Card>
              <CardHeader>
                <CardTitle>Filter by Seller Account</CardTitle>
                <CardDescription>
                  View and manage marketplace integrations for specific seller accounts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedSellerAccountFilter} onValueChange={setSelectedSellerAccountFilter}>
                  <SelectTrigger className="w-[350px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Seller Accounts</SelectItem>
                    {sellerAccounts.filter(sa => sa.isActive).map(sa => (
                      <SelectItem key={sa.id} value={sa.id}>
                        {sa.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedSellerAccountFilter !== 'all' && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Showing integrations for: <span className="font-medium">
                      {sellerAccounts.find(sa => sa.id === selectedSellerAccountFilter)?.name}
                    </span>
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Marketplace Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-4 w-4" />
                    Connected Accounts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{filteredMarketplaceAccounts.filter(a => a.status === 'Connected').length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Active Listings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-600">
                    {filteredMarketplaceAccounts.reduce((sum, account) => sum + account.accountInfo.activeListings, 0)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-blue-500" />
                    Last Sync
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-blue-600">
                    {filteredMarketplaceAccounts
                      .filter(a => a.lastSync !== 'Never')
                      .sort((a, b) => new Date(b.lastSync).getTime() - new Date(a.lastSync).getTime())[0]?.lastSync || 'Never'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    Issues
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-red-600">{filteredMarketplaceAccounts.filter(a => a.status === 'Error').length}</p>
                </CardContent>
              </Card>
            </div>

            {/* Connected Accounts */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">
                Connected Marketplace Accounts
                {selectedSellerAccountFilter !== 'all' && (
                  <span className="text-sm text-muted-foreground ml-2">
                    ({filteredMarketplaceAccounts.length} {filteredMarketplaceAccounts.length === 1 ? 'connection' : 'connections'})
                  </span>
                )}
              </h3>
              <Button onClick={() => setShowConnectMarketplace(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Connect Marketplace
              </Button>
            </div>

            {filteredMarketplaceAccounts.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Store className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium mb-2">No marketplace connections</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {selectedSellerAccountFilter === 'all' 
                      ? 'Get started by connecting your first marketplace account'
                      : `No marketplace integrations found for ${sellerAccounts.find(sa => sa.id === selectedSellerAccountFilter)?.name}`
                    }
                  </p>
                  <Button onClick={() => setShowConnectMarketplace(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Connect Marketplace
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMarketplaceAccounts.map((account) => (
                  <Card key={account.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{SUPPORTED_MARKETPLACES.find(m => m.name === account.marketplace)?.icon}</span>
                          <div>
                            <CardTitle className="text-base">{account.marketplace}</CardTitle>
                            <p className="text-sm text-muted-foreground">{account.accountName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {getMarketplaceStatusIcon(account.status)}
                          <Badge className={getMarketplaceStatusColor(account.status)}>
                            {account.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Seller Account Assignment */}
                      {account.sellerAccountId && (
                        <div className="bg-muted/50 rounded-lg p-2 mb-2">
                          <div className="flex items-center gap-2">
                            <Store className="h-3 w-3 text-muted-foreground" />
                            <div className="flex-1">
                              <p className="text-xs text-muted-foreground">Assigned to:</p>
                              <p className="text-sm font-medium">
                                {sellerAccounts.find(sa => sa.id === account.sellerAccountId)?.name || 'Unknown Account'}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => {
                                // Open assignment dialog
                                setSelectedAccount(account);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Seller ID:</span>
                          <span className="font-mono text-xs">{account.sellerId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Region:</span>
                          <span>{account.accountInfo.region}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Active Listings:</span>
                          <span>{account.accountInfo.activeListings.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Last Sync:</span>
                          <span className="text-xs">{account.lastSync}</span>
                        </div>
                      </div>
                    
                    <div className="flex gap-2 pt-2">
                      {account.status === 'Connected' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSyncAccount(account.id)}
                          disabled={account.status === 'Syncing'}
                        >
                          <RefreshCw className={`h-3 w-3 mr-1 ${account.status === 'Syncing' ? 'animate-spin' : ''}`} />
                          Sync
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedAccount(account)}
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        Settings
                      </Button>
                      {account.status !== 'Disconnected' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-800"
                          onClick={() => handleDisconnectAccount(account.id)}
                        >
                          <Unlink className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Available Marketplaces */}
            <div>
              <h3 className="text-lg font-medium mb-4">Available Marketplace Integrations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SUPPORTED_MARKETPLACES.map((marketplace) => {
                  const isConnected = marketplaceAccounts.some(
                    account => account.marketplace === marketplace.name && account.status !== 'Disconnected'
                  );
                  
                  return (
                    <Card key={marketplace.name} className={`cursor-pointer transition-colors ${isConnected ? 'bg-muted/50' : 'hover:bg-muted/30'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{marketplace.icon}</span>
                            <div>
                              <h4 className="font-medium">{marketplace.name}</h4>
                              <p className="text-sm text-muted-foreground">{marketplace.description}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-muted-foreground">Regions:</span>
                                <span className="text-xs">{marketplace.regions.join(', ')}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            {!isConnected && (
                              <Button
                                size="sm"
                                onClick={() => handleConnectMarketplace(marketplace.name)}
                              >
                                <Link className="h-3 w-3 mr-1" />
                                Connect
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(marketplace.apiDocs, '_blank')}
                            >
                              <ExternalLink className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="marketplace-config" className="space-y-6">
            <MarketplaceAvailabilityConfig />
          </TabsContent>

          <TabsContent value="api-keys" className="space-y-6">
            <APIKeyManagement />
          </TabsContent>

          <TabsContent value="permissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Permission Groups</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                    <div key={group} className="border rounded-lg p-4">
                      <h3 className="font-medium mb-3">{group}</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {permissions.map((permission) => (
                          <div key={permission} className="flex items-center space-x-2">
                            <Checkbox id={permission} />
                            <Label htmlFor={permission} className="text-sm">{permission}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Require 2FA for Admins</Label>
                    <Checkbox defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Password Expiry (days)</Label>
                    <Input className="w-20" defaultValue="90" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Session Timeout (minutes)</Label>
                    <Input className="w-20" defaultValue="30" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Auto-backup Enabled</Label>
                    <Checkbox defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Email Notifications</Label>
                    <Checkbox defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Debug Mode</Label>
                    <Checkbox />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Data Migration Card */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Migration
                </CardTitle>
                <CardDescription>
                  One-time migration utilities for updating product data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                        Migrate Draft Products to Live Status
                      </h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                        This will update all products with 'draft' status to 'live' status. 
                        Products from brand onboarding should be live by default.
                      </p>
                      
                      {migrationStats && (
                        <div className="mb-3 p-3 bg-white dark:bg-gray-900 rounded border border-blue-200 dark:border-blue-700">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Last Migration Results:</p>
                          <ul className="text-sm text-gray-700 dark:text-gray-300 mt-1 space-y-1">
                            <li>• Total products: {migrationStats.total}</li>
                            <li>• Draft products found: {migrationStats.draft}</li>
                            <li>• Successfully updated: {migrationStats.updated}</li>
                          </ul>
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button
                          onClick={handleCheckDraftProducts}
                          variant="outline"
                          size="sm"
                          className="border-blue-300 dark:border-blue-700"
                        >
                          <RefreshCw className="mr-2 h-3 w-3" />
                          Check Draft Count
                        </Button>
                        <Button
                          onClick={handleMigrateDraftProducts}
                          disabled={isMigrating}
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {isMigrating ? (
                            <>
                              <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                              Migrating...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-2 h-3 w-3" />
                              Run Migration
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add User Dialog */}
      <Dialog open={showAddUser} onOpenChange={setShowAddUser}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account with role and permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" placeholder="John" />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" placeholder="Doe" />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="john.doe@epicglobal.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="role">Role</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="User">User</SelectItem>
                    <SelectItem value="Viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="department">Department</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="Purchasing">Purchasing</SelectItem>
                    <SelectItem value="Warehouse">Warehouse</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button className="flex-1">Add User</Button>
              <Button variant="outline" onClick={() => setShowAddUser(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Connect Marketplace Dialog */}
      <Dialog open={showConnectMarketplace} onOpenChange={setShowConnectMarketplace}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Connect Marketplace Account</DialogTitle>
            <DialogDescription>
              Choose how you want to connect your marketplace account
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {!selectedMarketplace ? (
              <div className="space-y-2">
                <Label>Select Marketplace</Label>
                <Select onValueChange={setSelectedMarketplace}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose marketplace" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_MARKETPLACES.map((marketplace) => (
                      <SelectItem key={marketplace.name} value={marketplace.name}>
                        {marketplace.icon} {marketplace.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-6">
                {/* OAuth Connection (Recommended) */}
                <Card className="border-2 border-primary">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">Recommended</Badge>
                      <CardTitle className="text-base">OAuth 2.0 Connection</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Securely connect using {selectedMarketplace}'s official authorization flow. 
                      This is the safest and easiest method.
                    </p>
                    <div className="bg-muted p-3 rounded-lg space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>No need to copy API keys manually</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>Automatic token refresh</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span>Enhanced security with scoped permissions</span>
                      </div>
                    </div>
                    <Button 
                      className="w-full" 
                      onClick={() => handleOAuthConnect(selectedMarketplace)}
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Connect with {selectedMarketplace} OAuth
                    </Button>
                  </CardContent>
                </Card>

                {/* Manual API Connection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Manual API Connection</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      For advanced users who want to use their own API credentials
                    </p>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="accountName">Account Name</Label>
                        <Input id="accountName" placeholder="e.g., Epic Global - US Store" />
                      </div>
                      <div>
                        <Label htmlFor="sellerId">Seller ID</Label>
                        <Input id="sellerId" placeholder="Your seller/merchant ID" />
                      </div>
                      <div>
                        <Label htmlFor="region">Region</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select region" />
                          </SelectTrigger>
                          <SelectContent>
                            {SUPPORTED_MARKETPLACES
                              .find(m => m.name === selectedMarketplace)
                              ?.regions.map((region) => (
                                <SelectItem key={region} value={region}>{region}</SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="accessKey">Access Key/Client ID</Label>
                        <Input id="accessKey" type="password" placeholder="Your API access key" />
                      </div>
                      <div>
                        <Label htmlFor="secretKey">Secret Key/Client Secret</Label>
                        <Input id="secretKey" type="password" placeholder="Your API secret key" />
                      </div>
                      {selectedMarketplace === 'Amazon' && (
                        <div>
                          <Label htmlFor="refreshToken">Refresh Token</Label>
                          <Input id="refreshToken" type="password" placeholder="Your refresh token" />
                        </div>
                      )}
                    </div>
                    <Button variant="outline" className="w-full">
                      Connect with Manual Credentials
                    </Button>
                  </CardContent>
                </Card>

                {/* Setup Instructions */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-4">
                    <div className="flex gap-3">
                      <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="space-y-2 text-sm">
                        <p className="font-medium text-blue-900">
                          First time connecting {selectedMarketplace}?
                        </p>
                        <p className="text-blue-700">
                          You'll need to register your application in {selectedMarketplace}'s developer portal first.
                        </p>
                        <Button
                          variant="link"
                          className="h-auto p-0 text-blue-600"
                          onClick={() => window.open(
                            SUPPORTED_MARKETPLACES.find(m => m.name === selectedMarketplace)?.apiDocs,
                            '_blank'
                          )}
                        >
                          View {selectedMarketplace} Developer Docs
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              {selectedMarketplace ? (
                <Button variant="outline" onClick={() => setSelectedMarketplace('')} className="w-full">
                  Back
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setShowConnectMarketplace(false)} className="w-full">
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Marketplace Account Settings Dialog */}
      {selectedAccount && (
        <Dialog open={!!selectedAccount} onOpenChange={() => setSelectedAccount(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Account Settings - {selectedAccount.marketplace}</DialogTitle>
              <DialogDescription>
                Manage sync settings and account configuration
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Tabs defaultValue="sync">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="sync">Sync Settings</TabsTrigger>
                  <TabsTrigger value="credentials">Credentials</TabsTrigger>
                </TabsList>
                
                <TabsContent value="sync" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Auto Sync</Label>
                      <Checkbox checked={selectedAccount.syncSettings.autoSync} />
                    </div>
                    <div>
                      <Label>Sync Frequency</Label>
                      <Select value={selectedAccount.syncSettings.syncFrequency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hourly">Every Hour</SelectItem>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="manual">Manual Only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Data Types to Sync</Label>
                      <div className="space-y-2">
                        {['inventory', 'orders', 'listings', 'pricing'].map((type) => (
                          <div key={type} className="flex items-center space-x-2">
                            <Checkbox 
                              id={type} 
                              checked={selectedAccount.syncSettings.syncTypes.includes(type)}
                            />
                            <Label htmlFor={type} className="capitalize">{type}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="credentials" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span className="text-sm">Access Key</span>
                      <div className="flex items-center gap-2">
                        {selectedAccount.apiCredentials.hasAccessKey ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <Button variant="outline" size="sm">Update</Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded">
                      <span className="text-sm">Secret Key</span>
                      <div className="flex items-center gap-2">
                        {selectedAccount.apiCredentials.hasSecretKey ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                        <Button variant="outline" size="sm">Update</Button>
                      </div>
                    </div>
                    {selectedAccount.marketplace === 'Amazon' && (
                      <div className="flex items-center justify-between p-3 border rounded">
                        <span className="text-sm">Refresh Token</span>
                        <div className="flex items-center gap-2">
                          {selectedAccount.apiCredentials.hasRefreshToken ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <Button variant="outline" size="sm">Update</Button>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">Save Settings</Button>
                <Button variant="outline" onClick={() => setSelectedAccount(null)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit User Dialog */}
      {selectedUser && (
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Update user information, role, and status.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editFirstName">First Name</Label>
                  <Input id="editFirstName" defaultValue={selectedUser.firstName} />
                </div>
                <div>
                  <Label htmlFor="editLastName">Last Name</Label>
                  <Input id="editLastName" defaultValue={selectedUser.lastName} />
                </div>
              </div>
              <div>
                <Label htmlFor="editEmail">Email</Label>
                <Input id="editEmail" type="email" defaultValue={selectedUser.email} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editRole">Role</Label>
                  <Select defaultValue={selectedUser.role}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Admin">Admin</SelectItem>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="User">User</SelectItem>
                      <SelectItem value="Viewer">Viewer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="editStatus">Status</Label>
                  <Select defaultValue={selectedUser.status}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">Save Changes</Button>
                <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}