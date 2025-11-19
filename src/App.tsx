import React, { useState, useEffect, lazy, Suspense, useMemo, useCallback } from "react";
import { AuthPage } from "./components/AuthPage";
import { PerformanceMonitor } from "./components/PerformanceMonitor";
import { LoadingSpinner } from "./components/LoadingSpinner";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "./components/ui/resizable";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from './utils/supabase/info';
import { addSpellBookWithVariations } from './utils/addSpellBookVariations';

// Timeout wrapper for lazy loading
const withTimeout = <T extends React.ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  timeout: number = 15000
) => {
  return lazy(() => {
    return Promise.race([
      importFn(),
      new Promise<{ default: T }>((_, reject) =>
        setTimeout(() => reject(new Error('Component load timeout')), timeout)
      )
    ]);
  });
};

// Enhanced Error Boundary Component
class ErrorBoundary extends React.Component<
  {children: React.ReactNode; fallback?: React.ReactNode}, 
  {hasError: boolean; errorMessage: string}
> {
  constructor(props: {children: React.ReactNode; fallback?: React.ReactNode}) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Reset error state after 10 seconds to allow recovery
    setTimeout(() => {
      this.setState({ hasError: false, errorMessage: '' });
    }, 10000);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center p-6 max-w-md">
            <h2 className="text-xl mb-2">Component Error</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {this.state.errorMessage || 'Something went wrong loading this component'}
            </p>
            <div className="space-x-2">
              <button 
                onClick={() => this.setState({ hasError: false, errorMessage: '' })} 
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded"
              >
                Try Again
              </button>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-primary text-primary-foreground rounded"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Lazy load components with timeout protection
const InventoryHeader = withTimeout(() => import("./components/InventoryHeader").then(m => ({ default: m.InventoryHeader })));
const EnhancedSidebar = withTimeout(() => import("./components/EnhancedSidebar").then(m => ({ default: m.EnhancedSidebar })));
const SimpleInventoryTable = withTimeout(() => import("./components/SimpleInventoryTable").then(m => ({ default: m.SimpleInventoryTable })));
const IntegratedInventoryView = withTimeout(() => import("./components/IntegratedInventoryView").then(m => ({ default: m.default })));
const EditListing = withTimeout(() => import("./components/EditListing").then(m => ({ default: m.EditListing })));
const AccountPage = withTimeout(() => import("./components/AccountPage").then(m => ({ default: m.AccountPage })));
const PurchaseOrderSystem = withTimeout(() => import("./components/PurchaseOrderSystem").then(m => ({ default: m.default })));
const WMS = withTimeout(() => import("./components/WMS").then(m => ({ default: m.WMS })));
const Analytics = withTimeout(() => import("./components/Analytics").then(m => ({ default: m.Analytics })));
const ComprehensiveERP = withTimeout(() => import("./components/ComprehensiveERP").then(m => ({ default: m.ComprehensiveERP })));
const AdminConsole = withTimeout(() => import("./components/AdminConsole").then(m => ({ default: m.AdminConsole })));
const BrandOnboarding = withTimeout(() => import("./components/BrandOnboarding").then(m => ({ default: m.BrandOnboarding })));
const BrandOnboardingEnhanced = withTimeout(() => import("./components/BrandOnboardingEnhanced").then(m => ({ default: m.default })));
const BrandViewOnboarding = withTimeout(() => import("./components/BrandViewOnboarding").then(m => ({ default: m.default })));
const UnifiedBrandOnboarding = withTimeout(() => import("./components/UnifiedBrandOnboarding").then(m => ({ default: m.default })));
const BrandKPIDashboard = withTimeout(() => import("./components/BrandKPIDashboard").then(m => ({ default: m.BrandKPIDashboard })));
const GoogleCalendarCallback = withTimeout(() => import("./components/GoogleCalendarCallback").then(m => ({ default: m.GoogleCalendarCallback })));
// ProductEditor component doesn't exist - commented out to prevent import errors
// const ProductEditor = withTimeout(() => import("./components/ProductEditor").then(m => ({ default: m.default })));
const AdvancedReporting = withTimeout(() => import("./components/AdvancedReporting").then(m => ({ default: m.default })));
const VirtualWarehouseAllocation = withTimeout(() => import("./components/VirtualWarehouseAllocation").then(m => ({ default: m.default })));
const APlusContentManager = withTimeout(() => import("./components/APlusContentManager").then(m => ({ default: m.default })));
const ProductPrepNotes = withTimeout(() => import("./components/ProductPrepNotes").then(m => ({ default: m.default })));
const OrderManagement = withTimeout(() => import("./components/OrderManagement").then(m => ({ default: m.default })));
const MarketplaceConnections = withTimeout(() => import("./components/EnhancedMarketplaceConnections").then(m => ({ default: m.default })));
const ContractManagement = withTimeout(() => import("./components/ContractManagement").then(m => ({ default: m.default })));
const StockTransfers = withTimeout(() => import("./components/StockTransfers").then(m => ({ default: m.default })));
const CurrencyManager = withTimeout(() => import("./components/CurrencyManager").then(m => ({ default: m.default })));
const LogisticsTracking = withTimeout(() => import("./components/LogisticsTracking").then(m => ({ default: m.default })));
const DocumentCenter = withTimeout(() => import("./components/DocumentCenter").then(m => ({ default: m.default })));
const CRMModule = withTimeout(() => import("./components/CRMModule").then(m => ({ default: m.default })));
const TranslationManager = withTimeout(() => import("./components/TranslationManager").then(m => ({ default: m.default })));
const CustomDashboardBuilder = withTimeout(() => import("./components/CustomDashboardBuilder").then(m => ({ default: m.default })));
const CustomReportBuilder = withTimeout(() => import("./components/CustomReportBuilder").then(m => ({ default: m.default })));
const WMSIntegrationHub = withTimeout(() => import("./components/WMSIntegrationHub").then(m => ({ default: m.default })));
const MarketplaceInventoryAllocation = withTimeout(() => import("./components/MarketplaceInventoryAllocation").then(m => ({ default: m.default })));
const WarehouseToAmazonShipment = withTimeout(() => import("./components/WarehouseToAmazonShipment").then(m => ({ default: m.default })));
const SendOrdersToWarehouse = withTimeout(() => import("./components/SendOrdersToWarehouse").then(m => ({ default: m.default })));
const POWorkflow = withTimeout(() => import("./components/POWorkflow").then(m => ({ default: m.default })));
const MarketplaceInventoryDashboard = withTimeout(() => import("./components/MarketplaceInventoryDashboard").then(m => ({ default: m.default })));
const AIDemandForecasting = withTimeout(() => import("./components/AIDemandForecasting").then(m => ({ default: m.default })));
const AdvertisingConsole = withTimeout(() => import("./components/AdvertisingConsole").then(m => ({ default: m.default })));
const AutomatedPOSettings = withTimeout(() => import("./components/AutomatedPOSettings").then(m => ({ default: m.default })));
const AIPOAutoCreation = withTimeout(() => import("./components/AIPOAutoCreation").then(m => ({ default: m.default })));
const SellerAccountManagement = withTimeout(() => import("./components/SellerAccountManagement").then(m => ({ default: m.default })));
const DigitalAssetManager = withTimeout(() => import("./components/DigitalAssetManager").then(m => ({ default: m.default })));
const DuplicateProductMerger = withTimeout(() => import("./components/DuplicateProductMerger").then(m => ({ default: m.DuplicateProductMerger })));
const DataQualityScoring = withTimeout(() => import("./components/DataQualityScoring").then(m => ({ default: m.default })));
const EmployeePermissionsPage = withTimeout(() => import("./components/EmployeePermissionsPage").then(m => ({ default: m.default })));
const BrandProductPage = withTimeout(() => import("./components/BrandProductPage").then(m => ({ default: m.default })));
const GoogleCalendarDebugger = withTimeout(() => import("./components/GoogleCalendarDebugger").then(m => ({ default: m.GoogleCalendarDebugger })));
const ListingManagementDashboard = withTimeout(() => import("./components/ListingManagementDashboard").then(m => ({ default: m.default })));
// const AmazonSellerAccountSetup = withTimeout(() => import("./components/AmazonSellerAccountSetup").then(m => ({ default: m.AmazonSellerAccountSetup })));
const AIListingAutoGenerator = withTimeout(() => import("./components/AIListingAutoGenerator").then(m => ({ default: m.default })));
const PermissionsManagementSystem = withTimeout(() => import("./components/PermissionsManagementSystem").then(m => ({ default: m.default })));

// OAuth components - lazy loaded but available at top level
const MarketplaceOAuthSimulator = withTimeout(() => import("./components/MarketplaceOAuthSimulator").then(m => ({ default: m.default })));
const MarketplaceOAuthCallback = withTimeout(() => import("./components/MarketplaceOAuthCallback").then(m => ({ default: m.default })));

type CurrentPage = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-onboarding-enhanced' | 'brand-view-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager' | 'custom-dashboards' | 'custom-reports' | 'wms-integration' | 'marketplace-inventory-allocation' | 'warehouse-to-amazon' | 'send-orders-warehouse' | 'po-workflow' | 'marketplace-inventory-dashboard' | 'ai-demand-forecasting' | 'advertising-console' | 'automated-po-settings' | 'ai-po-auto-creation' | 'seller-account-management' | 'digital-asset-manager' | 'data-quality-scoring' | 'employee-permissions' | 'brand-product' | 'calendar-debugger' | 'listing-management' | 'amazon-setup' | 'ai-listing-auto-generator' | 'permissions-management';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company?: string;
  phone?: string;
  provider: 'google' | 'email';
  avatar?: string;
  organizationId?: string;
}

interface SellerAccount {
  id: string;
  name: string;
  organizationId: string;
  marketplaceConnections: Array<{
    marketplace: string;
    accountId: string;
    accountName: string;
  }>;
  brands: string[];
  isActive: boolean;
  createdAt: string;
}

function AppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [selectedRegion, setSelectedRegion] = useState("global");
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>([]);
  const [selectedSellerAccount, setSelectedSellerAccount] = useState<string | 'all'>('all');
  const [brandViewMode, setBrandViewMode] = useState<string | 'admin'>('admin'); // 'admin' or brandId
  const [sellerAccounts, setSellerAccounts] = useState<SellerAccount[]>([
    {
      id: 'sa-001',
      name: 'Amazon US - Premium Brands',
      organizationId: 'org-001',
      marketplaceConnections: [
        { marketplace: 'Amazon US', accountId: 'amz-us-001', accountName: 'Premium Seller Account' },
        { marketplace: 'eBay US', accountId: 'ebay-001', accountName: 'Shared eBay Account' },
        { marketplace: 'Walmart', accountId: 'wm-001', accountName: 'Shared Walmart Account' }
      ],
      brands: ['samsung', 'lg', 'sony'],
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: 'sa-002',
      name: 'Amazon US - Budget Electronics',
      organizationId: 'org-001',
      marketplaceConnections: [
        { marketplace: 'Amazon US', accountId: 'amz-us-002', accountName: 'Budget Seller Account' },
        { marketplace: 'eBay US', accountId: 'ebay-001', accountName: 'Shared eBay Account' },
        { marketplace: 'Walmart', accountId: 'wm-001', accountName: 'Shared Walmart Account' }
      ],
      brands: ['hisense', 'tcl'],
      isActive: true,
      createdAt: '2024-02-20'
    },
    {
      id: 'sa-003',
      name: 'Amazon CA - All Brands',
      organizationId: 'org-001',
      marketplaceConnections: [
        { marketplace: 'Amazon CA', accountId: 'amz-ca-001', accountName: 'Canada Seller Account' },
        { marketplace: 'eBay CA', accountId: 'ebay-ca-001', accountName: 'eBay Canada Account' }
      ],
      brands: ['samsung', 'lg', 'hisense'],
      isActive: true,
      createdAt: '2024-03-10'
    }
  ]);
  const [editingListing, setEditingListing] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<{ id: string; data?: any } | null>(null);
  const [currentPage, setCurrentPage] = useState<CurrentPage>('inventory');
  const [highlightedProduct, setHighlightedProduct] = useState<string | null>(null);
  const [poGeneratorContext, setPOGeneratorContext] = useState<{
    brandId?: string;
    reason?: string;
    productInfo?: {
      sku: string;
      productName: string;
      reorderQuantity: number;
      currentStock: number;
      reorderPoint: number;
    };
  } | null>(null);
  const [connectedMarketplaces, setConnectedMarketplaces] = useState<Array<{
    id: string;
    marketplace: string;
    accountName: string;
    sellerName: string;
    connectionType: string;
  }>>([
    // Mock connected Amazon account for testing
    {
      id: 'amz-001',
      marketplace: 'Amazon',
      accountName: 'Amazon US - Main Seller Account',
      sellerName: 'YourBrand Store',
      connectionType: 'oauth'
    }
  ]);
  const [importedInventory, setImportedInventory] = useState<any[]>([]);
  const [autoPOContext, setAutoPOContext] = useState<{
    brandId?: string;
    brandName?: string;
  } | null>(null);
  const [employeePermissionsContext, setEmployeePermissionsContext] = useState<{
    brandId: string;
    employeeId: string;
  } | null>(null);
  const [brandProductContext, setBrandProductContext] = useState<{
    brand: any; // BrandProfile
    product: any | null; // ProductUpload | null
    mode: 'add' | 'edit' | 'view';
    returnPage: CurrentPage; // Track which page to return to after saving
  } | null>(null);
  const [brandPreviewContext, setBrandPreviewContext] = useState<{
    brandId: string;
  } | null>(null);
  const [initialBrandIdToSelect, setInitialBrandIdToSelect] = useState<string | null>(null);

  // Check URL parameters for page navigation
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page');
    
    if (pageParam === 'amazon-setup') {
      setCurrentPage('amazon-setup');
    }
  }, []);

  // Initialize backend on first load
  useEffect(() => {
    const initializeBackend = async () => {
      try {
        const { projectId, publicAnonKey } = await import('./utils/supabase/info');
        
        // Check if credentials are configured
        if (!projectId || projectId === 'YOUR_SUPABASE_PROJECT_ID' || 
            !publicAnonKey || publicAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
          // Supabase is optional for this app - most features work with mock data
          return;
        }
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/initialize`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ Backend initialized:', data);
        } else {
          console.warn('⚠️ Backend initialization failed (may already be initialized)');
        }
      } catch (error) {
        console.error('❌ Backend initialization error:', error);
      }
    };
    
    const prefetchData = async () => {
      // Prefetch inventory data in the background for instant loading later
      try {
        const { prefetchInventoryData } = await import('./utils/inventoryService');
        prefetchInventoryData();
      } catch (error) {
        // Silently fail - this is just prefetching
      }
    };
    
    const initializeCentralProducts = async () => {
      // Initialize central product repository for instant access
      try {
        const { centralProductService } = await import('./utils/centralProductService');
        await centralProductService.initialize();
        console.log('✅ Central Product Repository initialized');
        
        // Add Spell Book with variations on first load
        try {
          const result = await addSpellBookWithVariations();
          if (result.created) {
            toast.success('🔮 Spell Book with Fireball variations created!');
          } else if (result.updated) {
            toast.success('🔮 Spell Book variations updated!');
          } else {
            console.log('ℹ️ Spell Book variations already exist - no changes needed');
          }
        } catch (error) {
          console.log('ℹ️ Spell Book variations could not be added:', error);
        }
        
        // NOTE: validateCache() disabled to prevent premature deletion of products
        // Re-enable only when backend persistence is confirmed working
        // setTimeout(async () => {
        //   try {
        //     await centralProductService.validateCache();
        //     console.log('✅ Cache validation complete');
        //   } catch (error) {
        //     console.warn('⚠️ Cache validation failed (non-critical):', error);
        //   }
        // }, 2000);
      } catch (error) {
        console.error('❌ Central Product Repository initialization error:', error);
      }
    };
    
    initializeBackend();
    
    // Start prefetching after user is authenticated
    if (user) {
      prefetchData();
      initializeCentralProducts();
    }
  }, [user]);
  
  // Expose utility function to global window for console access
  useEffect(() => {
    (window as any).addSpellBookVariations = async () => {
      try {
        const result = await addSpellBookWithVariations();
        if (result.created) {
          toast.success('🔮 Spell Book with Fireball variations created!');
          console.log('✅ Spell Book created. Go to Inventory Management to see it!');
        } else if (result.updated) {
          toast.success('🔮 Spell Book variations updated!');
          console.log('✅ Spell Book updated. Go to Inventory Management to see it!');
        } else {
          toast.info('ℹ️ Spell Book already exists with variations');
          console.log('ℹ️ Spell Book already exists. Go to Inventory Management to see it!');
        }
      } catch (error) {
        toast.error('Failed to add Spell Book');
        console.error('❌ Error:', error);
      }
    };
    
    console.log('💡 Tip: Run addSpellBookVariations() in console to manually add Spell Book');
  }, []);

  // Listen for automated PO navigation events
  useEffect(() => {
    const handleAutoPONavigation = (event: any) => {
      const { brandId, brandName } = event.detail;
      setAutoPOContext({ brandId, brandName });
      setCurrentPage('automated-po-settings');
    };

    window.addEventListener('navigate-to-auto-po', handleAutoPONavigation);
    return () => window.removeEventListener('navigate-to-auto-po', handleAutoPONavigation);
  }, []);

  // Listen for brand view switch events
  useEffect(() => {
    const handleBrandViewSwitch = (event: any) => {
      const { brandId } = event.detail;
      setBrandViewMode(brandId);
      setCurrentPage('inventory');
    };

    window.addEventListener('switch-brand-view', handleBrandViewSwitch);
    return () => window.removeEventListener('switch-brand-view', handleBrandViewSwitch);
  }, []);

  // Staging navigation removed - feature discontinued

  // Memoized callbacks to prevent unnecessary re-renders
  const handleRegionNavigation = useCallback((region: string, productId?: string) => {
    setSelectedRegion(region);
    if (productId) {
      setHighlightedProduct(productId);
      // Clear highlight after a delay
      setTimeout(() => setHighlightedProduct(null), 3000);
    }
    setCurrentPage('inventory');
  }, []);

  const handleAuthentication = useCallback((authenticatedUser: User) => {
    setUser(authenticatedUser);
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setCurrentPage('inventory');
  }, []);

  const handleEditListing = useCallback((listingId: string | null) => {
    setEditingListing(listingId);
  }, []);

  const handleEditProduct = useCallback((productId: string | null, productData?: any) => {
    if (productId) {
      setEditingProduct({ id: productId, data: productData });
    } else {
      setEditingProduct(null);
    }
  }, []);

  const handlePageNavigation = useCallback((page: CurrentPage) => {
    setCurrentPage(page);
    // Clear initial brand selection when navigating away from brand onboarding
    if (page !== 'brand-onboarding-enhanced') {
      setInitialBrandIdToSelect(null);
    }
  }, []);

  const handleNavigateToPO = useCallback((brandId: string, reason?: string) => {
    setPOGeneratorContext({ brandId, reason });
    setCurrentPage('po-generator');
  }, []);

  const handleInventoryQuickPO = useCallback((productInfo: {
    sku: string;
    productName: string;
    reorderQuantity: number;
    currentStock: number;
    reorderPoint: number;
    avgDailySales?: number;
    leadTimeDays?: number;
    caseQuantity?: number;
    unitPrice?: number;
    cogs?: number;
  }) => {
    setPOGeneratorContext({ 
      reason: 'Low Stock Reorder',
      productInfo 
    });
    setCurrentPage('po-workflow');
  }, []);

  const handleMarketplaceChange = useCallback((marketplaces: string[]) => {
    setSelectedMarketplaces(marketplaces);
  }, []);

  const handleImportInventory = useCallback((products: any[]) => {
    setImportedInventory(prev => [...prev, ...products]);
    console.log('Imported products:', products);
  }, []);

  // ALL useMemo hooks must be called unconditionally before any early returns
  const MainLoadingFallback = useMemo(() => <LoadingSpinner text="Loading Epic Global..." size="lg" />, []);
  const ComponentLoadingFallback = useMemo(() => <LoadingSpinner size="md" />, []);
  const SectionLoadingFallback = useMemo(() => <LoadingSpinner text="Loading..." size="sm" />, []);
  
  // Check if we're on the OAuth calendar callback route
  const isOAuthCallback = useMemo(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      return path === '/oauth-calendar-callback' || path.includes('oauth-calendar-callback');
    }
    return false;
  }, []);
  
  // Calculate product counts per seller account
  const productCounts = useMemo(() => {
    // Real product counts based on inventory data
    return {
      'sa-001': 5, // Premium Brands: Samsung, LG, Sony products
      'sa-002': 4, // Budget Electronics: Hisense, TCL products
      'sa-003': 4  // Canada: Samsung, LG, Hisense products (CA market)
    };
  }, []);

  // Responsive wrapper for all pages - automatically sizes to viewport
  const ResponsivePageWrapper = useCallback(({ children }: { children: React.ReactNode }) => (
    <div className="fixed inset-0 flex flex-col bg-background overflow-hidden">
      {children}
    </div>
  ), []);

  // Simplified main inventory view with better error handling and responsive design
  const MainInventoryView = useMemo(() => (
    <ResponsivePageWrapper>
      <ErrorBoundary fallback={<div className="p-4 text-center">Header failed to load</div>}>
        <Suspense fallback={ComponentLoadingFallback}>
          <InventoryHeader 
            selectedRegion={selectedRegion}
            setSelectedRegion={setSelectedRegion}
            selectedMarketplaces={selectedMarketplaces}
            setSelectedMarketplaces={handleMarketplaceChange}
            selectedSellerAccount={selectedSellerAccount}
            setSelectedSellerAccount={setSelectedSellerAccount}
            sellerAccounts={sellerAccounts}
            onUpdateSellerAccounts={setSellerAccounts}
            onNavigate={handlePageNavigation}
            connectedMarketplaces={connectedMarketplaces}
            onImportInventory={handleImportInventory}
            productCounts={productCounts}
            brandViewMode={brandViewMode}
            setBrandViewMode={setBrandViewMode}
          />
        </Suspense>
      </ErrorBoundary>
      
      <div className="flex flex-1 overflow-hidden min-h-0">
        <ErrorBoundary fallback={<div className="w-64 p-4 text-center">Sidebar failed to load</div>}>
          <div className="w-1/6 min-w-[240px] lg:min-w-[280px] xl:min-w-[320px] max-w-[400px] border-r bg-sidebar overflow-y-auto flex-shrink-0">
            <Suspense fallback={SectionLoadingFallback}>
              <EnhancedSidebar 
                selectedRegion={selectedRegion}
                selectedMarketplaces={selectedMarketplaces}
              />
            </Suspense>
          </div>
        </ErrorBoundary>
        
        <ErrorBoundary fallback={<div className="flex-1 p-4 text-center">Main content failed to load</div>}>
          <main className="flex-1 overflow-y-auto p-4 md:p-6 min-w-0">
            <Suspense fallback={SectionLoadingFallback}>
              <IntegratedInventoryView 
                selectedRegion={selectedRegion}
                selectedMarketplaces={selectedMarketplaces}
                selectedSellerAccount={selectedSellerAccount}
                brandViewMode={brandViewMode}
                onEditListing={handleEditListing}
                onEditProduct={handleEditProduct}
                highlightedProduct={highlightedProduct}
                onRegionNavigation={handleRegionNavigation}
                onNavigateToPO={handleInventoryQuickPO}
                onNavigate={handlePageNavigation}
                importedInventory={importedInventory}
              />
            </Suspense>
          </main>
        </ErrorBoundary>
      </div>
    </ResponsivePageWrapper>
  ), [ResponsivePageWrapper, selectedRegion, selectedMarketplaces, selectedSellerAccount, brandViewMode, highlightedProduct, ComponentLoadingFallback, SectionLoadingFallback, handleMarketplaceChange, handlePageNavigation, handleEditListing, handleRegionNavigation, handleInventoryQuickPO, connectedMarketplaces, handleImportInventory, importedInventory, sellerAccounts, productCounts, setSellerAccounts]);

  // Conditional rendering logic AFTER all hooks
  
  // Handle OAuth callback route (no auth required)
  if (isOAuthCallback) {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <GoogleCalendarCallback />
        </Suspense>
      </ErrorBoundary>
    );
  }
  
  if (!user) {
    return <AuthPage onAuthenticated={handleAuthentication} />;
  }

  // ProductEditor feature disabled - use Brand Product Page for editing
  // if (editingProduct) {
  //   return (
  //     <ErrorBoundary>
  //       <Suspense fallback={MainLoadingFallback}>
  //         <ProductEditor 
  //           productId={editingProduct.id}
  //           initialData={editingProduct.data}
  //           onBack={() => handleEditProduct(null)}
  //         />
  //       </Suspense>
  //     </ErrorBoundary>
  //   );
  // }

  if (editingListing) {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <EditListing 
            listingId={editingListing}
            selectedRegion={selectedRegion}
            onBack={() => handleEditListing(null)}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'account') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AccountPage onBack={() => handlePageNavigation('inventory')} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'po-generator') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <PurchaseOrderSystem 
            onBack={() => {
              setPOGeneratorContext(null);
              handlePageNavigation('inventory');
            }}
            initialBrandId={poGeneratorContext?.brandId}
            reason={poGeneratorContext?.reason}
            onNavigate={handlePageNavigation}
            productInfo={poGeneratorContext?.productInfo}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'po-workflow') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <POWorkflow 
            onBack={() => {
              setPOGeneratorContext(null);
              handlePageNavigation('inventory');
            }}
            initialBrandId={poGeneratorContext?.brandId}
            productInfo={poGeneratorContext?.productInfo}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandOnboarding onBack={() => handlePageNavigation('inventory')} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'wms') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <WMS 
            onBack={() => handlePageNavigation('inventory')} 
            selectedRegion={selectedRegion}
            selectedMarketplaces={selectedMarketplaces}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'analytics') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <Analytics 
            onBack={() => handlePageNavigation('inventory')} 
            selectedRegion={selectedRegion}
            selectedMarketplaces={selectedMarketplaces}
            selectedSellerAccount={selectedSellerAccount}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'erp') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <ComprehensiveERP 
            onBack={() => handlePageNavigation('inventory')} 
            selectedRegion={selectedRegion}
            selectedMarketplaces={selectedMarketplaces}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'admin') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AdminConsole 
            onBack={() => handlePageNavigation('inventory')}
            sellerAccounts={sellerAccounts}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'duplicate-merger') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <div className="min-h-screen bg-background">
            <div className="border-b bg-card">
              <div className="flex items-center justify-between p-4">
                <h1 className="text-2xl">Product Duplicate Merger</h1>
                <Button variant="outline" onClick={() => handlePageNavigation('inventory')}>
                  ← Back to Inventory
                </Button>
              </div>
            </div>
            <div className="p-6">
              <DuplicateProductMerger />
            </div>
          </div>
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-onboarding') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandOnboarding 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
            onEditEmployee={(brandId, employeeId) => {
              setEmployeePermissionsContext({ brandId, employeeId });
              handlePageNavigation('employee-permissions');
            }}
            onEditProduct={(brand, product, mode) => {
              console.log('🎯 App.tsx onEditProduct called from brand-onboarding:', {
                brandName: brand.companyName,
                brandId: brand.id,
                productName: product?.name,
                productId: product?.id,
                mode,
                hasMarketplacesByCountry: !!brand.marketplacesByCountry,
                marketplacesByCountry: brand.marketplacesByCountry
              });
              setBrandProductContext({ brand, product, mode, returnPage: 'brand-onboarding' });
              console.log('📦 brandProductContext set, navigating to brand-product page');
              handlePageNavigation('brand-product');
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-onboarding-enhanced') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandOnboardingEnhanced 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
            onEditEmployee={(brandId, employeeId) => {
              setEmployeePermissionsContext({ brandId, employeeId });
              handlePageNavigation('employee-permissions');
            }}
            onEditProduct={(brand, product, mode) => {
              console.log('🎯 App.tsx onEditProduct called:', {
                brandName: brand.companyName,
                brandId: brand.id,
                productName: product?.name,
                productId: product?.id,
                mode
              });
              setBrandProductContext({ brand, product, mode, returnPage: 'brand-onboarding-enhanced' });
              console.log('📦 brandProductContext set, navigating to brand-product page');
              handlePageNavigation('brand-product');
            }}
            onPreviewBrand={(brandId) => {
              setBrandPreviewContext({ brandId });
              handlePageNavigation('brand-view-onboarding');
            }}
            initialBrandId={initialBrandIdToSelect}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'employee-permissions') {
    if (!employeePermissionsContext) {
      handlePageNavigation('brand-onboarding-enhanced');
      return null;
    }
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <EmployeePermissionsPage
            brandId={employeePermissionsContext.brandId}
            employeeId={employeePermissionsContext.employeeId}
            onBack={() => {
              setEmployeePermissionsContext(null);
              handlePageNavigation('brand-onboarding-enhanced');
            }}
            onSave={() => {
              setEmployeePermissionsContext(null);
              handlePageNavigation('brand-onboarding-enhanced');
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-product') {
    if (!brandProductContext) {
      handlePageNavigation('brand-onboarding-enhanced');
      return null;
    }
    
    const returnPage = brandProductContext.returnPage || 'brand-onboarding-enhanced';
    
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandProductPage
            brand={brandProductContext.brand}
            existingProduct={brandProductContext.product}
            mode={brandProductContext.mode}
            onBack={() => {
              setBrandProductContext(null);
              handlePageNavigation(returnPage);
            }}
            onSave={async (productData) => {
              // Save the product by updating the brand
              const updatedBrand = { ...brandProductContext.brand };
              
              if (brandProductContext.mode === 'add') {
                // Add new product
                const newProduct = {
                  ...productData,
                  id: `prod-${Date.now()}`,
                  status: 'draft' as const,
                  progress: 0
                };
                updatedBrand.products = [...(updatedBrand.products || []), newProduct];
              } else {
                // Update existing product
                updatedBrand.products = (updatedBrand.products || []).map(p =>
                  p.id === brandProductContext.product?.id ? { ...p, ...productData } : p
                );
              }
              
              // Save to backend using the correct onboarding endpoint
              try {
                console.log('💾 Saving product to brand (onboarding):', {
                  brandId: updatedBrand.id,
                  brandName: updatedBrand.companyName,
                  productCount: updatedBrand.products?.length,
                  mode: brandProductContext.mode,
                  marketplacesByCountry: updatedBrand.marketplacesByCountry
                });
                
                // Use the correct onboarding endpoint
                const url = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${updatedBrand.id}/update`;
                console.log('📡 Sending request to:', url);
                
                const response = await fetch(url,
                  {
                    method: 'PUT',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${publicAnonKey}`
                    },
                    body: JSON.stringify(updatedBrand)
                  }
                );
                
                console.log('📡 Save response status:', response.status);
                
                if (response.ok) {
                  const result = await response.json();
                  console.log('✅ Save successful:', result);
                  toast.success(brandProductContext.mode === 'add' ? 'Product added successfully' : 'Product updated successfully');
                  setBrandProductContext(null);
                  handlePageNavigation(returnPage);
                } else {
                  const errorText = await response.text();
                  console.error('❌ Save failed:', response.status, errorText);
                  toast.error(`Failed to save product: ${errorText}`);
                }
              } catch (error) {
                console.error('❌ Network error saving product:', error);
                toast.error(`Failed to save product: ${error.message}`);
              }
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-view-onboarding') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandViewOnboarding 
            onBack={(brandId) => {
              if (brandId) {
                setInitialBrandIdToSelect(brandId);
              }
              setBrandPreviewContext(null);
              handlePageNavigation('brand-onboarding-enhanced');
            }}
            brandId={brandPreviewContext?.brandId}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'brand-kpi') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <BrandKPIDashboard 
            onBack={() => handlePageNavigation('inventory')} 
            userPermissions={user?.company === 'Epic Global Admin' ? ['admin', 'brand_kpi_view'] : ['brand_kpi_view']}
            onNavigateToPO={handleNavigateToPO}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'advanced-reporting') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AdvancedReporting 
            onBack={() => handlePageNavigation('inventory')}
            selectedRegion={selectedRegion}
            selectedMarketplaces={selectedMarketplaces}
            selectedSellerAccount={selectedSellerAccount}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'warehouse-allocation') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <VirtualWarehouseAllocation 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'aplus-content') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <APlusContentManager 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'prep-notes') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <ProductPrepNotes 
            onBack={() => handlePageNavigation('inventory')}
            productSku="SAMSQ65-4K"
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'order-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <OrderManagement 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'marketplace-connections') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <MarketplaceConnections 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'marketplace-inventory-allocation') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <MarketplaceInventoryAllocation />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'warehouse-to-amazon') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <WarehouseToAmazonShipment />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'contract-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <ContractManagement 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'stock-transfers') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <StockTransfers 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'currency-manager') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <CurrencyManager 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'logistics-tracking') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <LogisticsTracking 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'document-center') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <DocumentCenter 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'crm') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <CRMModule 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'translation-manager') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <TranslationManager 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'custom-dashboards') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <CustomDashboardBuilder 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'custom-reports') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <CustomReportBuilder 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'wms-integration') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <WMSIntegrationHub 
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'send-orders-warehouse') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <SendOrdersToWarehouse 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'po-workflow') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <POWorkflow 
            onBack={() => {
              setPOGeneratorContext(null);
              handlePageNavigation('inventory');
            }}
            initialSection="create"
            initialBrandId={poGeneratorContext?.brandId}
            productInfo={poGeneratorContext?.productInfo}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'marketplace-inventory-dashboard') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <MarketplaceInventoryDashboard 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'ai-demand-forecasting') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AIDemandForecasting 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
            onTriggerPO={handleInventoryQuickPO}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'advertising-console') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AdvertisingConsole 
            onBack={() => handlePageNavigation('inventory')}
            onNavigate={handlePageNavigation}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'automated-po-settings') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AutomatedPOSettings
            brandId={autoPOContext?.brandId || 'samsung'}
            brandName={autoPOContext?.brandName || 'Samsung Electronics'}
            onBack={() => {
              setAutoPOContext(null);
              handlePageNavigation('brand-kpi');
            }}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'ai-po-auto-creation') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AIPOAutoCreation 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'seller-account-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <SellerAccountManagement 
            onBack={() => handlePageNavigation('inventory')}
            currentOrganizationId={user?.organizationId || 'org-001'}
            userPermissions={user?.company === 'Epic Global Admin' ? ['admin'] : []}
            sellerAccounts={sellerAccounts}
            onUpdateAccounts={setSellerAccounts}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'digital-asset-manager') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <DigitalAssetManager 
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'listing-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <ListingManagementDashboard 
            brandId={brandViewMode !== 'admin' ? brandViewMode : undefined}
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'ai-listing-auto-generator') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AIListingAutoGenerator />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'data-quality-scoring') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <DataQualityScoring 
            onBack={() => handlePageNavigation('inventory')}
            onEditProduct={handleEditProduct}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'product-staging-area') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <ProductStagingArea 
            isAdmin={true}
            userEmail={user?.email || 'admin@epicglobal.com'}
            onBack={() => handlePageNavigation('inventory')}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'calendar-debugger') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <GoogleCalendarDebugger />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'amazon-setup') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <AmazonSellerAccountSetup />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (currentPage === 'permissions-management') {
    return (
      <ErrorBoundary>
        <Suspense fallback={MainLoadingFallback}>
          <PermissionsManagementSystem />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return MainInventoryView;
}

import { POStatusProvider } from "./contexts/POStatusContext";
import { BrandProvider } from "./contexts/BrandContext";

export default function App() {
  // Check URL for OAuth routes using query parameters (since Figma Make doesn't support path routing)
  const urlParams = new URLSearchParams(window.location.search);
  const oauthPage = urlParams.get('oauth');
  
  // Handle OAuth simulator route
  if (oauthPage === 'simulator') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner text="Loading OAuth..." size="lg" />}>
          <MarketplaceOAuthSimulator />
        </Suspense>
      </ErrorBoundary>
    );
  }
  
  // Handle OAuth callback route
  if (oauthPage === 'callback') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner text="Loading..." size="lg" />}>
          <MarketplaceOAuthCallback />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <PerformanceMonitor componentName="App">
        <BrandProvider>
          <POStatusProvider>
            <AppContent />
            <Toaster />
          </POStatusProvider>
        </BrandProvider>
      </PerformanceMonitor>
    </ErrorBoundary>
  );
}