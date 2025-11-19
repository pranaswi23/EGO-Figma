import React, { useState, Fragment, useEffect } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Package, TrendingUp, TrendingDown, MoreHorizontal, Eye, Edit, AlertTriangle, ShoppingCart, PackagePlus, Info, Copy, Sparkles, Clock, Target, ChevronRight, ChevronDown, Network, MapPin, Building2, Truck, CheckCircle, Search, X, Trash2, ListTree, RefreshCw, Pause, Play, Calendar, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Alert, AlertDescription } from "./ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner@2.0.3";
import { copyToClipboard, promptToCopy } from "../utils/clipboardUtils";
import { PORecommendationEngine } from "../utils/poRecommendationEngine";
import { usePOStatus } from "../contexts/POStatusContext";
import { calculateQualityScore, getScoreColor, getScoreBadgeVariant } from "../utils/dataQualityService";
import { skuHierarchyService } from "../utils/skuHierarchyService";
import { hierarchyTransformer } from "../utils/hierarchyTransformer";
import { centralProductService } from "../utils/centralProductService";
import SKURelationshipViewer from "./SKURelationshipViewer";
import MarketplaceDetailPopover from "./MarketplaceDetailPopover";
import { SKUViewSelector } from "./SKUViewSelector";
import { SKUHierarchyBreadcrumb } from "./SKUHierarchyBreadcrumb";
import { SKUHierarchyTreePopover } from "./SKUHierarchyTreePopover";
import { SKUHierarchyInlineTree } from "./SKUHierarchyInlineTree";
import { SKUHierarchyDrawer } from "./SKUHierarchyDrawer";
import { skuViewPreference, type SKUViewType } from "../utils/skuViewPreference";
import { HierarchyLevelSelector } from "./HierarchyLevelSelector";
import { hierarchyLevelPreference, type HierarchyLevel } from "../utils/skuHierarchyLevel";
// GLOBAL_SKU_MASTER_DATA removed - all data comes from Central Product Service
import { InventoryPaginationControls } from "./InventoryPaginationControls";
import { paginationService, type ItemsPerPageOption } from "../utils/inventoryPagination";
import { inventoryCache } from "../utils/inventoryCache";
import { columnVisibilityPreference, type ColumnVisibilityConfig } from "../utils/columnVisibilityPreference";
import { ColumnSettingsPopover } from "./ColumnSettingsPopover";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ProductHierarchyEditor } from "./ProductHierarchyEditor";
import { StockBreakdownPopover } from "./StockBreakdownPopover";
import { InlineEditableField } from "./InlineEditableField";

interface SimpleInventoryTableProps {
  selectedRegion: string;
  selectedMarketplaces: string[];
  selectedSellerAccount?: string | 'all';
  brandViewMode?: string | 'admin';
  onEditListing: (listingId: string) => void;
  onEditProduct: (productId: string, productData?: any) => void;
  highlightedProduct?: string | null;
  onRegionNavigation?: (region: string, productId?: string) => void;
  onNavigateToPO?: (productInfo: {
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
  }) => void;
  onNavigate?: (page: string) => void;
  importedInventory?: any[]; // Amazon imported products
}

// Purchase Order data to show pending inventory - CLEARED
const mockPendingPOs: any[] = [];

// Account-specific mock inventory data - CLEARED
const simpleItems: any[] = [];

// Helper function to get pending P.O. quantities for a SKU
const getPendingPOsForSKU = (sku: string) => {
  const pendingOrders: Array<{poNumber: string, quantity: number, expectedDate: string}> = [];
  
  mockPendingPOs.forEach(po => {
    if (po.products[sku]) {
      pendingOrders.push({
        poNumber: po.poNumber,
        quantity: po.products[sku].quantity,
        expectedDate: po.products[sku].expectedDate
      });
    }
  });
  
  return pendingOrders;
};

export function SimpleInventoryTable({ selectedRegion, selectedMarketplaces, selectedSellerAccount = 'all', brandViewMode = 'admin', onEditListing, onEditProduct, highlightedProduct, onRegionNavigation, onNavigateToPO, onNavigate, importedInventory = [] }: SimpleInventoryTableProps) {
  const [showLowStockAlert, setShowLowStockAlert] = useState(true);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [hierarchyProducts, setHierarchyProducts] = useState<any[]>([]);
  const [loadingHierarchies, setLoadingHierarchies] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [relationshipViewerOpen, setRelationshipViewerOpen] = useState(false);
  const [selectedSKU, setSelectedSKU] = useState<string>('');
  const [marketplaceDetailOpen, setMarketplaceDetailOpen] = useState(false);
  const [selectedMarketplaceDetail, setSelectedMarketplaceDetail] = useState<{
    marketplace: string;
    marketplaceId?: string;
    skus: any[];
    productTitle: string;
    productId: string;
  } | null>(null);
  // Track modifications to products (including mock data)
  const [productModifications, setProductModifications] = useState<Record<string, any>>({});
  
  // Track paused SKUs
  const [pausedSKUs, setPausedSKUs] = useState<Set<string>>(new Set());
  
  // Track listing status
  const [listingStatuses, setListingStatuses] = useState<Record<string, 'active' | 'inactive' | 'suppressed' | 'error'>>({});
  
  // Schedule changes dialog
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [scheduleChangesProduct, setScheduleChangesProduct] = useState<any>(null);
  const [scheduledChanges, setScheduledChanges] = useState<Record<string, any>>({});
  
  // Hierarchy Editor State
  const [hierarchyEditorOpen, setHierarchyEditorOpen] = useState(false);
  const [editingHierarchySKU, setEditingHierarchySKU] = useState<string | undefined>(undefined);
  const { getPOStatusBySKU } = usePOStatus();
  
  // SKU View Type State
  const [skuViewType, setSkuViewType] = useState<SKUViewType>(() => skuViewPreference.get());
  
  // Hierarchy Level State
  const [hierarchyLevel, setHierarchyLevel] = useState<HierarchyLevel>(() => hierarchyLevelPreference.get());

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<ItemsPerPageOption>(() => 
    paginationService.getItemsPerPagePreference()
  );

  // Column Visibility State
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityConfig>(() => 
    columnVisibilityPreference.get()
  );

  // Brand Management State - Load real brands from brand onboarding
  const [brands, setBrands] = useState<any[]>([]);
  const [brandLookup, setBrandLookup] = useState<Map<string, any>>(new Map());
  const [loadingBrands, setLoadingBrands] = useState(false);

  const toggleExpand = (itemId: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  // Load brands from brand onboarding system
  useEffect(() => {
    loadBrands();
    
    // Set up periodic brand refresh to catch new brands (every 30 seconds)
    const brandRefreshInterval = setInterval(() => {
      loadBrands();
    }, 30000);
    
    return () => clearInterval(brandRefreshInterval);
  }, []);

  // Load SKU hierarchies and transform to variations
  useEffect(() => {
    loadHierarchies();
    // Also refresh brands when reloading inventory to ensure brand data is current
    loadBrands();
  }, [selectedRegion, selectedMarketplaces, selectedSellerAccount, brandViewMode]); // Reload when filters change

  // Subscribe to product changes from Central Product Service
  useEffect(() => {
    console.log('📡 [SimpleInventoryTable] Subscribing to product updates...');
    
    const unsubscribe = centralProductService.subscribe((updatedProducts) => {
      console.log(`🔄 [SimpleInventoryTable] Received product update notification (${updatedProducts.length} products)`);
      // Reload hierarchies when products change (e.g., after migration)
      loadHierarchies(true); // Force refresh with cache clear
    });
    
    return () => {
      console.log('📡 [SimpleInventoryTable] Unsubscribing from product updates');
      unsubscribe();
    };
  }, []); // Only subscribe once on mount

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedRegion, selectedMarketplaces, selectedSellerAccount, brandViewMode, searchQuery]);

  const loadBrands = async () => {
    setLoadingBrands(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/brands`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        const brandList = data.brands || [];
        setBrands(brandList);
        
        // Create a lookup map for quick brand validation
        const lookup = new Map();
        brandList.forEach((brand: any) => {
          // Skip brands without a company name
          if (!brand.companyName) return;
          
          // Support both old and new brand ID formats
          lookup.set(brand.companyName, brand);
          if (brand.id) {
            lookup.set(brand.id, brand);
          }
          // Also support lowercase versions for case-insensitive matching
          if (typeof brand.companyName === 'string') {
            lookup.set(brand.companyName.toLowerCase(), brand);
          }
        });
        setBrandLookup(lookup);
        
        console.log(`✅ Loaded ${brandList.length} brands from brand onboarding`);
      }
    } catch (error) {
      console.error('Failed to load brands:', error);
    } finally {
      setLoadingBrands(false);
    }
  };

  const loadHierarchies = async (forceRefresh = false) => {
    setLoadingHierarchies(true);
    try {
      // Try to get from cache first (unless force refresh)
      const cacheKey = {
        region: selectedRegion,
        marketplaces: selectedMarketplaces,
        sellerAccount: selectedSellerAccount,
        brandView: brandViewMode
      };
      
      if (!forceRefresh) {
        const cachedData = inventoryCache.get<any[]>(cacheKey);
        
        if (cachedData && cachedData.length > 0) {
          setHierarchyProducts(cachedData);
          console.log(`✅ Loaded ${cachedData.length} SKU hierarchies from cache`);
          // Log first item to debug MFSKU
          if (cachedData[0]) {
            console.log('📦 Sample product from cache:', {
              sku: cachedData[0].sku,
              mfsku: cachedData[0].mfsku,
              allMfskus: cachedData[0].allMfskus,
              hasHierarchy: cachedData[0].hasHierarchy
            });
          }
          setLoadingHierarchies(false);
          return;
        }
      } else {
        // Clear cache on force refresh
        inventoryCache.clearAll();
        console.log('🔄 Cache cleared - forcing fresh data load');
      }

      // Load products from Central Product Service (THE SINGLE SOURCE OF TRUTH)
      const products = await centralProductService.getAllProducts();
      
      if (products && products.length > 0) {
        // Transform Central Product data to inventory table format
        const transformed = products.map((product: any) => ({
          id: product.id || product.sku,
          image: product.mainImage || product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
          title: product.title,
          sku: product.sku, // Global SKU
          mfsku: product.mfrSku || product.manufacturerPartNumber, // MFSKU from Central Product Service
          globalSku: product.sku,
          regionalSkus: product.regionalSkus, // Regional SKU mapping {US: "...", EU: "..."}
          condition: product.condition || 'New',
          status: (product.quantity || product.totalInventory || 0) > 0 ? 'Available' as const : 'Out of stock' as const,
          quantity: product.quantity || product.totalInventory || 0,
          reorderPoint: product.reorderPoint || 20,
          reorderQuantity: product.reorderQuantity || 50,
          caseQuantity: product.caseQuantity || 1,
          sales: 0,
          price: product.price || product.listPrice || product.msrp || 0,
          cogs: product.cogs || product.costOfGoodsSold || 0,
          shippingCost: 0,
          performance: 'good' as const,
          marketplaces: product.marketplaces || product.availableMarketplaces || [],
          regions: product.regions || product.availableCountries || ['US'],
          marketplaceFees: {},
          grossMargin: 0,
          netProfit: 0,
          brand: product.brand || product.brandName || 'Unknown',
          brandId: product.brandId,
          brandName: product.brandName || product.brand,
          variations: product.variations || [],
          hasHierarchy: false, // Central Product Service doesn't use hierarchy structure
          asin: product.asin,
          category: product.category,
          upc: product.upc,
          ean: product.ean,
          fnSku: product.fnSku,
          sellerAccountId: product.sellerAccountId || 'sa-001',
          productStatus: product.productStatus, // draft, pending, live, etc.
          websiteLink: product.websiteLink,
          complianceDocs: product.complianceDocs,
          description: product.description
        }));
        
        setHierarchyProducts(transformed);
        
        // Store in cache
        inventoryCache.set(cacheKey, transformed);
        
        console.log(`✅ Loaded ${transformed.length} products from Central Product Service (THE SINGLE SOURCE OF TRUTH)`);
        console.log('ℹ️  Products are now loaded from where they are actually created during brand onboarding');
        
        // Log first item to verify MFSKU and hierarchy structure
        if (transformed[0]) {
          console.log('📦 Sample product:', {
            title: transformed[0].title,
            'Global SKU': transformed[0].sku,
            'MFSKU (from mfrSku)': transformed[0].mfsku,
            'Regional SKUs': transformed[0].regionalSkus,
            brand: transformed[0].brand,
            marketplaces: transformed[0].marketplaces,
            regions: transformed[0].regions
          });
          
          // Test hierarchy data generation
          const testHierarchy = getHierarchyData(transformed[0]);
          if (testHierarchy) {
            console.log('🌳 Generated hierarchy structure:', {
              regionalSkuCount: testHierarchy.regionalSkus?.length || 0,
              firstRegionalSku: testHierarchy.regionalSkus?.[0]
            });
          }
        }
      } else {
        // No products found - set empty array
        setHierarchyProducts([]);
        console.log('ℹ️ No products found in Central Product Service');
      }
    } catch (error) {
      console.error('Failed to load hierarchies:', error);
      setHierarchyProducts([]); // Set empty on error to show empty state
    } finally {
      setLoadingHierarchies(false);
    }
  };

  const openRelationshipViewer = (sku: string) => {
    setSelectedSKU(sku);
    setRelationshipViewerOpen(true);
  };

  const openHierarchyEditor = (sku: string) => {
    setEditingHierarchySKU(sku);
    setHierarchyEditorOpen(true);
  };

  const handleHierarchySaved = () => {
    // Reload hierarchies after save with force refresh
    loadHierarchies(true);
    toast.success('Hierarchy updated - reloading inventory');
  };

  // Transform imported Amazon products to match our inventory format
  const transformedImportedProducts = importedInventory.map((product, index) => ({
    id: `imported-${product.sku || index}`,
    image: product.mainImage || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    title: product.itemName || product.title || 'Imported Product',
    sku: product.sku || `IMPORTED-${index}`,
    condition: product.condition || 'New',
    status: product.afnFulfillableQuantity > 0 ? 'Available' as const : 'Out of stock' as const,
    quantity: product.afnFulfillableQuantity || product.quantity || 0,
    reorderPoint: product.reorderPoint || 10,
    reorderQuantity: product.reorderQuantity || 50,
    caseQuantity: product.caseQuantity || 1,
    sales: product.sales || 0,
    price: product.price || product.yourPrice || 0,
    cogs: product.cogs || 0,
    shippingCost: 0,
    performance: 'good' as const,
    marketplaces: ['Amazon'],
    regions: [product.marketplace || 'US'],
    marketplaceFees: {
      'Amazon': product.estimatedFee || 0
    },
    grossMargin: 0,
    netProfit: 0,
    isImported: true, // Flag to show this came from Amazon import
    asin: product.asin,
    fnSku: product.fnSku,
    sellerAccountId: 'sa-001', // Default imported products to first account
    brand: product.brand || null, // Use brand from Amazon if available
    brandName: product.brandName || product.brand || null
  }));

  /**
   * Helper function to get validated brand display name
   * 
   * Brand ID Flow:
   * 1. Products created in Brand Onboarding automatically get brandId assigned (BrandProductPage)
   * 2. brandId is stored in SKU hierarchy metadata (productHierarchySync)
   * 3. brandId is read from hierarchy and included in transformed products (hierarchyTransformer)
   * 4. This function validates brand against brand onboarding system using both brand name and brandId
   * 
   * Returns the validated brand company name or 'Unassigned' if brand doesn't exist in system
   */
  const getBrandDisplayName = (item: any): string => {
    // First try to use brand name directly
    const brandValue = item.brand || item.brandName;
    
    if (brandValue) {
      // Check if brand exists in brand onboarding system
      const validBrand = brandLookup.get(brandValue) || 
                         brandLookup.get(brandValue.toLowerCase());
      
      if (validBrand) {
        return validBrand.companyName;
      }
    }
    
    // If no brand name, try to look up by brandId (set during product creation)
    if (item.brandId) {
      const brandById = brandLookup.get(item.brandId);
      if (brandById) {
        return brandById.companyName;
      }
    }
    
    // Brand doesn't exist in onboarding system
    return 'Unassigned';
  };

  // Helper function to check if product has a valid brand
  const hasValidBrand = (item: any): boolean => {
    const brandValue = item.brand || item.brandName;
    if (brandValue) {
      if (brandLookup.has(brandValue) || brandLookup.has(brandValue.toLowerCase())) {
        return true;
      }
    }
    
    // Also check by brandId
    if (item.brandId && brandLookup.has(item.brandId)) {
      return true;
    }
    
    return false;
  };

  // Handler for pause/unpause SKU
  const handleTogglePause = async (sku: string, isPaused: boolean) => {
    try {
      setPausedSKUs(prev => {
        const newSet = new Set(prev);
        if (isPaused) {
          newSet.delete(sku);
        } else {
          newSet.add(sku);
        }
        return newSet;
      });
      
      // In production, sync to backend
      const action = isPaused ? 'resume' : 'pause';
      toast.success(`SKU ${sku} ${action}d successfully`);
      
      // TODO: Call backend API to pause/unpause listing
      // await fetch(`/api/listings/${sku}/pause`, { method: 'POST', body: JSON.stringify({ paused: !isPaused }) });
    } catch (error) {
      console.error('Error toggling pause:', error);
      toast.error('Failed to update pause status');
    }
  };

  // Handler for opening schedule changes dialog
  const handleScheduleChanges = (product: any) => {
    setScheduleChangesProduct(product);
    setScheduleDialogOpen(true);
  };

  // Handler for saving scheduled changes
  const handleSaveScheduledChanges = async (changes: any) => {
    try {
      const key = `${scheduleChangesProduct.sku}_${Date.now()}`;
      setScheduledChanges(prev => ({
        ...prev,
        [key]: {
          sku: scheduleChangesProduct.sku,
          ...changes,
          createdAt: new Date().toISOString()
        }
      }));
      
      toast.success(`Changes scheduled for ${changes.scheduledDate} at ${changes.scheduledTime}`);
      setScheduleDialogOpen(false);
      
      // TODO: Save to backend
      // await fetch(`/api/scheduled-changes`, { method: 'POST', body: JSON.stringify(changes) });
    } catch (error) {
      console.error('Error scheduling changes:', error);
      toast.error('Failed to schedule changes');
    }
  };

  // Get listing status for a SKU
  const getListingStatus = (sku: string): 'active' | 'inactive' | 'suppressed' | 'error' => {
    // Check if manually set
    if (listingStatuses[sku]) {
      return listingStatuses[sku];
    }
    
    // Check if paused
    if (pausedSKUs.has(sku)) {
      return 'inactive';
    }
    
    // Default to active (in production, fetch from marketplace APIs)
    return 'active';
  };

  // Render listing status badge
  const renderListingStatus = (sku: string) => {
    const status = getListingStatus(sku);
    
    const statusConfig = {
      active: {
        icon: <CheckCircle2 className="h-3 w-3" />,
        label: 'Active',
        className: 'bg-green-100 text-green-800 border-green-300'
      },
      inactive: {
        icon: <XCircle className="h-3 w-3" />,
        label: 'Inactive',
        className: 'bg-gray-100 text-gray-800 border-gray-300'
      },
      suppressed: {
        icon: <AlertCircle className="h-3 w-3" />,
        label: 'Suppressed',
        className: 'bg-orange-100 text-orange-800 border-orange-300'
      },
      error: {
        icon: <XCircle className="h-3 w-3" />,
        label: 'Error',
        className: 'bg-red-100 text-red-800 border-red-300'
      }
    };
    
    const config = statusConfig[status];
    
    return (
      <Badge variant="outline" className={`text-xs ${config.className} flex items-center gap-1`}>
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  // SINGLE SOURCE OF TRUTH: Only use data from Central Product Service
  // - transformedImportedProducts: Amazon imports (when user manually imports)
  // - hierarchyProducts: All products from Central Product Service via SKU Hierarchy Service
  let allItems = [...transformedImportedProducts, ...hierarchyProducts];
  
  // Apply product modifications (for marketplace SKU changes)
  allItems = allItems.map(item => {
    if (productModifications[item.id]) {
      return {
        ...item,
        ...productModifications[item.id],
        // Merge variations if both exist
        variations: productModifications[item.id].variations || item.variations
      };
    }
    return item;
  });
  
  // Normalize brand names to match brand onboarding system and enrich with brand data
  allItems = allItems.map(item => {
    // Try to find brand by name first
    const brandValue = item.brand || item.brandName;
    if (brandValue) {
      const validBrand = brandLookup.get(brandValue) || 
                         brandLookup.get(brandValue.toLowerCase());
      if (validBrand) {
        return {
          ...item,
          brand: validBrand.companyName,
          brandName: validBrand.companyName,
          brandId: validBrand.id
        };
      }
    }
    
    // If no brand name but has brandId, look up by ID
    if (item.brandId) {
      const brandById = brandLookup.get(item.brandId);
      if (brandById) {
        return {
          ...item,
          brand: brandById.companyName,
          brandName: brandById.companyName,
          brandId: brandById.id
        };
      }
    }
    
    // No valid brand found
    return {
      ...item,
      brand: null,
      brandName: null,
      brandId: null
    };
  });
  
  // Filter by seller account if not 'all'
  if (selectedSellerAccount !== 'all') {
    allItems = allItems.filter(item => item.sellerAccountId === selectedSellerAccount);
  }

  // Filter by brand view mode if not 'admin'
  if (brandViewMode !== 'admin') {
    // Only show products with valid brands that match the selected brand
    allItems = allItems.filter(item => {
      const validBrand = brandLookup.get(brandViewMode);
      if (!validBrand) return false;
      return item.brand === validBrand.companyName;
    });
  }

  // Filter by selected marketplaces
  if (selectedMarketplaces && selectedMarketplaces.length > 0) {
    allItems = allItems.filter(item => {
      // Check if product is available on any of the selected marketplaces
      // A product can appear if it's on ANY of the selected marketplaces
      
      // Check parent product marketplaces
      const parentMarketplaces = item.marketplaces || [];
      const hasParentMatch = parentMarketplaces.some(m => 
        selectedMarketplaces.includes(m)
      );
      
      // Also check variations - if any variation is on a selected marketplace, include the product
      const hasVariationMatch = item.variations?.some((v: any) => {
        const varMarketplaces = v.marketplaces || [];
        return varMarketplaces.some(m => selectedMarketplaces.includes(m));
      }) || false;
      
      return hasParentMatch || hasVariationMatch;
    });
  }

  // Filter by selected region
  if (selectedRegion && selectedRegion !== 'global') {
    allItems = allItems.filter(item => {
      // Check if product is available in the selected region
      // A product can appear if it's available in the selected region
      
      // Check parent product regions
      const parentRegions = item.regions || [];
      const hasParentMatch = parentRegions.some((r: string) => 
        r.toLowerCase() === selectedRegion.toLowerCase()
      );
      
      // Also check variations - if any variation is available in the selected region, include the product
      const hasVariationMatch = item.variations?.some((v: any) => {
        const varRegions = v.regions || [];
        return varRegions.some((r: string) => r.toLowerCase() === selectedRegion.toLowerCase());
      }) || false;
      
      return hasParentMatch || hasVariationMatch;
    });
  }

  // Apply search filter
  if (searchQuery && searchQuery.trim() !== '') {
    const query = searchQuery.toLowerCase().trim();
    allItems = allItems.filter(item => {
      // Search across multiple fields
      const searchableFields = [
        item.title,
        item.sku,
        item.brand,
        item.brandName,
        item.category,
        item.asin,
        item.upc,
        item.ean,
        item.fnSku,
        item.productStatus,
        // Also search in variations
        ...(item.variations?.map((v: any) => v.sku) || []),
        ...(item.variations?.map((v: any) => v.title) || []),
        ...(item.variations?.map((v: any) => v.asin) || []),
        ...(item.variations?.map((v: any) => v.fnSku) || []),
      ];
      
      return searchableFields.some(field => 
        field && String(field).toLowerCase().includes(query)
      );
    });
  }

  // Store total items count before pagination
  const totalItems = allItems.length;

  // Apply pagination
  const paginatedResult = paginationService.paginateItems(allItems, currentPage, itemsPerPage);
  const displayItems = paginatedResult.items;
  const totalPages = paginatedResult.pagination.totalPages;

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    // Scroll to top of table
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle items per page change
  const handleItemsPerPageChange = (newItemsPerPage: ItemsPerPageOption) => {
    setItemsPerPage(newItemsPerPage);
    paginationService.setItemsPerPagePreference(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
    toast.success(`Showing ${newItemsPerPage} items per page`);
  };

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
      'UK & EU': 'uk-eu'
    };
    return regionMap[displayName] || displayName.toLowerCase();
  };

  // Get stock level status
  const getStockStatus = (quantity: number, reorderPoint: number) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity < reorderPoint * 0.5) return 'critical'; // Below 50% of reorder point
    if (quantity < reorderPoint) return 'low'; // Below reorder point
    return 'healthy';
  };

  // Get row background color based on stock status
  const getStockRowColor = (status: string) => {
    switch (status) {
      case 'out-of-stock':
        return 'out-of-stock-row hover:bg-red-100 dark:hover:bg-red-950/30';
      case 'critical':
        return 'bg-orange-50 dark:bg-orange-950/20 hover:bg-orange-100 dark:hover:bg-orange-950/30';
      case 'low':
        return 'bg-amber-50 dark:bg-amber-950/20 hover:bg-amber-100 dark:hover:bg-amber-950/30';
      case 'healthy':
        return 'hover:bg-muted/30';
      default:
        return 'hover:bg-muted/30';
    }
  };

  // Get product status badge based on product lifecycle status
  const getProductStatusBadge = (item: any) => {
    if (!item.productStatus && !item.isStaged && !item.isFromBrand) return null;
    
    const status = item.productStatus || item.stagingStatus || 'draft';
    
    const statusConfig: Record<string, { label: string; className: string }> = {
      'live': { 
        label: '✓ Live', 
        className: 'bg-[#7cb342] text-white border-[#7cb342]' 
      },
      'approved': { 
        label: '✓ Approved', 
        className: 'bg-blue-500 text-white border-blue-500' 
      },
      'pending': { 
        label: '🟡 Pending', 
        className: 'bg-orange-100 text-orange-800 border-orange-300' 
      },
      'under_review': { 
        label: '👁 Review', 
        className: 'bg-blue-100 text-blue-800 border-blue-300' 
      },
      'draft': { 
        label: '📝 Draft', 
        className: 'bg-gray-100 text-gray-700 border-gray-300' 
      },
      'changes_requested': { 
        label: '⚠️ Changes', 
        className: 'bg-yellow-100 text-yellow-800 border-yellow-300' 
      },
      'rejected': { 
        label: '✕ Rejected', 
        className: 'bg-red-100 text-red-800 border-red-300' 
      }
    };
    
    const config = statusConfig[status] || statusConfig['draft'];
    
    return (
      <Badge variant="outline" className={`text-xs ${config.className}`}>
        {config.label}
      </Badge>
    );
  };

  // Calculate low stock items
  const lowStockItems = allItems.filter(item => 
    item.quantity < item.reorderPoint
  );

  // Get hierarchy data for a product (if it exists)
  const getHierarchyData = (item: any) => {
    // If we have the original hierarchy data stored, use it directly
    if (item._hierarchyData) {
      const hierarchy = item._hierarchyData;
      console.log(`✅ [Hierarchy] Loaded hierarchy data for ${item.sku}:`, hierarchy);
      
      // Transform GlobalSKU format to the format expected by SKUHierarchyTreePopover
      const regionalSkus = hierarchy.regionalSkus?.map((regional: any) => ({
        sku: regional.sku,
        region: regional.region,
        packSize: regional.packSize,
        bundleType: regional.bundleType,
        marketplaceIds: regional.marketplaceIds?.map((mp: any) => ({
          marketplace: mp.marketplace,
          marketplaceId: mp.marketplaceId,
          marketplaceSkus: mp.marketplaceSkus?.map((msku: any) => ({
            sku: msku.sku,
            fulfillmentType: msku.fulfillmentType,
            quantity: msku.quantity || 0,
            price: msku.price || 0
          })) || []
        })) || []
      })) || [];
      
      return {
        regionalSkus
      };
    }
    
    // For Central Product Service products, create a simple hierarchy structure
    if (item.mfsku || item.regionalSkus || item.marketplaces || item.asin) {
      // If product has regionalSkus object, create entries for each region
      const regionalSkusList = [];
      
      if (item.regionalSkus && typeof item.regionalSkus === 'object') {
        // Convert regionalSkus object {US: "SKU123", EU: "SKU456"} to array
        // The hierarchy is: Global SKU → Regional SKU → MFSKU → Marketplace → Marketplace ID → SKUs
        for (const [region, regionalSkuCode] of Object.entries(item.regionalSkus)) {
          regionalSkusList.push({
            sku: regionalSkuCode as string, // The Regional SKU (system-generated)
            region: region,
            mfsku: item.mfsku, // The MFSKU (user-entered manufacturer SKU)
            marketplaceIds: []
          });
        }
      } else {
        // Fallback: create a single regional SKU entry
        regionalSkusList.push({
          sku: `${item.sku}-${item.regions?.[0] || 'US'}`, // Generated Regional SKU
          region: item.regions?.[0] || 'US',
          mfsku: item.mfsku || item.sku, // MFSKU from Central Product Service
          marketplaceIds: []
        });
      }
      
      // Add marketplace info if available (to the first regional SKU for now)
      if ((item.asin || item.marketplaces?.length > 0) && regionalSkusList.length > 0) {
        regionalSkusList[0].marketplaceIds = item.marketplaces?.map((mp: string) => ({
          marketplace: mp,
          marketplaceId: mp === 'Amazon' ? (item.asin || '') : '',
          marketplaceSkus: [{
            sku: item.fnSku || item.sku,
            fulfillmentType: 'FBA',
            quantity: item.quantity || 0,
            price: item.price || 0
          }]
        })) || [];
      }
      
      return {
        regionalSkus: regionalSkusList
      };
    }
    
    // Fallback: If no hierarchy data, try to reconstruct from variations
    if (!item.variations || item.variations.length === 0) return null;
    
    // Group variations by region and marketplace
    const regionMap = new Map<string, Map<string, any[]>>();
    
    item.variations.forEach((variation: any) => {
      const region = variation.regions?.[0] || 'US';
      const marketplace = variation.marketplace || variation.marketplaces?.[0] || 'Amazon';
      
      if (!regionMap.has(region)) {
        regionMap.set(region, new Map());
      }
      
      const mpMap = regionMap.get(region)!;
      if (!mpMap.has(marketplace)) {
        mpMap.set(marketplace, []);
      }
      
      mpMap.get(marketplace)!.push(variation);
    });
    
    // Build the hierarchy structure (matching the format expected by SKUHierarchyTreePopover)
    const regionalSkus = Array.from(regionMap.entries()).map(([region, mpMap]) => ({
      sku: item.regionalSku || item.mfsku || `${item.sku}-${region}`, // The MFSKU
      region: region,
      packSize: item.packSize,
      bundleType: item.bundleType,
      marketplaceIds: Array.from(mpMap.entries()).map(([marketplace, variations]) => ({
        marketplace: marketplace,
        marketplaceId: variations.find(v => v.asin)?.asin || 
                       variations.find(v => v.marketplaceId)?.marketplaceId || 
                       `${marketplace.substring(0, 3).toUpperCase()}-${item.sku}`,
        marketplaceSkus: variations.map((v: any) => ({
          sku: v.sku,
          fulfillmentType: v.type || v.fulfillmentType || v.name || 'FBA',
          quantity: v.quantity || 0,
          price: v.price || 0
        }))
      }))
    }));
    
    return {
      regionalSkus
    };
  };

  // Get hierarchy data for a variation (showing its position within parent product)
  const getVariationHierarchyData = (parentItem: any, variation: any) => {
    // Build a hierarchy structure for this specific variation
    const region = variation.regions?.[0] || parentItem.regions?.[0] || 'US';
    const regionalSku = variation.regionalSku || parentItem.regionalSkus?.[region] || `${parentItem.sku}-${region}`;
    const mfsku = variation.mfsku || parentItem.mfsku || `MF-${parentItem.sku}`;
    const marketplace = variation.marketplace || variation.marketplaces?.[0] || 'Amazon';
    const marketplaceId = variation.asin || variation.marketplaceId || parentItem.asin || '';
    
    return {
      regionalSkus: [{
        sku: regionalSku,
        region: region,
        mfsku: mfsku,
        packSize: variation.packSize,
        bundleType: variation.bundleType,
        marketplaceIds: [{
          marketplace: marketplace,
          marketplaceId: marketplaceId,
          marketplaceSkus: [{
            sku: variation.sku,
            fulfillmentType: variation.type || variation.fulfillmentType || 'FBA',
            quantity: variation.quantity || 0,
            price: variation.price || 0
          }]
        }]
      }]
    };
  };

  // Render the appropriate SKU view based on user preference
  const renderSKUView = (item: any, hierarchyData?: any) => {
    const hierarchy = hierarchyData || getHierarchyData(item);
    
    switch (skuViewType) {
      case 'breadcrumb':
        return <SKUHierarchyBreadcrumb item={item} hierarchyData={hierarchy} activeLevel={hierarchyLevel} />;
      case 'tree-popover':
        return <SKUHierarchyTreePopover item={item} hierarchyData={hierarchy} activeLevel={hierarchyLevel} />;
      case 'inline-tree':
        return <SKUHierarchyInlineTree item={item} hierarchyData={hierarchy} activeLevel={hierarchyLevel} />;
      case 'drawer':
        return <SKUHierarchyDrawer item={item} hierarchyData={hierarchy} activeLevel={hierarchyLevel} />;
      default:
        return <SKUHierarchyTreePopover item={item} hierarchyData={hierarchy} activeLevel={hierarchyLevel} />;
    }
  };

  const handleQuickPO = (item: typeof allItems[0]) => {
    // This will open the P.O. generator with pre-filled product and complete data
    if (onNavigateToPO) {
      onNavigateToPO({
        sku: item.sku,
        productName: item.title,
        reorderQuantity: item.reorderQuantity,
        currentStock: item.quantity,
        reorderPoint: item.reorderPoint,
        avgDailySales: item.sales / 7, // Calculate daily sales from weekly sales
        leadTimeDays: 30, // Default lead time (could come from brand data in future)
        caseQuantity: item.caseQuantity,
        unitPrice: item.price,
        cogs: item.cogs
      });
    }
  };

  const handleMarketplaceClick = (item: typeof allItems[0], marketplace: string) => {
    // Extract SKUs for this marketplace from variations
    const marketplaceSKUs = item.variations
      ?.filter((v: any) => v.marketplaces.includes(marketplace))
      .map((v: any) => ({
        id: v.id,
        sku: v.sku,
        type: v.type || 'FBA',
        quantity: v.quantity,
        price: v.price,
        status: v.status,
        fnSku: v.fnSku
      })) || [];

    // Get marketplace ID (ASIN for Amazon, etc.)
    const marketplaceId = item.variations?.find((v: any) => 
      v.marketplaces.includes(marketplace) && v.asin
    )?.asin || item.asin;

    setSelectedMarketplaceDetail({
      marketplace,
      marketplaceId,
      skus: marketplaceSKUs,
      productTitle: item.title,
      productId: item.id
    });
    setMarketplaceDetailOpen(true);
  };

  // ✨ Inline Edit Handler - Updates product via Central Product Service
  const handleFieldUpdate = async (item: typeof allItems[0], field: string, newValue: string | number) => {
    console.log(`🔧 [Inline Edit] Updating ${item.sku} - ${field} to:`, newValue);
    
    try {
      // Update via Central Product Service (THE SINGLE SOURCE OF TRUTH)
      await centralProductService.updateProduct(item.sku, {
        [field]: newValue
      });
      
      toast.success(`✅ Updated ${field} for ${item.sku}`);
      
      // Force reload to reflect changes
      loadHierarchies(true);
    } catch (error) {
      console.error(`❌ [Inline Edit] Failed to update ${field}:`, error);
      throw error; // Re-throw so InlineEditableField can show the error
    }
  };

  const handleAddMarketplaceSKU = (productId: string, newSKU: any) => {
    // Find the product to get its details
    const product = allItems.find(p => p.id === productId);
    if (!product) return;

    const newVariation = {
      id: newSKU.id,
      sku: newSKU.sku,
      title: `${product.title} - ${newSKU.type}`,
      name: newSKU.type,
      type: newSKU.type,
      quantity: newSKU.quantity,
      reorderPoint: product.reorderPoint || 20,
      price: newSKU.price,
      cogs: product.cogs || 0,
      sales: 0,
      status: newSKU.status,
      performance: 'good' as const,
      asin: product.asin,
      fnSku: newSKU.fnSku,
      marketplaces: [selectedMarketplaceDetail?.marketplace || 'Amazon'],
      regions: product.regions || ['US']
    };

    // Update modifications state
    setProductModifications(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        variations: [...(prev[productId]?.variations || product.variations || []), newVariation]
      }
    }));

    // Update hierarchy products if it exists there
    setHierarchyProducts(prev => 
      prev.map(p => 
        p.id === productId 
          ? { ...p, variations: [...(p.variations || []), newVariation] }
          : p
      )
    );

    // Update the selected marketplace detail to show the new SKU immediately
    if (selectedMarketplaceDetail) {
      setSelectedMarketplaceDetail({
        ...selectedMarketplaceDetail,
        skus: [...selectedMarketplaceDetail.skus, newSKU]
      });
    }

    toast.success(`${newSKU.type} SKU ${newSKU.sku} added successfully`);
  };

  const handleUpdateMarketplaceSKU = (productId: string, skuId: string, updates: any) => {
    // Find the product
    const product = allItems.find(p => p.id === productId);
    if (!product) return;

    const currentVariations = productModifications[productId]?.variations || product.variations || [];
    const updatedVariations = currentVariations.map((v: any) => 
      v.id === skuId ? { ...v, ...updates } : v
    );

    // Update modifications state
    setProductModifications(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        variations: updatedVariations
      }
    }));

    // Update hierarchy products
    setHierarchyProducts(prev => 
      prev.map(p => 
        p.id === productId && p.variations
          ? { ...p, variations: p.variations.map((v: any) => v.id === skuId ? { ...v, ...updates } : v) }
          : p
      )
    );

    // Update the selected marketplace detail
    if (selectedMarketplaceDetail) {
      setSelectedMarketplaceDetail({
        ...selectedMarketplaceDetail,
        skus: selectedMarketplaceDetail.skus.map(sku => 
          sku.id === skuId ? { ...sku, ...updates } : sku
        )
      });
    }

    toast.success('SKU updated successfully');
  };

  const handleDeleteMarketplaceSKU = (productId: string, skuId: string) => {
    // Find the product
    const product = allItems.find(p => p.id === productId);
    if (!product) return;

    const currentVariations = productModifications[productId]?.variations || product.variations || [];
    const filteredVariations = currentVariations.filter((v: any) => v.id !== skuId);

    // Update modifications state
    setProductModifications(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        variations: filteredVariations
      }
    }));

    // Update hierarchy products
    setHierarchyProducts(prev => 
      prev.map(p => 
        p.id === productId && p.variations
          ? { ...p, variations: p.variations.filter((v: any) => v.id !== skuId) }
          : p
      )
    );

    // Update the selected marketplace detail
    if (selectedMarketplaceDetail) {
      setSelectedMarketplaceDetail({
        ...selectedMarketplaceDetail,
        skus: selectedMarketplaceDetail.skus.filter(sku => sku.id !== skuId)
      });
    }

    toast.success('SKU deleted successfully');
  };

  // Handle checkbox selection
  const handleSelectItem = (itemId: string, checked: boolean) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(itemId);
      } else {
        newSet.delete(itemId);
      }
      return newSet;
    });
  };

  // Handle select all
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(displayItems.map(item => item.id));
      setSelectedItems(allIds);
    } else {
      setSelectedItems(new Set());
    }
  };

  // Check if all items are selected
  const allSelected = displayItems.length > 0 && selectedItems.size === displayItems.length;
  const someSelected = selectedItems.size > 0 && selectedItems.size < displayItems.length;

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedItems.size === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedItems.size} product${selectedItems.size > 1 ? 's' : ''}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      const deletePromises = Array.from(selectedItems).map(async (itemId) => {
        const item = allItems.find(p => p.id === itemId);
        if (!item) return { success: false, id: itemId };

        // Delete using SKU Hierarchy Service
        try {
          const result = await skuHierarchyService.deleteHierarchy(item.sku);
          
          if (!result.success) {
            console.error(`Failed to delete ${item.sku}:`, result.error);
            return { success: false, id: itemId, sku: item.sku, error: result.error };
          }

          return { success: true, id: itemId, sku: item.sku };
        } catch (error) {
          console.error(`Error deleting ${item.sku}:`, error);
          return { success: false, id: itemId, sku: item.sku, error: String(error) };
        }
      });

      const results = await Promise.all(deletePromises);
      const successCount = results.filter(r => r.success).length;
      const failCount = results.filter(r => !r.success).length;

      // Remove successfully deleted items from local state
      const successfulIds = new Set(results.filter(r => r.success).map(r => r.id));
      setHierarchyProducts(prev => prev.filter(p => !successfulIds.has(p.id)));

      // Clear cache to force reload on next visit
      inventoryCache.clearAll();

      // Clear selection
      setSelectedItems(new Set());

      // Show success/error messages
      if (successCount > 0) {
        toast.success(`Successfully deleted ${successCount} product${successCount > 1 ? 's' : ''}`);
      }
      if (failCount > 0) {
        toast.error(`Failed to delete ${failCount} product${failCount > 1 ? 's' : ''}. Check console for details.`);
      }

      // Reload hierarchies to ensure consistency
      await loadHierarchies();

    } catch (error) {
      console.error('Bulk delete error:', error);
      toast.error('Failed to delete products. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Schedule Changes Dialog Component
  const ScheduleChangesDialog = () => {
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');
    const [changeType, setChangeType] = useState('price');
    const [newValue, setNewValue] = useState('');
    const [targetMarketplaces, setTargetMarketplaces] = useState<string[]>([]);
    const [notes, setNotes] = useState('');

    const handleSubmit = () => {
      if (!scheduledDate || !scheduledTime) {
        toast.error('Please select date and time');
        return;
      }

      handleSaveScheduledChanges({
        scheduledDate,
        scheduledTime,
        changeType,
        newValue,
        targetMarketplaces,
        notes
      });

      // Reset form
      setScheduledDate('');
      setScheduledTime('');
      setChangeType('price');
      setNewValue('');
      setTargetMarketplaces([]);
      setNotes('');
    };

    return (
      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Listing Changes</DialogTitle>
            <DialogDescription>
              Schedule changes to propagate across marketplaces at a specific date and time
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Product SKU</Label>
              <Input value={scheduleChangesProduct?.sku || ''} disabled />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Schedule Date *</Label>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label>Schedule Time *</Label>
                <Input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Change Type</Label>
              <select
                className="w-full border rounded-md p-2 text-sm"
                value={changeType}
                onChange={(e) => setChangeType(e.target.value)}
              >
                <option value="price">Price Update</option>
                <option value="quantity">Quantity Update</option>
                <option value="title">Title Update</option>
                <option value="description">Description Update</option>
                <option value="images">Image Update</option>
                <option value="status">Status Change (Active/Inactive)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>New Value</Label>
              <Input
                placeholder={`Enter new ${changeType}...`}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Target Marketplaces</Label>
              <div className="flex flex-wrap gap-2">
                {['Amazon', 'Walmart', 'eBay', 'Shopify'].map(mp => (
                  <div key={mp} className="flex items-center gap-2">
                    <Checkbox
                      id={`mp-${mp}`}
                      checked={targetMarketplaces.includes(mp)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setTargetMarketplaces(prev => [...prev, mp]);
                        } else {
                          setTargetMarketplaces(prev => prev.filter(m => m !== mp));
                        }
                      }}
                    />
                    <Label htmlFor={`mp-${mp}`} className="text-sm cursor-pointer">
                      {mp}
                    </Label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Select which marketplaces to apply changes to
              </p>
            </div>

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                placeholder="Add any notes about this scheduled change..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <TooltipProvider>
      <ScheduleChangesDialog />
      <div className="space-y-4">
        {/* Low Stock Alert Banner */}
        {showLowStockAlert && lowStockItems.length > 0 && (
          <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-amber-900 dark:text-amber-100">
                    {lowStockItems.length} product{lowStockItems.length > 1 ? 's' : ''} below reorder point
                  </span>
                  <span className="text-amber-700 dark:text-amber-300 ml-2">
                    ({lowStockItems.filter(i => i.quantity === 0).length} out of stock)
                  </span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-amber-600 text-amber-700 hover:bg-amber-100"
                  onClick={() => setShowLowStockAlert(false)}
                >
                  Dismiss
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Amazon Import Success Alert */}
        {importedInventory && importedInventory.length > 0 && (
          <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
            <Package className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-blue-900 dark:text-blue-100">
                    Successfully imported {importedInventory.length} product{importedInventory.length > 1 ? 's' : ''} from Amazon
                  </span>
                  <span className="text-blue-700 dark:text-blue-300 ml-2">
                    • Products are now visible in your inventory table below
                  </span>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Unassigned Brand Alert */}
        {(() => {
          const unassignedProducts = allItems.filter(item => !hasValidBrand(item));
          if (unassignedProducts.length > 0 && brandViewMode === 'admin') {
            return (
              <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950/20">
                <Building2 className="h-4 w-4 text-orange-600" />
                <AlertDescription>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-medium text-orange-900 dark:text-orange-100">
                        {unassignedProducts.length} product{unassignedProducts.length > 1 ? 's' : ''} not assigned to a brand
                      </span>
                      <span className="text-orange-700 dark:text-orange-300 ml-2">
                        • Assign products to brands from Brand Onboarding
                      </span>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            );
          }
          return null;
        })()}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allItems.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Stock</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allItems.filter(item => item.status === 'Available').length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{lowStockItems.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Need reorder
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">With Brands</CardTitle>
              <Building2 className="h-4 w-4 text-[#7cb342]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allItems.filter(item => hasValidBrand(item)).length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {allItems.filter(item => !hasValidBrand(item)).length} unassigned
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Price</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${(() => {
                  const itemsWithPrice = allItems.filter(item => item.price && !isNaN(item.price));
                  if (itemsWithPrice.length === 0) return '0';
                  const total = itemsWithPrice.reduce((sum, item) => sum + item.price, 0);
                  return (total / itemsWithPrice.length).toFixed(0);
                })()}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scheduled Changes & Paused Items Summary */}
        {(Object.keys(scheduledChanges).length > 0 || pausedSKUs.size > 0) && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Active Operations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.keys(scheduledChanges).length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Scheduled Changes ({Object.keys(scheduledChanges).length})</p>
                  <div className="space-y-1">
                    {Object.entries(scheduledChanges).slice(0, 3).map(([key, change]) => (
                      <div key={key} className="flex items-center justify-between text-xs bg-white p-2 rounded border">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3 text-blue-600" />
                          <span className="font-mono">{change.sku}</span>
                          <Badge variant="outline" className="text-xs">{change.changeType}</Badge>
                        </div>
                        <span className="text-muted-foreground">
                          {change.scheduledDate} at {change.scheduledTime}
                        </span>
                      </div>
                    ))}
                    {Object.keys(scheduledChanges).length > 3 && (
                      <p className="text-xs text-muted-foreground text-center pt-1">
                        +{Object.keys(scheduledChanges).length - 3} more scheduled
                      </p>
                    )}
                  </div>
                </div>
              )}
              {pausedSKUs.size > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Paused Listings ({pausedSKUs.size})</p>
                  <div className="flex flex-wrap gap-1">
                    {Array.from(pausedSKUs).slice(0, 5).map(sku => (
                      <Badge key={sku} variant="secondary" className="text-xs">
                        <Pause className="h-2.5 w-2.5 mr-1" />
                        {sku}
                      </Badge>
                    ))}
                    {pausedSKUs.size > 5 && (
                      <Badge variant="secondary" className="text-xs">
                        +{pausedSKUs.size - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Inventory Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Inventory ({totalItems} items)</CardTitle>
                {selectedSellerAccount !== 'all' && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Filtered by seller account
                  </p>
                )}
                {searchQuery && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Searching for: "{searchQuery}"
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                <div className="flex items-center gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          loadBrands();
                          loadHierarchies(true); // Force refresh with cache clear
                          toast.success('Refreshing inventory and brands...');
                        }}
                        disabled={loadingBrands || loadingHierarchies}
                      >
                        <RefreshCw className={`h-4 w-4 ${loadingBrands || loadingHierarchies ? 'animate-spin' : ''}`} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Refresh inventory and brand data (clears cache)</TooltipContent>
                  </Tooltip>
                  <HierarchyLevelSelector
                    currentLevel={hierarchyLevel}
                    onLevelChange={(newLevel) => setHierarchyLevel(newLevel)}
                  />
                  <SKUViewSelector 
                    currentView={skuViewType}
                    onViewChange={(newView) => setSkuViewType(newView)}
                  />
                  <ColumnSettingsPopover 
                    onVisibilityChange={(newConfig) => setColumnVisibility(newConfig)}
                  />
                </div>
                <div className="hidden xl:flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-muted-foreground">Out of Stock</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-muted-foreground">Critical</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <span className="text-muted-foreground">Low Stock</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-muted-foreground">Healthy</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by SKU, title, brand, category, ASIN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-9"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                    onClick={() => setSearchQuery('')}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Bulk Action Toolbar */}
            {selectedItems.size > 0 && (
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="text-sm font-medium">
                    {selectedItems.size} item{selectedItems.size > 1 ? 's' : ''} selected
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedItems(new Set())}
                  >
                    Clear Selection
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isDeleting ? 'Deleting...' : `Delete Selected (${selectedItems.size})`}
                  </Button>
                </div>
              </div>
            )}

            <div className="w-full overflow-x-auto overflow-y-visible">
              <table className="w-full table-auto">
                <thead>
                  <tr className="border-b">
                    <th className="p-1.5 text-left text-xs w-[50px]">
                      <Checkbox
                        checked={allSelected}
                        onCheckedChange={handleSelectAll}
                        aria-label="Select all products"
                      />
                    </th>
                    {columnVisibility.productDetails && (
                      <th className="p-1.5 text-left text-xs min-w-[200px]">Product</th>
                    )}
                    {columnVisibility.skuInformation && (
                      <th className="p-1.5 text-left text-xs w-[140px]">SKU Info</th>
                    )}
                    {columnVisibility.brand && (
                      <th className="p-1.5 text-left text-xs w-[100px]">Brand</th>
                    )}
                    {columnVisibility.category && (
                      <th className="p-1.5 text-left text-xs w-[90px]">Category</th>
                    )}
                    {columnVisibility.asinMarketplaceId && (
                      <th className="p-1.5 text-left text-xs w-[110px]">ASIN/ID</th>
                    )}
                    {columnVisibility.upcEan && (
                      <th className="p-1.5 text-left text-xs w-[110px]">UPC/EAN</th>
                    )}
                    {columnVisibility.regions && selectedRegion === "global" && (
                      <th className="p-1.5 text-left text-xs w-[100px]">Regions</th>
                    )}
                    {columnVisibility.marketplaces && (
                      <th className="p-1.5 text-left text-xs w-[100px]">Markets</th>
                    )}
                    {columnVisibility.performance && (
                      <th className="p-1.5 text-left text-xs w-[80px]">Perf</th>
                    )}
                    {columnVisibility.currentStock && (
                      <th className="p-1.5 text-left text-xs w-[90px]">Stock</th>
                    )}
                    {columnVisibility.expectedInventory && (
                      <th className="p-1.5 text-left text-xs w-[120px]">
                        <div className="flex items-center gap-1">
                          Expected
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Current stock + Pending P.O. quantities</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </th>
                    )}
                    {columnVisibility.reorderPoint && (
                      <th className="p-1.5 text-left text-xs w-[110px]">Reorder</th>
                    )}
                    {columnVisibility.caseQuantity && (
                      <th className="p-1.5 text-left text-xs w-[90px]">
                        <div className="flex items-center gap-1">
                          Case
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Units per case from vendor</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </th>
                    )}
                    {columnVisibility.pricingCosts && (
                      <th className="p-1.5 text-left text-xs w-[110px]">Price/Cost</th>
                    )}
                    {columnVisibility.supplier && (
                      <th className="p-1.5 text-left text-xs w-[110px]">Supplier</th>
                    )}
                    {columnVisibility.leadTime && (
                      <th className="p-1.5 text-left text-xs w-[70px]">Lead</th>
                    )}
                    {columnVisibility.minOrderQty && (
                      <th className="p-1.5 text-left text-xs w-[70px]">MOQ</th>
                    )}
                    {columnVisibility.weightDimensions && (
                      <th className="p-1.5 text-left text-xs w-[90px]">W/D</th>
                    )}
                    {columnVisibility.productStatus && (
                      <th className="p-1.5 text-left text-xs w-[70px]">Status</th>
                    )}
                    {columnVisibility.qualityScore && (
                      <th className="p-1.5 text-left text-xs w-[80px]">
                        <div className="flex items-center gap-1">
                          Quality
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Data quality score (click to view details)</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </th>
                    )}
                    {columnVisibility.lastUpdated && (
                      <th className="p-1.5 text-left text-xs w-[90px]">Updated</th>
                    )}
                    {columnVisibility.importSource && (
                      <th className="p-1.5 text-left text-xs w-[90px]">Source</th>
                    )}
                    {columnVisibility.actions && (
                      <th className="p-1.5 text-left text-xs w-[70px]">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {displayItems.length === 0 ? (
                    <tr>
                      <td colSpan={100} className="p-12 text-center">
                        <div className="flex flex-col items-center justify-center space-y-4">
                          <Package className="h-16 w-16 text-muted-foreground opacity-50" />
                          <div className="space-y-2">
                            <h3 className="text-lg font-semibold">No Products Found</h3>
                            <p className="text-sm text-muted-foreground max-w-md">
                              {loadingHierarchies 
                                ? "Loading products from Central Product Service..." 
                                : "Your inventory is empty. Add products through Brand Onboarding or import from Amazon to get started."}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : displayItems.map((item) => {
                    const pendingPOs = getPendingPOsForSKU(item.sku);
                    const totalPending = pendingPOs.reduce((sum, po) => sum + po.quantity, 0);
                    const expectedTotal = item.quantity + totalPending;
                    const stockStatus = getStockStatus(item.quantity, item.reorderPoint);
                    
                    // Calculate quality score for this product
                    const qualityScore = calculateQualityScore(item);
                    
                    // Add subtle styling for non-live products
                    const isDraft = item.productStatus === 'draft';
                    const isPending = item.productStatus === 'pending' || item.productStatus === 'under_review';
                    const statusOpacity = isDraft ? 'opacity-60' : isPending ? 'opacity-80' : '';

                    return (
                      <React.Fragment key={item.id}>
                        <tr 
                          className={`border-b transition-colors ${statusOpacity} ${
                            highlightedProduct === item.id 
                              ? 'bg-yellow-100 dark:bg-yellow-900/20 ring-2 ring-yellow-400' 
                              : getStockRowColor(stockStatus)
                          }`}
                        >
                        <td className="p-1.5">
                          <Checkbox
                            checked={selectedItems.has(item.id)}
                            onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
                            aria-label={`Select ${item.title}`}
                          />
                        </td>
                        {columnVisibility.productDetails && (
                        <td className="p-1 align-top">
                          <div className="flex items-start gap-1.5">
                            {/* Expand/Collapse button for parent SKUs with variations or regional children */}
                            {((item.variations && item.variations.length > 0) || (item.regionalChildren && item.regionalChildren.length > 0)) ? (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-4 w-4 p-0 flex-shrink-0 mt-2"
                                onClick={() => toggleExpand(item.id)}
                              >
                                {expandedItems.has(item.id) ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                              </Button>
                            ) : (
                              <div className="w-4 flex-shrink-0" />
                            )}
                            
                            <ImageWithFallback 
                              src={item.image} 
                              alt={item.title}
                              className="h-8 w-8 rounded object-cover flex-shrink-0 mt-2"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 mb-0.5 flex-wrap mt-2">
                                <p className="text-xs max-w-[180px] truncate leading-tight">{item.title}</p>
                                {renderListingStatus(item.sku)}
                                {getProductStatusBadge(item)}
                                {item.isImported && (item.source === 'amazon' || item.importSource === 'amazon') && (
                                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300 py-0">
                                    <Package className="h-2.5 w-2.5 mr-0.5" />
                                    Amazon Import
                                  </Badge>
                                )}
                                {item.isGlobalParent && item.regionalChildren && item.regionalChildren.length > 0 && (
                                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300 py-0">
                                    {item.regionalChildren.length} region{item.regionalChildren.length > 1 ? 's' : ''}
                                  </Badge>
                                )}
                                {!item.isGlobalParent && item.variations && item.variations.length > 0 && (
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        className="h-auto px-1.5 py-0 text-xs bg-purple-50 text-purple-700 border-purple-300 hover:bg-purple-100 hover:text-purple-800"
                                      >
                                        {item.variations.length} variation{item.variations.length > 1 ? 's' : ''}
                                        <ChevronDown className="h-2.5 w-2.5 ml-1" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" className="w-80">
                                      <div className="px-2 py-1.5 border-b">
                                        <p className="text-xs font-semibold text-purple-700">Product Variations</p>
                                      </div>
                                      {item.variations.map((variation: any, idx: number) => (
                                        <DropdownMenuItem 
                                          key={variation.id || idx} 
                                          className="flex flex-col items-start gap-1 py-2 cursor-default focus:bg-purple-50"
                                          onSelect={(e) => e.preventDefault()}
                                        >
                                          <div className="flex items-start justify-between w-full">
                                            <div className="flex-1">
                                              <p className="text-xs font-medium text-gray-900">{variation.name}</p>
                                              <p className="text-xs text-muted-foreground font-mono">SKU: {variation.sku}</p>
                                            </div>
                                            <div className="text-right ml-2">
                                              <p className="text-xs font-semibold text-gray-900">
                                                ${typeof variation.price === 'number' ? variation.price.toFixed(2) : '0.00'}
                                              </p>
                                              <p className="text-xs text-muted-foreground">
                                                Qty: {variation.quantity || 0}
                                              </p>
                                            </div>
                                          </div>
                                          {variation.attributes && Object.keys(variation.attributes).length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-1">
                                              {Object.entries(variation.attributes).map(([key, value]) => (
                                                <Badge 
                                                  key={key} 
                                                  variant="outline" 
                                                  className="text-xs bg-purple-50 text-purple-600 border-purple-200 py-0"
                                                >
                                                  {key}: {String(value)}
                                                </Badge>
                                              ))}
                                            </div>
                                          )}
                                        </DropdownMenuItem>
                                      ))}
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                )}
                                {Object.keys(scheduledChanges).some(key => scheduledChanges[key].sku === item.sku) && (
                                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300 py-0">
                                    <Clock className="h-2.5 w-2.5 mr-0.5" />
                                    Scheduled
                                  </Badge>
                                )}
                                {pausedSKUs.has(item.sku) && (
                                  <Badge variant="outline" className="text-xs bg-gray-100 text-gray-700 border-gray-300 py-0">
                                    <Pause className="h-2.5 w-2.5 mr-0.5" />
                                    Paused
                                  </Badge>
                                )}
                              </div>
                              {renderSKUView(item)}
                            </div>
                          </div>
                        </td>
                        )}
                        {columnVisibility.skuInformation && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            {selectedRegion === "global" ? (
                              <>
                                <div className="flex items-center gap-2">
                                  <p className="text-xs text-muted-foreground">
                                    MFSKU: <span className="font-mono">{item.mfsku || item.sku}</span>
                                  </p>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-5 w-5 p-0"
                                    onClick={async () => {
                                      const skuToCopy = item.mfsku || item.sku;
                                      const success = await copyToClipboard(skuToCopy);
                                      if (success) {
                                        toast.success(`Copied MFSKU: ${skuToCopy}`);
                                      } else {
                                        promptToCopy(skuToCopy, 'MFSKU');
                                      }
                                    }}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                                {item.upc && (
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">
                                      UPC: <span className="font-mono">{item.upc}</span>
                                    </p>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-5 w-5 p-0"
                                      onClick={async () => {
                                        const success = await copyToClipboard(item.upc);
                                        if (success) {
                                          toast.success(`Copied UPC: ${item.upc}`);
                                        } else {
                                          promptToCopy(item.upc, "UPC");
                                        }
                                      }}
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <div className="flex items-center gap-2">
                                  <p className="text-xs text-muted-foreground">
                                    MFSKU: <span className="font-mono">{item.mfsku || item.sku}</span>
                                  </p>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-5 w-5 p-0"
                                    onClick={async () => {
                                      const skuToCopy = item.mfsku || item.sku;
                                      const success = await copyToClipboard(skuToCopy);
                                      if (success) {
                                        toast.success(`Copied MFSKU: ${skuToCopy}`);
                                      } else {
                                        promptToCopy(skuToCopy, "MFSKU");
                                      }
                                    }}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                  <p className="text-xs text-muted-foreground">Global SKU: <span className="font-mono">{item.globalSku || item.sku}</span></p>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-5 w-5 p-0"
                                    onClick={async () => {
                                      const globalSku = item.globalSku || item.sku;
                                      const success = await copyToClipboard(globalSku);
                                      if (success) {
                                        toast.success(`Copied Global SKU: ${globalSku}`);
                                      } else {
                                        promptToCopy(globalSku, "Global SKU");
                                      }
                                    }}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                                {item.upc && (
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">
                                      UPC: <span className="font-mono">{item.upc}</span>
                                    </p>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-5 w-5 p-0"
                                      onClick={async () => {
                                        const success = await copyToClipboard(item.upc);
                                        if (success) {
                                          toast.success(`Copied UPC: ${item.upc}`);
                                        } else {
                                          promptToCopy(item.upc, "UPC");
                                        }
                                      }}
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                        )}
                        
                        {/* NEW: Brand Column */}
                        {columnVisibility.brand && (
                        <td className="p-1">
                          <div className="flex items-center gap-1">
                            {getBrandDisplayName(item) !== 'Unassigned' ? (
                              <>
                                <Building2 className="h-3 w-3 text-[#7cb342]" />
                                <span className="text-xs truncate">{getBrandDisplayName(item)}</span>
                              </>
                            ) : (
                              <>
                                <Building2 className="h-3 w-3 text-muted-foreground opacity-50" />
                                <span className="text-xs text-muted-foreground italic">Unassigned</span>
                              </>
                            )}
                          </div>
                        </td>
                        )}
                        
                        {/* Category Column */}
                        {columnVisibility.category && (
                        <td className="p-1">
                          <span className="text-xs truncate">{item.category || 'N/A'}</span>
                        </td>
                        )}
                        
                        {/* ASIN / Marketplace ID Column */}
                        {columnVisibility.asinMarketplaceId && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            {item.asin ? (
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-mono">{item.asin}</span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-5 w-5 p-0"
                                  onClick={async () => {
                                    const success = await copyToClipboard(item.asin);
                                    if (success) {
                                      toast.success(`Copied ASIN: ${item.asin}`);
                                    } else {
                                      promptToCopy(item.asin, "ASIN");
                                    }
                                  }}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">N/A</span>
                            )}
                          </div>
                        </td>
                        )}
                        
                        {/* UPC / EAN Column */}
                        {columnVisibility.upcEan && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            {item.upc || item.ean ? (
                              <div className="flex items-center gap-1">
                                <span className="text-xs font-mono truncate">{item.upc || item.ean}</span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-5 w-5 p-0"
                                  onClick={async () => {
                                    const code = item.upc || item.ean;
                                    const success = await copyToClipboard(code);
                                    if (success) {
                                      toast.success(`Copied: ${code}`);
                                    } else {
                                      promptToCopy(code, item.upc ? "UPC" : "EAN");
                                    }
                                  }}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">N/A</span>
                            )}
                          </div>
                        </td>
                        )}
                        
                        {columnVisibility.regions && selectedRegion === "global" && (
                          <td className="p-1">
                            <div className="flex flex-wrap gap-0.5 max-w-[90px]">
                              {item.regions?.slice(0, 3).map(region => (
                                <Badge 
                                  key={region} 
                                  variant="outline" 
                                  className="text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors py-0"
                                  onClick={() => onRegionNavigation?.(convertRegionName(region), item.id)}
                                >
                                  {region}
                                </Badge>
                              ))}
                            </div>
                          </td>
                        )}
                        {columnVisibility.marketplaces && (
                        <td className="p-1">
                          <div className="flex flex-wrap gap-0.5 max-w-[90px]">
                            {item.marketplaces.slice(0, 2).map(marketplace => (
                              <Badge 
                                key={marketplace} 
                                variant="outline" 
                                className="text-xs cursor-pointer hover:bg-[#7cb342] hover:text-white hover:border-[#7cb342] transition-colors py-0"
                                onClick={() => handleMarketplaceClick(item, marketplace)}
                              >
                                {marketplace}
                              </Badge>
                            ))}
                            {item.marketplaces.length > 2 && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-block">
                                    <Badge variant="secondary" className="text-xs cursor-help">
                                      +{item.marketplaces.length - 2}
                                    </Badge>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <div className="text-xs space-y-1">
                                    {item.marketplaces.slice(2).map(m => (
                                      <div 
                                        key={m}
                                        className="cursor-pointer hover:text-[#7cb342]"
                                        onClick={() => handleMarketplaceClick(item, m)}
                                      >
                                        {m}
                                      </div>
                                    ))}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                        )}
                        {columnVisibility.performance && (
                        <td className="p-1">
                          <div className="flex items-center gap-1">
                            {getPerformanceIcon(item.performance)}
                            <span className="text-xs">{item.sales}</span>
                          </div>
                        </td>
                        )}
                        {columnVisibility.currentStock && (
                        <td className="p-1">
                          <div>
                            <div className="flex items-center gap-1">
                              <InlineEditableField
                                value={item.quantity}
                                onSave={(newValue) => handleFieldUpdate(item, 'quantity', newValue)}
                                type="number"
                                className="text-xs"
                                minWidth="40px"
                              />
                              <StockBreakdownPopover item={item} hierarchyData={item.hierarchyData} />
                            </div>
                            <Badge 
                              variant="outline" 
                              className={`text-[10px] mt-0.5 px-1 py-0 ${
                                stockStatus === 'out-of-stock' ? 'border-red-500 text-red-700 dark:text-red-400' :
                                stockStatus === 'critical' ? 'border-orange-500 text-orange-700 dark:text-orange-400' :
                                stockStatus === 'low' ? 'border-amber-500 text-amber-700 dark:text-amber-400' :
                                'border-green-500 text-green-700 dark:text-green-400'
                              }`}
                            >
                              {stockStatus === 'out-of-stock' ? '🔴 Out of Stock' :
                               stockStatus === 'critical' ? '🟠 Critical' :
                               stockStatus === 'low' ? '🟡 Low Stock' :
                               '🟢 Healthy'}
                            </Badge>
                          </div>
                        </td>
                        )}
                        {columnVisibility.expectedInventory && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            {/* Current + Pending */}
                            <div className="space-y-1">
                              <div className="text-sm">
                                <span className="text-muted-foreground">Current:</span>
                                <span className="ml-1 font-medium">{item.quantity}</span>
                              </div>
                              {pendingPOs.length > 0 && (
                                <>
                                  <div className="text-sm text-green-600 dark:text-green-400">
                                    <span className="text-muted-foreground">Pending:</span>
                                    <span className="ml-1 font-medium">+{totalPending}</span>
                                  </div>
                                  <div className="text-sm font-medium">
                                    <span className="text-muted-foreground">Expected:</span>
                                    <span className="ml-1">{expectedTotal}</span>
                                  </div>
                                </>
                              )}
                            </div>

                            {/* P.O. Details */}
                            {pendingPOs.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {pendingPOs.map((po, idx) => (
                                  <Tooltip key={idx}>
                                    <TooltipTrigger asChild>
                                      <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline block">
                                        {po.poNumber}: +{po.quantity}
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <div className="space-y-1">
                                        <p className="font-medium">{po.poNumber}</p>
                                        <p>Quantity: {po.quantity} units</p>
                                        <p>Expected: {po.expectedDate}</p>
                                        <p className="text-xs text-muted-foreground">Click to view P.O. details</p>
                                      </div>
                                    </TooltipContent>
                                  </Tooltip>
                                ))}
                              </div>
                            )}

                            {pendingPOs.length === 0 && (
                              <p className="text-xs text-muted-foreground">No pending P.Os</p>
                            )}
                          </div>
                        </td>
                        )}
                        {columnVisibility.reorderPoint && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            <div className="text-sm">
                              <span className="text-muted-foreground">Reorder at:</span>
                              <span className="ml-1 font-medium">{item.reorderPoint}</span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Order qty: {item.reorderQuantity}
                            </div>
                            {stockStatus !== 'healthy' && (() => {
                              // Check if there's an AI-created P.O. for this product
                              const aiPOStatus = getPOStatusBySKU(item.sku);
                              
                              // Generate P.O. recommendation
                              const recommendation = PORecommendationEngine.generateRecommendation({
                                sku: item.sku,
                                productName: item.title,
                                currentStock: item.quantity,
                                reorderPoint: item.reorderPoint,
                                avgDailySales: item.sales / 7, // Approximate from weekly sales
                                leadTimeDays: 30, // Default lead time
                                caseQuantity: item.caseQuantity,
                                unitPrice: item.cogs || item.price * 0.6,
                                safetyBufferDays: 7
                              });

                              const badge = PORecommendationEngine.getReorderBadge(
                                item.quantity,
                                item.reorderPoint,
                                item.sales / 7,
                                30
                              );

                              return (
                                <div className="space-y-2 mt-2">
                                  {badge && (
                                    <Badge variant={badge.variant} className="w-full justify-center text-xs">
                                      {badge.icon} {badge.text}
                                    </Badge>
                                  )}
                                  
                                  {/* Show different messages based on P.O. status */}
                                  {aiPOStatus && aiPOStatus.status === 'review' ? (
                                    // P.O. exists and is in review - show "P.O. Submitted for Review"
                                    <div className="text-xs bg-amber-50 dark:bg-amber-950/20 p-2 rounded border border-amber-300 dark:border-amber-800">
                                      <div className="flex items-center gap-1 mb-1">
                                        <Clock className="h-3 w-3 text-amber-600" />
                                        <span className="font-medium text-amber-700 dark:text-amber-300">P.O. in Review</span>
                                      </div>
                                      <div className="space-y-0.5 text-amber-700 dark:text-amber-300">
                                        <div>{aiPOStatus.poNumber}</div>
                                        <div className="text-muted-foreground">{aiPOStatus.quantity} units pending approval</div>
                                      </div>
                                    </div>
                                  ) : null}
                                  
                                  {/* AI recommendation logic still runs in background for P.O. creation */}
                                  
                                  {/* Show button only if no P.O. exists or P.O. is approved/sent */}
                                  {(!aiPOStatus || aiPOStatus.status !== 'review') && (
                                    <Button
                                      size="sm"
                                      variant={stockStatus === 'out-of-stock' ? 'destructive' : 'default'}
                                      className="w-full"
                                      onClick={() => handleQuickPO(item)}
                                    >
                                      <ShoppingCart className="h-3 w-3 mr-1" />
                                      Create P.O.
                                    </Button>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                        )}
                        {columnVisibility.caseQuantity && (
                        <td className="p-1">
                          <div className="text-xs">{item.caseQuantity}</div>
                        </td>
                        )}
                        {columnVisibility.pricingCosts && (
                        <td className="p-1">
                          <div className="space-y-0.5">
                            <p className="text-xs">${item.price.toFixed(2)}</p>
                            <p className="text-[10px] text-muted-foreground">${item.cogs?.toFixed(2) || 'N/A'}</p>
                          </div>
                        </td>
                        )}
                        {columnVisibility.supplier && (
                        <td className="p-1">
                          <p className="text-xs truncate">{item.supplier || 'ABC Trading'}</p>
                        </td>
                        )}
                        {columnVisibility.leadTime && (
                        <td className="p-1">
                          <span className="text-xs">{item.leadTime || '35'}d</span>
                        </td>
                        )}
                        {columnVisibility.minOrderQty && (
                        <td className="p-1">
                          <span className="text-xs">{item.minOrderQty || '500'}</span>
                        </td>
                        )}
                        {columnVisibility.weightDimensions && (
                        <td className="p-1">
                          <p className="text-xs text-muted-foreground">—</p>
                        </td>
                        )}
                        {columnVisibility.productStatus && (
                        <td className="p-1">
                          <p className="text-xs text-muted-foreground">—</p>
                        </td>
                        )}
                        {columnVisibility.qualityScore && (
                        <td className="p-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  onClick={() => onNavigate?.('data-quality-scoring')}
                                  className="flex flex-col items-center gap-0.5 hover:opacity-80"
                                >
                                  <Badge 
                                    variant={getScoreBadgeVariant(qualityScore.overallScore)}
                                    className="text-xs px-1.5 py-0 cursor-pointer"
                                  >
                                    {qualityScore.overallScore}
                                  </Badge>
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="space-y-2 max-w-xs">
                                  <p className="font-medium">Quality Breakdown:</p>
                                  <div className="space-y-1 text-xs">
                                    <div className="flex justify-between">
                                      <span>Completeness:</span>
                                      <span className={getScoreColor(qualityScore.scores.completeness)}>
                                        {qualityScore.scores.completeness}%
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>SEO:</span>
                                      <span className={getScoreColor(qualityScore.scores.seo)}>
                                        {qualityScore.scores.seo}%
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Images:</span>
                                      <span className={getScoreColor(qualityScore.scores.images)}>
                                        {qualityScore.scores.images}%
                                      </span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Inventory:</span>
                                      <span className={getScoreColor(qualityScore.scores.inventory)}>
                                        {qualityScore.scores.inventory}%
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-muted-foreground border-t pt-2">
                                    Click to view full analysis and improvements
                                  </p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </td>
                        )}
                        {columnVisibility.lastUpdated && (
                        <td className="p-4">
                          <p className="text-sm text-muted-foreground">—</p>
                        </td>
                        )}
                        {columnVisibility.importSource && (
                        <td className="p-4">
                          <p className="text-sm text-muted-foreground">—</p>
                        </td>
                        )}
                        {columnVisibility.actions && (
                        <td className="p-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleTogglePause(item.sku, pausedSKUs.has(item.sku))}>
                                {pausedSKUs.has(item.sku) ? (
                                  <>
                                    <Play className="mr-2 h-4 w-4" />
                                    Resume Listing
                                  </>
                                ) : (
                                  <>
                                    <Pause className="mr-2 h-4 w-4" />
                                    Pause Listing
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleScheduleChanges(item)}>
                                <Calendar className="mr-2 h-4 w-4" />
                                Schedule Changes
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openHierarchyEditor(item.sku)}>
                                <ListTree className="mr-2 h-4 w-4" />
                                Edit Hierarchy
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onEditListing(item.id)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Product Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onEditListing(item.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View/Edit Listing
                              </DropdownMenuItem>
                              {item.hasHierarchy && (
                                <DropdownMenuItem onClick={() => openRelationshipViewer(item.sku)}>
                                  <Network className="mr-2 h-4 w-4" />
                                  View SKU Relationships
                                </DropdownMenuItem>
                              )}
                              {stockStatus !== 'healthy' && (
                                <DropdownMenuItem onClick={() => handleQuickPO(item)}>
                                  <PackagePlus className="mr-2 h-4 w-4" />
                                  Create Purchase Order
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                        )}
                      </tr>
                      
                      {/* Render regional children rows if this is a Global SKU parent AND it's expanded */}
                      {item.isGlobalParent && expandedItems.has(item.id) && item.regionalChildren && item.regionalChildren.map((regionalChild: any) => {
                        const regionalExpanded = expandedItems.has(regionalChild.id);
                        const regionalStockStatus = getStockStatus(regionalChild.quantity, regionalChild.reorderPoint);
                        
                        return (
                          <React.Fragment key={regionalChild.id}>
                            {/* LEVEL 2: Regional SKU */}
                            <tr 
                              className={`border-b transition-colors ${regionalChild.isHighlighted ? 'bg-green-50 dark:bg-green-950/20 ring-2 ring-green-400' : 'bg-blue-50/30 dark:bg-blue-950/10'} ${getStockRowColor(regionalStockStatus)}`}
                            >
                              <td className="p-4"></td>
                              {columnVisibility.productDetails && (
                              <td className="p-4 pl-12">
                                <div className="flex items-center gap-3">
                                  {regionalChild.mfskuChildren && regionalChild.mfskuChildren.length > 0 ? (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className="h-6 w-6 p-0 flex-shrink-0"
                                      onClick={() => toggleExpand(regionalChild.id)}
                                    >
                                      {regionalExpanded ? (
                                        <ChevronDown className="h-4 w-4" />
                                      ) : (
                                        <ChevronRight className="h-4 w-4" />
                                      )}
                                    </Button>
                                  ) : (
                                    <div className="w-6" />
                                  )}
                                  
                                  <ImageWithFallback 
                                    src={regionalChild.image} 
                                    alt={regionalChild.title}
                                    className="h-14 w-14 rounded-lg object-cover"
                                  />
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <MapPin className="h-4 w-4 text-[#ff8c42]" />
                                      <p className="max-w-xs break-words font-medium">{regionalChild.regionName}</p>
                                      {regionalChild.isHighlighted && (
                                        <Badge className="bg-green-100 text-green-800 border-green-300">
                                          Selected Region
                                        </Badge>
                                      )}
                                      {regionalChild.mfskuChildren && regionalChild.mfskuChildren.length > 0 && (
                                        <Badge variant="outline" className="text-xs">
                                          {regionalChild.mfskuChildren.length} MFSKU{regionalChild.mfskuChildren.length > 1 ? 's' : ''}
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs text-muted-foreground">
                                        Regional SKU: <span className="font-mono">{regionalChild.sku}</span>
                                      </p>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-5 w-5 p-0"
                                        onClick={async () => {
                                          const success = await copyToClipboard(regionalChild.sku);
                                          if (success) {
                                            toast.success(`Copied: ${regionalChild.sku}`);
                                          } else {
                                            promptToCopy(regionalChild.sku, "Regional SKU");
                                          }
                                        }}
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              )}
                              {columnVisibility.condition && (
                              <td className="p-4">
                                <Badge variant={getStatusBadgeVariant(regionalChild.status)}>
                                  {regionalChild.status}
                                </Badge>
                              </td>
                              )}
                              {columnVisibility.brand && (
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  {getBrandDisplayName(item) !== 'Unassigned' ? (
                                    <>
                                      <Building2 className="h-3.5 w-3.5 text-[#7cb342]" />
                                      <span className="text-sm">{getBrandDisplayName(item)}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Building2 className="h-3.5 w-3.5 text-muted-foreground opacity-50" />
                                      <span className="text-sm text-muted-foreground italic">Unassigned</span>
                                    </>
                                  )}
                                </div>
                              </td>
                              )}
                              {columnVisibility.category && (
                              <td className="p-4">
                                <span className="text-sm">{regionalChild.category || item.category || 'N/A'}</span>
                              </td>
                              )}
                              {columnVisibility.asinMarketplaceId && (
                              <td className="p-4">
                                <div className="space-y-1">
                                  {regionalChild.asin ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-mono">{regionalChild.asin}</span>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-5 w-5 p-0"
                                        onClick={async () => {
                                          const success = await copyToClipboard(regionalChild.asin);
                                          if (success) {
                                            toast.success(`Copied ASIN: ${regionalChild.asin}`);
                                          } else {
                                            promptToCopy(regionalChild.asin, "ASIN");
                                          }
                                        }}
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">N/A</span>
                                  )}
                                </div>
                              </td>
                              )}
                              {columnVisibility.upcEan && (
                              <td className="p-4">
                                <div className="space-y-1">
                                  {regionalChild.upc || regionalChild.ean ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-mono">{regionalChild.upc || regionalChild.ean}</span>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-5 w-5 p-0"
                                        onClick={async () => {
                                          const code = regionalChild.upc || regionalChild.ean;
                                          const success = await copyToClipboard(code);
                                          if (success) {
                                            toast.success(`Copied: ${code}`);
                                          } else {
                                            promptToCopy(code, regionalChild.upc ? "UPC" : "EAN");
                                          }
                                        }}
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">N/A</span>
                                  )}
                                </div>
                              </td>
                              )}
                              {columnVisibility.marketplaces && (
                              <td className="p-4">
                                <div className="flex flex-wrap gap-1">
                                  {regionalChild.marketplaces.map((mp: string) => (
                                    <Button
                                      key={mp}
                                      size="sm"
                                      variant="outline"
                                      className="h-7 text-xs hover:bg-blue-50 dark:hover:bg-blue-950"
                                      onClick={() => handleMarketplaceClick(regionalChild, mp)}
                                    >
                                      {mp}
                                    </Button>
                                  ))}
                                </div>
                              </td>
                              )}
                              {columnVisibility.performance && (
                              <td className="p-4">
                                <div className="flex items-center gap-1">
                                  {getPerformanceIcon(regionalChild.performance)}
                                  <span>{regionalChild.sales}</span>
                                </div>
                              </td>
                              )}
                              {columnVisibility.currentStock && (
                              <td className="p-4">
                                <div className="font-medium">{regionalChild.quantity}</div>
                              </td>
                              )}
                              {columnVisibility.reorderPoint && (
                              <td className="p-4">
                                <div className="text-sm">
                                  <span className="text-muted-foreground">Reorder at:</span>
                                  <span className="ml-1 font-medium">{regionalChild.reorderPoint}</span>
                                </div>
                              </td>
                              )}
                              {columnVisibility.caseQuantity && (
                              <td className="p-4">
                                <div className="flex items-center gap-1">
                                  <Package className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-medium">{regionalChild.caseQuantity}</span>
                                </div>
                              </td>
                              )}
                              {columnVisibility.pricingCosts && (
                              <td className="p-4">
                                <div className="space-y-1">
                                  <p className="font-medium">${regionalChild.price.toFixed(2)}</p>
                                  <p className="text-xs text-muted-foreground">COGS: ${regionalChild.cogs?.toFixed(2) || 'N/A'}</p>
                                </div>
                              </td>
                              )}
                              {columnVisibility.supplier && (
                              <td className="p-4">
                                <p className="font-medium">Global Imports Ltd</p>
                              </td>
                              )}
                              {columnVisibility.leadTime && (
                              <td className="p-4">
                                <span className="font-medium">28 days</span>
                              </td>
                              )}
                              {columnVisibility.minOrderQty && (
                              <td className="p-4">
                                <span className="font-medium">300 units</span>
                              </td>
                              )}
                              {columnVisibility.weightDimensions && (
                              <td className="p-4">
                                <p className="text-sm text-muted-foreground">—</p>
                              </td>
                              )}
                              {columnVisibility.productStatus && (
                              <td className="p-4">
                                <p className="text-sm text-muted-foreground">—</p>
                              </td>
                              )}
                              {columnVisibility.qualityScore && (
                              <td className="p-4">
                                <Badge variant="outline">N/A</Badge>
                              </td>
                              )}
                              {columnVisibility.lastUpdated && (
                              <td className="p-4">
                                <p className="text-sm text-muted-foreground">—</p>
                              </td>
                              )}
                              {columnVisibility.importSource && (
                              <td className="p-4">
                                <p className="text-sm text-muted-foreground">—</p>
                              </td>
                              )}
                              {columnVisibility.actions && (
                              <td className="p-4">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => onEditProduct?.(regionalChild.sku || regionalChild.id)}>
                                      <Edit className="mr-2 h-4 w-4" />
                                      Edit Regional Variant
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                              )}
                            </tr>
                            
                            {/* LEVEL 3: MFSKU Children */}
                            {regionalExpanded && regionalChild.mfskuChildren && regionalChild.mfskuChildren.map((mfskuChild: any) => {
                              const mfskuExpanded = expandedItems.has(mfskuChild.id);
                              const mfskuStockStatus = getStockStatus(mfskuChild.quantity, mfskuChild.reorderPoint || regionalChild.reorderPoint);
                              
                              return (
                                <React.Fragment key={mfskuChild.id}>
                                  <tr 
                                    className={`border-b transition-colors bg-purple-50/30 dark:bg-purple-950/10 ${getStockRowColor(mfskuStockStatus)}`}
                                  >
                                    <td className="p-4"></td>
                                    {columnVisibility.productDetails && (
                                    <td className="p-4 pl-20">
                                      <div className="flex items-center gap-3">
                                        {mfskuChild.marketplaceChildren && mfskuChild.marketplaceChildren.length > 0 ? (
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 w-6 p-0 flex-shrink-0"
                                            onClick={() => toggleExpand(mfskuChild.id)}
                                          >
                                            {mfskuExpanded ? (
                                              <ChevronDown className="h-4 w-4" />
                                            ) : (
                                              <ChevronRight className="h-4 w-4" />
                                            )}
                                          </Button>
                                        ) : (
                                          <div className="w-6" />
                                        )}
                                        
                                        <ImageWithFallback 
                                          src={mfskuChild.image} 
                                          alt={mfskuChild.title}
                                          className="h-12 w-12 rounded-lg object-cover"
                                        />
                                        <div>
                                          <div className="flex items-center gap-2 mb-1">
                                            <Package className="h-4 w-4 text-purple-600" />
                                            <p className="max-w-xs break-words font-medium text-sm">{mfskuChild.title}</p>
                                            {mfskuChild.marketplaceChildren && mfskuChild.marketplaceChildren.length > 0 && (
                                              <Badge variant="outline" className="text-xs">
                                                {mfskuChild.marketplaceChildren.length} marketplace{mfskuChild.marketplaceChildren.length > 1 ? 's' : ''}
                                              </Badge>
                                            )}
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <p className="text-xs text-muted-foreground">
                                              MFSKU: <span className="font-mono">{mfskuChild.mfsku}</span>
                                            </p>
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              className="h-5 w-5 p-0"
                                              onClick={async () => {
                                                const success = await copyToClipboard(mfskuChild.mfsku);
                                                if (success) {
                                                  toast.success(`Copied: ${mfskuChild.mfsku}`);
                                                } else {
                                                  promptToCopy(mfskuChild.mfsku, "MFSKU");
                                                }
                                              }}
                                            >
                                              <Copy className="h-3 w-3" />
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    </td>
                                    )}
                                    {columnVisibility.skuInformation && (
                                    <td className="p-4">
                                      <Badge variant={getStatusBadgeVariant(mfskuChild.status)}>
                                        {mfskuChild.status}
                                      </Badge>
                                    </td>
                                    )}
                                    {columnVisibility.brand && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.category && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.asinMarketplaceId && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.upcEan && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.regions && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.marketplaces && (
                                    <td className="p-4">
                                      <div className="flex flex-wrap gap-1">
                                        {mfskuChild.marketplaces.map((mp: string) => (
                                          <Button
                                            key={mp}
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-xs hover:bg-blue-50 dark:hover:bg-blue-950"
                                            onClick={() => handleMarketplaceClick(mfskuChild, mp)}
                                          >
                                            {mp}
                                          </Button>
                                        ))}
                                      </div>
                                    </td>
                                    )}
                                    {columnVisibility.performance && (
                                    <td className="p-4">
                                      <div className="flex items-center gap-1">
                                        {getPerformanceIcon(mfskuChild.performance)}
                                        <span>{mfskuChild.sales}</span>
                                      </div>
                                    </td>
                                    )}
                                    {columnVisibility.currentStock && (
                                    <td className="p-4">
                                      <div className="font-medium">{mfskuChild.quantity}</div>
                                    </td>
                                    )}
                                    {columnVisibility.expectedInventory && (
                                    <td className="p-4">
                                      <div className="text-sm text-muted-foreground">—</div>
                                    </td>
                                    )}
                                    {columnVisibility.reorderPoint && (
                                    <td className="p-4">
                                      <div className="text-sm text-muted-foreground">—</div>
                                    </td>
                                    )}
                                    {columnVisibility.caseQuantity && (
                                    <td className="p-4">
                                      <div className="text-sm text-muted-foreground">—</div>
                                    </td>
                                    )}
                                    {columnVisibility.pricingCosts && (
                                    <td className="p-4">
                                      <div className="space-y-1">
                                        <p className="font-medium">${mfskuChild.price.toFixed(2)}</p>
                                        <p className="text-xs text-muted-foreground">COGS: ${mfskuChild.cogs?.toFixed(2) || 'N/A'}</p>
                                      </div>
                                    </td>
                                    )}
                                    {columnVisibility.supplier && (
                                    <td className="p-4">
                                      <p className="font-medium">Pacific Supply Co.</p>
                                    </td>
                                    )}
                                    {columnVisibility.leadTime && (
                                    <td className="p-4">
                                      <span className="font-medium">23 days</span>
                                    </td>
                                    )}
                                    {columnVisibility.minOrderQty && (
                                    <td className="p-4">
                                      <span className="font-medium">150 units</span>
                                    </td>
                                    )}
                                    {columnVisibility.weightDimensions && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.productStatus && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.qualityScore && (
                                    <td className="p-4">
                                      <Badge variant="outline">N/A</Badge>
                                    </td>
                                    )}
                                    {columnVisibility.lastUpdated && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.importSource && (
                                    <td className="p-4">
                                      <p className="text-sm text-muted-foreground">—</p>
                                    </td>
                                    )}
                                    {columnVisibility.actions && (
                                    <td className="p-4">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="sm">
                                            <MoreHorizontal className="h-4 w-4" />
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem onClick={() => onEditProduct?.(mfskuChild.sku || mfskuChild.id)}>
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit MFSKU
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </td>
                                    )}
                                  </tr>
                                  
                                  {/* LEVEL 4: Marketplace Children */}
                                  {mfskuExpanded && mfskuChild.marketplaceChildren && mfskuChild.marketplaceChildren.map((marketplaceChild: any) => {
                                    const marketplaceExpanded = expandedItems.has(marketplaceChild.id);
                                    const marketplaceStockStatus = getStockStatus(marketplaceChild.quantity, marketplaceChild.reorderPoint || mfskuChild.reorderPoint || regionalChild.reorderPoint);
                                    
                                    return (
                                      <React.Fragment key={marketplaceChild.id}>
                                        <tr 
                                          className={`border-b transition-colors bg-amber-50/30 dark:bg-amber-950/10 ${getStockRowColor(marketplaceStockStatus)}`}
                                        >
                                          <td className="p-4"></td>
                                          {columnVisibility.productDetails && (
                                          <td className="p-4 pl-28">
                                            <div className="flex items-center gap-3">
                                              {marketplaceChild.identifierChildren && marketplaceChild.identifierChildren.length > 0 ? (
                                                <Button
                                                  size="sm"
                                                  variant="ghost"
                                                  className="h-6 w-6 p-0 flex-shrink-0"
                                                  onClick={() => toggleExpand(marketplaceChild.id)}
                                                >
                                                  {marketplaceExpanded ? (
                                                    <ChevronDown className="h-4 w-4" />
                                                  ) : (
                                                    <ChevronRight className="h-4 w-4" />
                                                  )}
                                                </Button>
                                              ) : (
                                                <div className="w-6" />
                                              )}
                                              
                                              <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                  <ShoppingCart className="h-4 w-4 text-amber-600" />
                                                  <p className="font-medium text-sm">{marketplaceChild.marketplace}</p>
                                                  {marketplaceChild.identifierChildren && marketplaceChild.identifierChildren.length > 0 && (
                                                    <Badge variant="outline" className="text-xs">
                                                      {marketplaceChild.identifierChildren.length} identifier{marketplaceChild.identifierChildren.length > 1 ? 's' : ''}
                                                    </Badge>
                                                  )}
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                  {marketplaceChild.quantity} units across {marketplaceChild.identifierChildren?.length || 0} listing{(marketplaceChild.identifierChildren?.length || 0) !== 1 ? 's' : ''}
                                                </p>
                                              </div>
                                            </div>
                                          </td>
                                          )}
                                          {columnVisibility.skuInformation && (
                                          <td className="p-4">
                                            <Badge variant={getStatusBadgeVariant(marketplaceChild.status)}>
                                              {marketplaceChild.status}
                                            </Badge>
                                          </td>
                                          )}
                                          {columnVisibility.brand && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                          {columnVisibility.category && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                          {columnVisibility.asinMarketplaceId && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                          {columnVisibility.upcEan && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                          {columnVisibility.regions && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                          {columnVisibility.marketplaces && (
                                          <td className="p-4">
                                            <Button size="sm" variant="outline" className="h-7 text-xs">
                                              {marketplaceChild.marketplace}
                                            </Button>
                                          </td>
                                          )}
                                          {columnVisibility.performance && (
                                          <td className="p-4">
                                            <div className="flex items-center gap-1">
                                              {getPerformanceIcon(marketplaceChild.performance)}
                                              <span>{marketplaceChild.sales}</span>
                                            </div>
                                          </td>
                                          )}
                                          {columnVisibility.currentStock && (
                                          <td className="p-4">
                                            <div className="font-medium">{marketplaceChild.quantity}</div>
                                          </td>
                                          )}
                                          {columnVisibility.expectedInventory && (<td className="p-4"><div className="text-sm text-muted-foreground">—</div></td>)}
                                          {columnVisibility.reorderPoint && (<td className="p-4"><div className="text-sm text-muted-foreground">—</div></td>)}
                                          {columnVisibility.caseQuantity && (<td className="p-4"><div className="text-sm text-muted-foreground">—</div></td>)}
                                          {columnVisibility.pricingCosts && (
                                          <td className="p-4">
                                            <div className="space-y-1">
                                              <p className="font-medium">${marketplaceChild.price.toFixed(2)}</p>
                                              <p className="text-xs text-muted-foreground">COGS: ${marketplaceChild.cogs?.toFixed(2) || 'N/A'}</p>
                                            </div>
                                          </td>
                                          )}
                                          {columnVisibility.supplier && (
                                          <td className="p-4">
                                            <p className="font-medium">Yiwu Trading Hub</p>
                                          </td>
                                          )}
                                          {columnVisibility.leadTime && (
                                          <td className="p-4">
                                            <span className="font-medium">42 days</span>
                                          </td>
                                          )}
                                          {columnVisibility.minOrderQty && (
                                          <td className="p-4">
                                            <span className="font-medium">250 units</span>
                                          </td>
                                          )}
                                          {columnVisibility.weightDimensions && (
                                          <td className="p-4">
                                            <p className="text-sm text-muted-foreground">—</p>
                                          </td>
                                          )}
                                          {columnVisibility.productStatus && (
                                          <td className="p-4">
                                            <p className="text-sm text-muted-foreground">—</p>
                                          </td>
                                          )}
                                          {columnVisibility.qualityScore && (
                                          <td className="p-4">
                                            <Badge variant="outline">N/A</Badge>
                                          </td>
                                          )}
                                          {columnVisibility.lastUpdated && (
                                          <td className="p-4">
                                            <p className="text-sm text-muted-foreground">—</p>
                                          </td>
                                          )}
                                          {columnVisibility.importSource && (
                                          <td className="p-4">
                                            <p className="text-sm text-muted-foreground">—</p>
                                          </td>
                                          )}
                                          {columnVisibility.actions && (
                                          <td className="p-4">
                                            <div className="text-sm text-muted-foreground">—</div>
                                          </td>
                                          )}
                                        </tr>
                                        
                                        {/* LEVEL 5: Identifier Children */}
                                        {marketplaceExpanded && marketplaceChild.identifierChildren && marketplaceChild.identifierChildren.map((identifierChild: any) => {
                                          const identifierExpanded = expandedItems.has(identifierChild.id);
                                          const identifierStockStatus = getStockStatus(identifierChild.quantity, identifierChild.reorderPoint || marketplaceChild.reorderPoint || mfskuChild.reorderPoint || regionalChild.reorderPoint);
                                          
                                          return (
                                            <React.Fragment key={identifierChild.id}>
                                              <tr 
                                                className={`border-b transition-colors bg-cyan-50/30 dark:bg-cyan-950/10 ${getStockRowColor(identifierStockStatus)}`}
                                              >
                                                <td className="p-4"></td>
                                                {columnVisibility.productDetails && (
                                                <td className="p-4 pl-36">
                                                  <div className="flex items-center gap-3">
                                                    {identifierChild.skuChildren && identifierChild.skuChildren.length > 0 ? (
                                                      <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-6 w-6 p-0 flex-shrink-0"
                                                        onClick={() => toggleExpand(identifierChild.id)}
                                                      >
                                                        {identifierExpanded ? (
                                                          <ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                          <ChevronRight className="h-4 w-4" />
                                                        )}
                                                      </Button>
                                                    ) : (
                                                      <div className="w-6" />
                                                    )}
                                                    
                                                    <div>
                                                      <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                                                          {identifierChild.identifierType}: {identifierChild.identifierValue}
                                                        </span>
                                                        {identifierChild.skuChildren && identifierChild.skuChildren.length > 0 && (
                                                          <Badge variant="outline" className="text-xs">
                                                            {identifierChild.skuChildren.length} SKU{identifierChild.skuChildren.length > 1 ? 's' : ''}
                                                          </Badge>
                                                        )}
                                                      </div>
                                                      <p className="text-xs text-muted-foreground">
                                                        {identifierChild.quantity} units
                                                      </p>
                                                    </div>
                                                  </div>
                                                </td>
                                                )}
                                                {columnVisibility.skuInformation && (
                                                <td className="p-4">
                                                  <Badge variant={getStatusBadgeVariant(identifierChild.status)}>
                                                    {identifierChild.status}
                                                  </Badge>
                                                </td>
                                                )}
                                                {columnVisibility.brand && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.category && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.asinMarketplaceId && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.upcEan && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.regions && selectedRegion === "global" && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.marketplaces && (
                                                <td className="p-4">
                                                  <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 text-xs"
                                                  >
                                                    {identifierChild.marketplace}
                                                  </Button>
                                                </td>
                                                )}
                                                {columnVisibility.performance && (
                                                <td className="p-4">
                                                  <div className="flex items-center gap-1">
                                                    {getPerformanceIcon(identifierChild.performance)}
                                                    <span>{identifierChild.sales}</span>
                                                  </div>
                                                </td>
                                                )}
                                                {columnVisibility.currentStock && (
                                                <td className="p-4">
                                                  <div className="font-medium">{identifierChild.quantity}</div>
                                                </td>
                                                )}
                                                {columnVisibility.expectedInventory && (
                                                <td className="p-4">
                                                  <div className="text-sm text-muted-foreground">—</div>
                                                </td>
                                                )}
                                                {columnVisibility.reorderPoint && (
                                                <td className="p-4">
                                                  <div className="text-sm text-muted-foreground">—</div>
                                                </td>
                                                )}
                                                {columnVisibility.caseQuantity && (
                                                <td className="p-4">
                                                  <div className="text-sm text-muted-foreground">—</div>
                                                </td>
                                                )}
                                                {columnVisibility.pricingCosts && (
                                                <td className="p-4">
                                                  <p className="font-medium">${identifierChild.price.toFixed(2)}</p>
                                                </td>
                                                )}
                                                {columnVisibility.supplier && (
                                                <td className="p-4">
                                                  <p className="font-medium">Yiwu Trading Hub</p>
                                                </td>
                                                )}
                                                {columnVisibility.leadTime && (
                                                <td className="p-4">
                                                  <span className="font-medium">42 days</span>
                                                </td>
                                                )}
                                                {columnVisibility.minOrderQty && (
                                                <td className="p-4">
                                                  <span className="font-medium">250 units</span>
                                                </td>
                                                )}
                                                {columnVisibility.weightDimensions && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.productStatus && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.qualityScore && (
                                                <td className="p-4">
                                                  <Badge variant="outline">N/A</Badge>
                                                </td>
                                                )}
                                                {columnVisibility.lastUpdated && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.importSource && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                {columnVisibility.actions && (
                                                <td className="p-4">
                                                  <div className="text-sm text-muted-foreground">—</div>
                                                </td>
                                                )}
                                              </tr>
                                              
                                              {/* LEVEL 6: Individual SKUs (FBA, FBM, WFS, etc.) */}
                                              {identifierExpanded && identifierChild.skuChildren && identifierChild.skuChildren.map((variation: any) => {
                                                const varStockStatus = getStockStatus(variation.quantity, variation.reorderPoint || identifierChild.reorderPoint || marketplaceChild.reorderPoint || mfskuChild.reorderPoint || regionalChild.reorderPoint);
                                                
                                                return (
                                                  <tr 
                                                    key={variation.id}
                                                    className={`border-b transition-colors bg-muted/40 ${getStockRowColor(varStockStatus)}`}
                                                  >
                                                    <td className="p-4"></td>
                                                    {columnVisibility.productDetails && (
                                                    <td className="p-4 pl-44">
                                                      <div className="flex items-center gap-3">
                                                        <div className="w-6" />
                                                        <ImageWithFallback 
                                                          src={variation.image || regionalChild.image} 
                                                          alt={variation.title || variation.name}
                                                          className="h-12 w-12 rounded-lg object-cover"
                                                        />
                                                        <div>
                                                          <div className="flex items-center gap-2 mb-1">
                                                            <ShoppingCart className="h-3 w-3 text-blue-600" />
                                                            <p className="text-sm max-w-xs break-words">{variation.marketplace}</p>
                                                            <Badge variant="outline" className="text-xs">
                                                              {variation.type}
                                                            </Badge>
                                                          </div>
                                                          <div className="flex items-center gap-2">
                                                            <p className="text-xs text-muted-foreground">
                                                              Marketplace SKU: <span className="font-mono ml-1">{variation.sku}</span>
                                                            </p>
                                                            <Button
                                                              size="sm"
                                                              variant="ghost"
                                                              className="h-5 w-5 p-0"
                                                              onClick={async () => {
                                                                const success = await copyToClipboard(variation.sku);
                                                                if (success) {
                                                                  toast.success(`Copied: ${variation.sku}`);
                                                                } else {
                                                                  promptToCopy(variation.sku, "Marketplace SKU");
                                                                }
                                                              }}
                                                            >
                                                              <Copy className="h-3 w-3" />
                                                            </Button>
                                                          </div>
                                                          {variation.asin && (
                                                            <p className="text-xs text-muted-foreground">
                                                              ASIN: {variation.asin}
                                                            </p>
                                                          )}
                                                        </div>
                                                      </div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.skuInformation && (
                                                    <td className="p-4">
                                                      <Badge variant={getStatusBadgeVariant(variation.status)}>
                                                        {variation.status}
                                                      </Badge>
                                                    </td>
                                                    )}
                                                    {columnVisibility.brand && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.category && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.asinMarketplaceId && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.upcEan && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.regions && selectedRegion === "global" && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.marketplaces && (
                                                    <td className="p-4">
                                                      <Badge variant="outline">{variation.marketplace}</Badge>
                                                    </td>
                                                    )}
                                                    {columnVisibility.performance && (
                                                    <td className="p-4">
                                                      <div className="flex items-center gap-1">
                                                        {getPerformanceIcon(variation.performance)}
                                                        <span>{variation.sales || 0}</span>
                                                      </div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.currentStock && (
                                                    <td className="p-4">
                                                      <div className="font-medium">{variation.quantity}</div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.expectedInventory && (
                                                    <td className="p-4">
                                                      <div className="text-sm text-muted-foreground">—</div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.reorderPoint && (
                                                    <td className="p-4">
                                                      <div className="text-sm text-muted-foreground">{variation.reorderPoint || regionalChild.reorderPoint || '—'}</div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.caseQuantity && (
                                                    <td className="p-4">
                                                      <div className="text-sm text-muted-foreground">—</div>
                                                    </td>
                                                    )}
                                                    {columnVisibility.pricingCosts && (
                                                    <td className="p-4">
                                                      <p className="font-medium">${variation.price.toFixed(2)}</p>
                                                    </td>
                                                    )}
                                                    {columnVisibility.supplier && (
                                                    <td className="p-4">
                                                      <p className="font-medium">Yiwu Trading Hub</p>
                                                    </td>
                                                    )}
                                                    {columnVisibility.leadTime && (
                                                    <td className="p-4">
                                                      <span className="font-medium">42 days</span>
                                                    </td>
                                                    )}
                                                    {columnVisibility.minOrderQty && (
                                                    <td className="p-4">
                                                      <span className="font-medium">250 units</span>
                                                    </td>
                                                    )}
                                                    {columnVisibility.weightDimensions && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.productStatus && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.qualityScore && (
                                                    <td className="p-4">
                                                      <Badge variant="outline">N/A</Badge>
                                                    </td>
                                                    )}
                                                    {columnVisibility.lastUpdated && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.importSource && (<td className="p-4"><p className="text-sm text-muted-foreground">—</p></td>)}
                                                    {columnVisibility.actions && (
                                                    <td className="p-4">
                                                      <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                          <Button variant="ghost" size="sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                          </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                          <DropdownMenuItem>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Edit Marketplace SKU
                                                          </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                      </DropdownMenu>
                                                    </td>
                                                    )}
                                                  </tr>
                              );
                            })}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
                          </React.Fragment>
                        );
                      })}
                      
                      {/* Render child variation rows if expanded (for non-Global SKU items) */}
                      {!item.isGlobalParent && expandedItems.has(item.id) && item.variations && item.variations.map((variation: any) => {
                        const varPendingPOs = getPendingPOsForSKU(variation.sku);
                        const varTotalPending = varPendingPOs.reduce((sum, po) => sum + po.quantity, 0);
                        const varExpectedTotal = variation.quantity + varTotalPending;
                        const varStockStatus = getStockStatus(variation.quantity, variation.reorderPoint || item.reorderPoint);
                        const varQualityScore = calculateQualityScore(variation);
                        
                        return (
                          <tr 
                            key={`${item.id}-${variation.id || variation.sku}`}
                            className={`border-b transition-colors bg-muted/20 ${getStockRowColor(varStockStatus)}`}
                          >
                            <td className="p-4"></td>
                            {columnVisibility.productDetails && (
                              <td className="p-4 pl-16">
                              <div className="flex items-center gap-3">
                                <div className="w-6" />
                                <ImageWithFallback 
                                  src={variation.image || item.image} 
                                  alt={variation.title || variation.name}
                                  className="h-12 w-12 rounded-lg object-cover"
                                />
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <p className="text-sm max-w-xs break-words">{variation.title || variation.name}</p>
                                    <Badge variant="outline" className="text-xs">
                                      {variation.type || 'Variation'}
                                    </Badge>
                                    {variation.attributes && Object.keys(variation.attributes).length > 0 && (
                                      <div className="flex gap-1">
                                        {Object.entries(variation.attributes).map(([key, value]) => (
                                          <Badge key={key} variant="secondary" className="text-xs">
                                            {key}: {value as string}
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* 🌳 HIERARCHY VIEW - Using selected SKU view preference */}
                                  <div className="mt-1">
                                    {renderSKUView(
                                      { ...item, sku: item.sku, globalSku: item.sku }, 
                                      getVariationHierarchyData(item, variation)
                                    )}
                                  </div>
                                  
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">
                                      {variation.type === 'FBA' || variation.type === 'FBM' || variation.type === 'WFS' ? 'Marketplace SKU' : 'MFSKU'}: 
                                      <span className="font-mono ml-1">{variation.sku}</span>
                                    </p>
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-5 w-5 p-0"
                                            onClick={async () => {
                                              const success = await copyToClipboard(variation.sku);
                                              if (success) {
                                                toast.success(`Copied: ${variation.sku}`);
                                              } else {
                                                const label = (variation.type === 'FBA' || variation.type === 'FBM' || variation.type === 'WFS') ? 'Marketplace SKU' : 'MFSKU';
                                                promptToCopy(variation.sku, label);
                                              }
                                            }}
                                          >
                                            <Copy className="h-3 w-3" />
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          Copy {(variation.type === 'FBA' || variation.type === 'FBM' || variation.type === 'WFS') ? 'Marketplace SKU' : 'MFSKU'}
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </div>
                                </div>
                              </div>
                            </td>
                            )}
                            {columnVisibility.skuInformation && (
                              <td className="p-4">
                              <div className="space-y-1 text-sm">
                                <p className="text-xs text-muted-foreground">
                                  {variation.type === 'FBA' || variation.type === 'FBM' || variation.type === 'WFS' ? 'Marketplace SKU' : 'MFSKU'}: 
                                  <span className="font-mono"> {variation.sku}</span>
                                </p>
                                {variation.asin && (
                                  <p className="text-xs text-muted-foreground">ASIN: <span className="font-mono">{variation.asin}</span></p>
                                )}
                                {variation.fnSku && (
                                  <p className="text-xs text-muted-foreground">MFNSKU: <span className="font-mono">{variation.fnSku}</span></p>
                                )}
                                {item.mfsku && (
                                  <p className="text-xs text-muted-foreground">Parent MFSKU: <span className="font-mono">{item.mfsku}</span></p>
                                )}
                              </div>
                            </td>
                            )}
                            {columnVisibility.brand && (
                              <td className="p-4">
                                <p className="text-sm">{getBrandDisplayName(item)}</p>
                              </td>
                            )}
                            {columnVisibility.category && (
                              <td className="p-4">
                                <p className="text-sm">{variation.category || item.category || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.asinMarketplaceId && (
                              <td className="p-4">
                                {variation.asin && (
                                  <p className="text-xs font-mono">{variation.asin}</p>
                                )}
                              </td>
                            )}
                            {columnVisibility.upcEan && (
                              <td className="p-4">
                                {(variation.upc || item.upc) && (
                                  <p className="text-xs font-mono">{variation.upc || item.upc}</p>
                                )}
                              </td>
                            )}
                            {columnVisibility.regions && selectedRegion === "global" && (
                              <td className="p-4">
                                <div className="flex gap-1">
                                  {(variation.regions || item.regions).map((region: string) => (
                                    <Badge key={region} variant="secondary" className="text-xs">
                                      {region}
                                    </Badge>
                                  ))}
                                </div>
                              </td>
                            )}
                            {columnVisibility.marketplaces && (
                              <td className="p-4">
                                <div className="flex gap-1">
                                  {(variation.marketplaces || item.marketplaces).slice(0, 3).map((marketplace: string) => (
                                    <Badge key={marketplace} variant="outline" className="text-xs">
                                      {marketplace}
                                    </Badge>
                                  ))}
                                </div>
                              </td>
                            )}
                            {columnVisibility.performance && (
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  {getPerformanceIcon(variation.performance || item.performance)}
                                  <span className="text-sm">{variation.sales || 0} sales</span>
                                </div>
                              </td>
                            )}
                            {columnVisibility.currentStock && (
                              <td className="p-4">
                                <div className="space-y-1">
                                  <p className="text-sm">{variation.quantity || 0} units</p>
                                  <Badge variant={getStatusBadgeVariant(variation.status || 'Available')} className="text-xs">
                                    {variation.status || 'Available'}
                                  </Badge>
                                </div>
                              </td>
                            )}
                            {columnVisibility.expectedInventory && (
                              <td className="p-4">
                                <div className="space-y-1">
                                  <p className="text-sm">{varExpectedTotal} units</p>
                                  {varTotalPending > 0 && (
                                    <p className="text-xs text-muted-foreground">+{varTotalPending} pending</p>
                                  )}
                                </div>
                              </td>
                            )}
                            {columnVisibility.reorderPoint && (
                              <td className="p-4">
                                <p className="text-sm">{variation.reorderPoint || item.reorderPoint} units</p>
                              </td>
                            )}
                            {columnVisibility.caseQuantity && (
                              <td className="p-4">
                                <p className="text-sm">{variation.caseQuantity || item.caseQuantity || 1}</p>
                              </td>
                            )}
                            {columnVisibility.pricingCosts && (
                              <td className="p-4">
                                <div className="space-y-1 text-sm">
                                  <p>Price: ${(variation.price || 0).toFixed(2)}</p>
                                  <p className="text-xs text-muted-foreground">COGS: ${(variation.cogs || 0).toFixed(2)}</p>
                                </div>
                              </td>
                            )}
                            {columnVisibility.supplier && (
                              <td className="p-4">
                                <p className="text-sm">{variation.supplier || item.supplier || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.leadTime && (
                              <td className="p-4">
                                <p className="text-sm">{variation.leadTime || item.leadTime || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.minOrderQty && (
                              <td className="p-4">
                                <p className="text-sm">{variation.moq || item.moq || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.weightDimensions && (
                              <td className="p-4">
                                <p className="text-sm">{variation.weight || item.weight || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.productStatus && (
                              <td className="p-4">
                                {renderListingStatus(variation.sku)}
                              </td>
                            )}
                            {columnVisibility.qualityScore && (
                              <td className="p-4">
                                <Badge 
                                  variant={getScoreBadgeVariant(varQualityScore.overallScore)}
                                  className="text-sm px-2 py-1"
                                >
                                  {varQualityScore.overallScore}
                                </Badge>
                              </td>
                            )}
                            {columnVisibility.lastUpdated && (
                              <td className="p-4">
                                <p className="text-sm">{variation.lastUpdated || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.importSource && (
                              <td className="p-4">
                                <p className="text-sm">{variation.source || '-'}</p>
                              </td>
                            )}
                            {columnVisibility.actions && (
                              <td className="p-4">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => onEditProduct?.(variation.sku || variation.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Variation
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => onEditListing(variation.id || variation.sku)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                            )}
                          </tr>
                        );
                      })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls - Always show */}
            <div className="mt-4 pt-4 border-t">
              <InventoryPaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
                onItemsPerPageChange={handleItemsPerPageChange}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SKU Relationship Viewer Dialog */}
      <SKURelationshipViewer
        open={relationshipViewerOpen}
        onOpenChange={setRelationshipViewerOpen}
        sku={selectedSKU}
      />

      {/* Marketplace Detail Popover */}
      {selectedMarketplaceDetail && (
        <MarketplaceDetailPopover
          open={marketplaceDetailOpen}
          onOpenChange={setMarketplaceDetailOpen}
          marketplace={selectedMarketplaceDetail.marketplace}
          marketplaceId={selectedMarketplaceDetail.marketplaceId}
          skus={selectedMarketplaceDetail.skus}
          productTitle={selectedMarketplaceDetail.productTitle}
          onAddSKU={(sku) => {
            handleAddMarketplaceSKU(selectedMarketplaceDetail.productId, sku);
          }}
          onUpdateSKU={(skuId, updates) => {
            handleUpdateMarketplaceSKU(selectedMarketplaceDetail.productId, skuId, updates);
          }}
          onDeleteSKU={(skuId) => {
            handleDeleteMarketplaceSKU(selectedMarketplaceDetail.productId, skuId);
          }}
        />
      )}

      {/* Product Hierarchy Editor */}
      <ProductHierarchyEditor
        open={hierarchyEditorOpen}
        onOpenChange={setHierarchyEditorOpen}
        productSku={editingHierarchySKU}
        onSave={handleHierarchySaved}
      />
    </TooltipProvider>
  );
}