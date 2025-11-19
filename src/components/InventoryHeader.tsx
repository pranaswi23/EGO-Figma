import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuCheckboxItem } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Search, Bell, Settings, User, ChevronDown, Plus, Filter, Download, Upload, Globe, Store, LayoutGrid, Eye, Shield, Network, PackagePlus } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { exportAmazonFlatFileCSV } from "../utils/amazonFlatFileExport";
import AmazonInventoryImport from "./AmazonInventoryImport";
import { SellerAccountSelector, SellerAccount } from "./SellerAccountSelector";
import { loadLiveBrands } from "../utils/inventoryService";
import epicLogo from 'figma:asset/e87ee834c8d065935e9e5ff9300bf9df61f59ce9.png';
import { toast } from "react-toastify";
import { useBrand } from "../contexts/BrandContext";
import BrandAwarenessWidget from "./BrandAwarenessWidget";

interface InventoryHeaderProps {
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
  selectedMarketplaces: string[];
  setSelectedMarketplaces: (marketplaces: string[]) => void;
  selectedSellerAccount: string | 'all';
  setSelectedSellerAccount: (accountId: string | 'all') => void;
  sellerAccounts: SellerAccount[];
  onUpdateSellerAccounts?: (accounts: SellerAccount[]) => void;
  onNavigate: (page: 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-onboarding-enhanced' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager' | 'custom-dashboards' | 'custom-reports' | 'wms-integration' | 'send-orders-warehouse' | 'marketplace-inventory-dashboard' | 'ai-demand-forecasting' | 'advertising-console' | 'ai-po-auto-creation' | 'seller-account-management' | 'listing-management' | 'digital-asset-manager' | 'data-quality-scoring' | 'ai-listing-auto-generator' | 'duplicate-merger') => void;
  connectedMarketplaces?: Array<{
    id: string;
    marketplace: string;
    accountName: string;
    sellerName: string;
    connectionType: string;
  }>;
  onImportInventory?: (products: any[]) => void;
  productCounts?: Record<string, number>;
  brandViewMode?: string | 'admin';
  setBrandViewMode?: (mode: string | 'admin') => void;
}

const MARKETPLACES = [
  'Amazon', 'Walmart', 'eBay', 'TikTok', 'Rakuten', 'Lazada', 'Shopee', 'JD', 'Coupang', 'Coupang Wing'
];

export function InventoryHeader({ selectedRegion, setSelectedRegion, selectedMarketplaces, setSelectedMarketplaces, selectedSellerAccount, setSelectedSellerAccount, sellerAccounts, onUpdateSellerAccounts, onNavigate, connectedMarketplaces = [], onImportInventory, productCounts = {}, brandViewMode = 'admin', setBrandViewMode }: InventoryHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [brands, setBrands] = useState<any[]>([]);
  
  // Load brands for brand view switcher
  useEffect(() => {
    const fetchBrands = async () => {
      const liveBrands = await loadLiveBrands();
      setBrands(liveBrands);
    };
    fetchBrands();
  }, []);

  const handleMarketplaceToggle = (marketplace: string) => {
    setSelectedMarketplaces(
      selectedMarketplaces.includes(marketplace)
        ? selectedMarketplaces.filter(m => m !== marketplace)
        : [...selectedMarketplaces, marketplace]
    );
  };

  const exportToCSV = () => {
    // Comprehensive inventory data with all product details for Amazon flat file export
    const inventoryData = [
      {
        sku: 'SAMSQ65-4K',
        title: '65" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
        brand: 'Samsung',
        price: 799.99,
        quantity: 5,
        condition: 'New',
        status: 'Available',
        description: 'Premium 65-inch 4K UHD Smart TV with Quantum Processor, built-in WiFi and Alexa voice control',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1674027392842-29f8354e236c?w=400',
        bulletPoints: [
          '65-inch 4K UHD display',
          'Quantum processor for enhanced picture quality',
          'Built-in WiFi and Smart TV features',
          'Alexa voice control compatible',
          'Multiple HDMI and USB ports'
        ],
        manufacturer: 'Samsung Electronics',
        countryOfOrigin: 'South Korea',
        weight: '55.1',
        weightUnit: 'pounds',
        length: '57.3',
        width: '3.9',
        height: '32.9',
        dimensionUnit: 'inches',
        upc: '887276498737',
        modelNumber: 'QN65Q80CAFXZA'
      },
      {
        sku: 'WBH-PREM-001',
        title: 'Wireless Bluetooth Headphones Premium Sound Quality',
        brand: 'AudioTech',
        price: 199.99,
        quantity: 12,
        condition: 'New',
        status: 'Available',
        description: 'Premium wireless Bluetooth headphones with superior sound quality, noise cancellation, and long battery life',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        bulletPoints: [
          'Active noise cancellation',
          '30-hour battery life',
          'Premium sound quality with deep bass',
          'Comfortable over-ear design',
          'Bluetooth 5.0 connectivity'
        ],
        manufacturer: 'AudioTech Inc',
        countryOfOrigin: 'China',
        weight: '0.6',
        weightUnit: 'pounds',
        length: '7.5',
        width: '3.5',
        height: '8.5',
        dimensionUnit: 'inches',
        batteriesIncluded: 'yes',
        usesBatteries: 'yes',
        batteryType: 'Lithium Ion',
        numberOfBatteries: '1',
        upc: '842776104991'
      },
      {
        sku: 'SPC-IP15P-001',
        title: 'Smartphone Case Protective Clear Cover iPhone 15 Pro',
        brand: 'CaseGuard',
        price: 24.99,
        quantity: 250,
        condition: 'New',
        status: 'Available',
        description: 'Crystal clear protective case designed specifically for iPhone 15 Pro with military-grade drop protection',
        category: 'Cell Phone Accessories',
        image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400',
        bulletPoints: [
          'Compatible with iPhone 15 Pro',
          'Military-grade drop protection',
          'Crystal clear design',
          'Scratch-resistant coating',
          'Wireless charging compatible'
        ],
        manufacturer: 'CaseGuard Ltd',
        countryOfOrigin: 'United States',
        weight: '0.1',
        weightUnit: 'pounds',
        length: '6.5',
        width: '0.3',
        height: '3.2',
        dimensionUnit: 'inches',
        upc: '842776105097'
      },
      {
        sku: 'GMK-RGB-W001',
        title: 'Gaming Mechanical Keyboard RGB Backlit Wireless',
        brand: 'GamePro',
        price: 129.99,
        quantity: 45,
        condition: 'New',
        status: 'Available',
        description: 'Professional gaming mechanical keyboard with RGB backlighting, wireless connectivity, and customizable keys',
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400',
        bulletPoints: [
          'Mechanical switches for tactile feedback',
          'RGB backlighting with 16.8M colors',
          'Wireless and wired connectivity',
          'Programmable macro keys',
          'Anti-ghosting technology'
        ],
        manufacturer: 'GamePro Technologies',
        countryOfOrigin: 'Taiwan',
        weight: '2.5',
        weightUnit: 'pounds',
        length: '17.5',
        width: '5.2',
        height: '1.5',
        dimensionUnit: 'inches',
        batteriesIncluded: 'yes',
        usesBatteries: 'yes',
        batteryType: 'Lithium Ion',
        numberOfBatteries: '1',
        upc: '842776105103'
      },
      {
        sku: 'FTW-HM-001',
        title: 'Fitness Tracker Smart Watch Health Monitor',
        brand: 'FitLife',
        price: 89.99,
        quantity: 0,
        condition: 'New',
        status: 'Out of stock',
        description: 'Advanced fitness tracker with heart rate monitoring, sleep tracking, and multiple sport modes',
        category: 'Sports & Outdoors',
        image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400',
        bulletPoints: [
          '24/7 heart rate monitoring',
          'Sleep quality tracking',
          'Multiple sport modes',
          '7-day battery life',
          'Water-resistant design'
        ],
        manufacturer: 'FitLife Corp',
        countryOfOrigin: 'China',
        weight: '0.2',
        weightUnit: 'pounds',
        length: '1.7',
        width: '0.5',
        height: '1.5',
        dimensionUnit: 'inches',
        batteriesIncluded: 'yes',
        usesBatteries: 'yes',
        batteryType: 'Lithium Polymer',
        numberOfBatteries: '1',
        upc: '842776105110'
      }
    ];

    // Export using comprehensive Amazon flat file format with all required columns
    const filename = `amazon_flat_file_${selectedRegion}_${new Date().toISOString().split('T')[0]}.csv`;
    exportAmazonFlatFileCSV(inventoryData, filename);
  };

  // Get brand name for display
  const getBrandName = (brandId: string) => {
    const brands: Record<string, string> = {
      'samsung': 'Samsung',
      'lg': 'LG',
      'sony': 'Sony',
      'hisense': 'Hisense',
      'tcl': 'TCL'
    };
    return brands[brandId] || brandId;
  };

  return (
    <div className="border-b bg-card">
      {/* Brand View Indicator Banner */}
      {brandViewMode && brandViewMode !== 'admin' && (
        <div className="bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 px-6 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-sm text-amber-900 dark:text-amber-100">
                <strong>Brand View Active:</strong> You are viewing as <strong>{getBrandName(brandViewMode)}</strong>
              </span>
            </div>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => setBrandViewMode?.('admin')}
              className="h-6 text-xs text-amber-700 hover:text-amber-900 dark:text-amber-300"
            >
              Switch to Admin View
            </Button>
          </div>
        </div>
      )}

      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-shrink-0">
              <ImageWithFallback 
                src={epicLogo} 
                alt="Epic Global"
                className="h-7 w-7 cursor-pointer"
                onClick={() => onNavigate('inventory')}
              />
              <span 
                className="font-semibold text-sm cursor-pointer hover:text-primary"
                onClick={() => onNavigate('inventory')}
              >
                Epic Global
              </span>
            </div>
            


            <div className="flex items-center gap-2 flex-wrap">
              {/* Seller Account Selector */}
              <SellerAccountSelector
                selectedAccountId={selectedSellerAccount}
                onAccountChange={setSelectedSellerAccount}
                accounts={sellerAccounts}
                onUpdateAccounts={onUpdateSellerAccounts}
                onManageAccounts={() => onNavigate('seller-account-management')}
                showProductCount={true}
                productCounts={productCounts}
              />

              {/* Selected Brand Indicator */}
              <div className="border-l pl-2 ml-1">
                <BrandAwarenessWidget showWhenNoBrand={false} className="text-xs" />
              </div>

              {/* Brand View Mode Selector */}
              {setBrandViewMode && (
                <div className="flex items-center gap-1">
                  <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <Select value={brandViewMode} onValueChange={setBrandViewMode}>
                    <SelectTrigger className="w-[140px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Settings className="h-4 w-4" />
                          Admin View (All)
                        </div>
                      </SelectItem>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          <div className="flex items-center gap-2">
                            <Eye className="h-4 w-4" />
                            {brand.name} View
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger className="w-[110px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global</SelectItem>
                    <SelectItem value="us">US</SelectItem>
                    <SelectItem value="canada">Canada</SelectItem>
                    <SelectItem value="mexico">Mexico</SelectItem>
                    <SelectItem value="uk-eu">UK & EU</SelectItem>
                    <SelectItem value="australia">Australia</SelectItem>
                    <SelectItem value="japan">Japan</SelectItem>
                    <SelectItem value="india">India</SelectItem>
                    <SelectItem value="korea">Korea</SelectItem>
                    <SelectItem value="philippines">Philippines</SelectItem>
                    <SelectItem value="china">China</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1">
                <Store className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 text-xs">
                      Mkts ({selectedMarketplaces.length})
                      <ChevronDown className="ml-1 h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    {MARKETPLACES.map((marketplace) => (
                      <DropdownMenuCheckboxItem
                        key={marketplace}
                        checked={selectedMarketplaces.includes(marketplace)}
                        onCheckedChange={() => handleMarketplaceToggle(marketplace)}
                      >
                        {marketplace}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Right side - Search and Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="relative w-48">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Bell className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>New order notifications</DropdownMenuItem>
                <DropdownMenuItem>Inventory alerts</DropdownMenuItem>
                <DropdownMenuItem>Performance updates</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Apps/Modules Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Apps & Modules">
                  <LayoutGrid className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs text-muted-foreground">Quick Access</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('inventory')}>🏠 Home / Inventory</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('brand-onboarding')}>Brand Onboarding</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('brand-kpi')}>Brand KPI Dashboard</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('order-management')}>Order Management</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('po-generator')}>PO Generator</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('ai-po-auto-creation')}>🤖 AI P.O. Auto-Creation</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('stock-transfers')}>Stock Transfers</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('wms')}>Warehouse Management</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('wms-integration')}>WMS Integration Hub</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('warehouse-allocation')}>Virtual Warehouse Allocation</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('send-orders-warehouse')}>Send Orders to Warehouse</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('logistics-tracking')}>Logistics & Shipment Tracking</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('marketplace-connections')}>Marketplace Connections</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('marketplace-inventory-dashboard')}>Marketplace Inventory Dashboard</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('listing-management')}>🤖 AI Listing Management</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('ai-listing-auto-generator')}>✨ AI Listing Auto-Generator</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('ai-demand-forecasting')}>🤖 AI Demand Forecasting</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('advertising-console')}>📢 Advertising Console</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('aplus-content')}>A+ Content Manager</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('translation-manager')}>Translation Manager</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('prep-notes')}>Product Prep Notes</DropdownMenuItem>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5 text-xs text-muted-foreground">🎯 PIM & Quality</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('digital-asset-manager')}>📸 Digital Asset Manager</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('data-quality-scoring')}>⭐ Data Quality Scoring</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('analytics')}>Analytics Dashboard</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('advanced-reporting')}>Advanced Reporting</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('custom-dashboards')}>Custom Dashboards</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('custom-reports')}>Custom Report Builder</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('crm')}>Customer Relationship Management</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('erp')}>Enterprise Resource Planning</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('currency-manager')}>Multi-Currency Manager</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('contract-management')}>Contract Management</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('document-center')}>Document Center</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('admin')}>Admin Console</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('permissions-management')}>Permissions Management</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Settings Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Settings">
                  <Settings className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs text-muted-foreground">Settings</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('account')}>Account Settings</DropdownMenuItem>
                <DropdownMenuItem>Preferences</DropdownMenuItem>
                <DropdownMenuItem>Notification Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('data-quality-scoring')}>Data Quality Scoring</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('duplicate-merger')}>Duplicate Product Merger</DropdownMenuItem>
                <DropdownMenuItem onClick={async () => {
                  try {
                    toast.loading('Cleaning stale cache...', { id: 'cache-cleanup' });
                    const { cleanupStaleCache } = await import('../utils/centralProductService');
                    const result = await cleanupStaleCache();
                    if (result.cleaned > 0) {
                      toast.success(`Cleaned ${result.cleaned} stale product(s) from cache`, { id: 'cache-cleanup' });
                    } else {
                      toast.success('Cache is clean - no stale products found', { id: 'cache-cleanup' });
                    }
                    if (result.errors > 0) {
                      toast.warning(`${result.errors} error(s) during cleanup`, { id: 'cache-cleanup' });
                    }
                  } catch (error) {
                    console.error('Cache cleanup error:', error);
                    toast.error('Failed to clean cache', { id: 'cache-cleanup' });
                  }
                }}>
                  Clean Stale Cache
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  const isDark = document.documentElement.classList.contains('dark');
                  document.documentElement.classList.toggle('dark', !isDark);
                  localStorage.setItem('theme', isDark ? 'light' : 'dark');
                }}>
                  Display & Theme
                </DropdownMenuItem>
                <DropdownMenuItem>Language & Region</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Help & Support</DropdownMenuItem>
                <DropdownMenuItem>Keyboard Shortcuts</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 px-2 flex items-center gap-1">
                  <ImageWithFallback 
                    src="https://images.unsplash.com/photo-1758518727888-ffa196002e59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBidXNpbmVzcyUyMHBlcnNvbiUyMHBvcnRyYWl0fGVufDF8fHx8MTc1OTQxNjE3Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Profile"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onNavigate('account')}>Your Account</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Sub navigation */}
      <div className="px-6 py-2 border-t bg-muted/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold">Manage All Inventory</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Last updated:</span>
              <span>Sep 29, 2024, 11:46 PM</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  More Filters
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Filter by Category</DropdownMenuItem>
                <DropdownMenuItem>Filter by Brand</DropdownMenuItem>
                <DropdownMenuItem>Filter by Price Range</DropdownMenuItem>
                <DropdownMenuItem>Filter by Performance</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Save Current Filters</DropdownMenuItem>
                <DropdownMenuItem>Reset All Filters</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" size="sm" onClick={() => setShowImportDialog(true)}>
              <Download className="mr-2 h-4 w-4" />
              Import from Amazon
            </Button>

            <Button 
              variant="outline" 
              size="sm" 
              onClick={async () => {
                const { importSampleProductsToHierarchy } = await import('../utils/importSampleProductsToHierarchy');
                toast.promise(importSampleProductsToHierarchy(), {
                  loading: 'Importing 16 sample products with ASIN values...',
                  success: '✅ Sample products imported successfully!',
                  error: '❌ Failed to import sample products'
                });
              }}
            >
              <PackagePlus className="mr-2 h-4 w-4" />
              Import Sample Data
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Upload className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={exportToCSV}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem>Export as Excel</DropdownMenuItem>
                <DropdownMenuItem>Export as PDF</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Schedule Report</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add New
                  <ChevronDown className="ml-2 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product (Coming Soon)
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Network className="mr-2 h-4 w-4" />
                  SKU Hierarchy (Coming Soon)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled>
                  <Upload className="mr-2 h-4 w-4" />
                  Bulk Upload (Coming Soon)
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Listing (Coming Soon)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <AmazonInventoryImport
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        connectedAccounts={connectedMarketplaces}
        onImportComplete={(products) => {
          if (onImportInventory) {
            onImportInventory(products);
          }
          setShowImportDialog(false);
        }}
      />
    </div>
  );
}