import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { VisuallyHidden } from "./ui/visually-hidden";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ScrollArea } from "./ui/scroll-area";
import { 
  ArrowLeft, Upload, FileText, Image, DollarSign, Package, Building, 
  CheckCircle, AlertCircle, Users, Globe, Mail, Send, Settings,
  Shield, Target, TrendingUp, FileCheck, AlertTriangle, Clock,
  Plus, Trash2, Edit, Eye, Download, Link as LinkIcon, Check, X, XCircle,
  MoreVertical, Archive, RotateCcw, PackageX, Search, Info, ChevronDown, Sparkles, Store, Calendar
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { damService, fileToAsset } from "../utils/damService";
import { Alert, AlertDescription } from "./ui/alert";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { getOrganizationId } from '../utils/organizationConfig';
import { BrandPermissions, createPermissionsFromTemplate, PERMISSION_TEMPLATES } from '../utils/brandPermissions';
import BrandPermissionsManager from './BrandPermissionsManager';
import { TeamMemberPermissions, createTeamMemberPermissions, TEAM_MEMBER_ROLE_TEMPLATES } from '../utils/teamMemberPermissions';
import TeamMemberPermissionsManager from './TeamMemberPermissionsManager';
import AmazonStyleTeamPermissions from './AmazonStyleTeamPermissions';
import EmployeePermissionsEditor from './EmployeePermissionsEditor';
import { PermissionLevel } from '../utils/permissionLevels';
import AnimatedEpicLogo from './AnimatedEpicLogo';
import { MARKETPLACES, COUNTRIES_BY_REGION, getSuggestedMarketplaces } from '../utils/marketplaceCountryConstants';
import MarketplaceCountryGrid from './MarketplaceCountryGrid';
import ProductHierarchyMindmap from './ProductHierarchyMindmap';
import { CloudFileUploader } from './CloudFileUploader';
import { ProductHierarchyEditor } from './ProductHierarchyEditor';
import { skuHierarchyService } from '../utils/skuHierarchyService';
import { centralProductService, CentralProduct, createOrUpdateProduct } from '../utils/centralProductService';
import { useBrand } from '../contexts/BrandContext';

// API Helper Functions
const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;

async function apiFetch(endpoint: string, options: RequestInit & { silent?: boolean } = {}) {
  const { silent, ...fetchOptions } = options;
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });
    
    if (!response.ok) {
      const error = await response.text();
      // Only log errors if not in silent mode
      if (!silent) {
        console.error(`API Error (${endpoint}):`, error);
      }
      throw new Error(`API Error: ${response.status} - ${error}`);
    }
    
    return response.json();
  } catch (error) {
    // Only log errors if not in silent mode
    if (!silent) {
      console.error(`Network Error (${endpoint}):`, error);
    }
    throw error;
  }
}

async function initializeServer() {
  try {
    const response = await fetch(`${API_BASE_URL}/initialize`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    console.error('Failed to initialize server:', error);
    return false;
  }
}

async function loadBrands() {
  return apiFetch('/onboarding/brands/all');
}

async function saveBrand(brand: BrandProfile) {
  const result = await apiFetch('/onboarding/brand/create', {
    method: 'POST',
    body: JSON.stringify(brand),
  });
  return result;
}

async function updateBrandOnServer(brandId: string, updates: Partial<BrandProfile>) {
  const result = await apiFetch(`/onboarding/brand/${brandId}/update`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  return result;
}

async function deleteBrandOnServer(brandId: string, silent: boolean = false) {
  const result = await apiFetch(`/onboarding/brand/${brandId}`, {
    method: 'DELETE',
    silent,
  });
  return result;
}

interface BrandOnboardingEnhancedProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
  onEditEmployee?: (brandId: string, employeeId: string) => void;
  onEditProduct?: (brand: BrandProfile, product: ProductUpload | null, mode: 'add' | 'edit' | 'view') => void;
  onPreviewBrand?: (brandId: string) => void;
  initialBrandId?: string | null;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'BRAND_ADMIN' | 'BRAND_MANAGER' | 'BRAND_EDITOR' | 'BRAND_VIEWER' | 'CUSTOM';
  permissions: BrandPermissions; // Team member has full permission object, limited by brand
  status: "active" | "pending" | "inactive";
  addedDate: string;
}

interface ProductUpload {
  id: string;
  name: string;
  websiteLink: string;
  mfnsku: string;
  retailPrice: number;
  images: string[];
  countries: string[];
  complianceDocs: string[];
  marketplaces: string[]; // Which marketplaces this product is eligible for
  status: "draft" | "pending" | "approved" | "rejected";
  progress: number;
}

interface BrandProfile {
  id: string;
  companyName: string;
  brandName: string;
  profileImage: string;
  ein: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  
  // Finance Contact
  financeContact?: {
    name: string;
    email: string;
    phone: string;
    mobile: string;
    fax: string;
  };
  
  // Company Website
  companyWebsite?: string;
  
  // Enhanced Business Address
  businessAddress?: {
    street: string;
    city: string;
    stateProvinceRegion: string;
    zipPostalCode: string;
    country: string;
  };
  
  // Tax Information
  taxInformation?: {
    tinEin: string;
    countryOfTaxRegistration: string;
    w9FormUrl: string;
    taxExemptCertificateUrl: string;
  };
  
  // Business Details
  businessDetails?: {
    termsOfService: string;
    businessType: string;
    dateEstablished: string;
    primaryGoodsServices: string;
    preferredPaymentMethod: string;
  };
  
  // Banking Information (ACH)
  bankingInformation?: {
    bankName: string;
    bankAddress: string;
    bankPhone: string;
    accountName: string;
    accountNumber: string;
    routingNumber: string;
    swiftBicCode: string;
    iban: string;
    accountType: string;
  };
  
  // Authorization & Certification
  authorization?: {
    authorizedName: string;
    authorizedTitle: string;
    signature: string;
    signatureDate: string;
  };
  
  contract: string;
  contractAddendums: string[];
  productImages: string[];
  
  // Trademark Authorization
  trademarkAuthorizationLetter?: string;
  
  // UPC Authorization
  hasOwnUPCs?: boolean;
  upcAuthorizationLetter?: string;
  // New structure: marketplace instances organized by country (stores instance IDs)
  marketplacesByCountry: Record<string, string[]>; // e.g., { "United States": ["instance-abc123", "instance-def456"], "Canada": ["instance-xyz789"] }
  // Keep legacy fields for backward compatibility during migration
  eligibleMarketplaces?: string[];
  eligibleCountries?: string[];
  teamMembers: TeamMember[];
  products: ProductUpload[];
  goals: {
    salesTargets: number;
    marketExpansion: string[]
;
    timeline: string;
  };
  brandRegistry: {
    tmNumber: string;
    status: "pending" | "submitted" | "approved" | "not_eligible";
    trademarkStatus?: "pending" | "registered";
    transparency: boolean;
    checklist?: {
      // Section 1
      exactTrademarkName?: string;
      trademarkNumber?: string;
      trademarkCertificateFile?: string;
      productImageFile?: string;
      websiteLink?: string;
      logoFile?: string;
      // Section 2
      ownManufacturing?: boolean;
      thirdPartyManufacturer?: boolean;
      manufacturerProofFile?: string;
      invoicesFile?: string;
      // Section 3
      sellsToDistributors?: boolean;
      distributorsSellOnAmazon?: boolean;
      licensesTrademark?: boolean;
      // Section 4
      jurisdictionOfIncorporation?: string;
      cityOfRegistration?: string;
      postalCode?: string;
      identityType?: "state_entity_id" | "ein";
      stateEntityId?: string;
      employerIdentificationNumber?: string;
    };
  };
  onboardingStep: number;
  overallProgress: number;
  status: "draft" | "in_progress" | "pending_review" | "approved" | "active" | "pending_offboarding" | "sell_through" | "product_removal" | "archived";
  offboardingDetails?: {
    initiatedDate?: string;
    reason?: string;
    allowSellThrough?: boolean;
    expectedCompletionDate?: string;
  };
  permissions?: BrandPermissions; // Brand-level permissions
  internalNotes?: string; // Epic-only notes about brand goals/expectations
  createdDate: string;
  lastModified: string;
}

const ONBOARDING_STEPS = [
  { id: 1, name: "Brand Profile", icon: Building },
  { id: 2, name: "Brand Permissions", icon: Shield, adminOnly: true }, // Admin-only step
  { id: 3, name: "Team Setup", icon: Users },
  { id: 4, name: "Markets & Countries", icon: Globe },
  { id: 5, name: "Product Management", icon: Package }, // Combined: Manual, CSV, and Hierarchy View
  { id: 6, name: "Brand Registry", icon: FileCheck },
  { id: 7, name: "Final Review", icon: CheckCircle },
];

// MARKETPLACES and COUNTRIES_BY_REGION are now imported from marketplaceCountryConstants.ts

// Flatten all countries from COUNTRIES_BY_REGION for easy iteration
const COUNTRIES = Object.values(COUNTRIES_BY_REGION).flat();

const PERMISSION_OPTIONS = [
  { id: "inventory_view", name: "View Inventory" },
  { id: "inventory_edit", name: "Edit Inventory" },
  { id: "sales_view", name: "View Sales Metrics" },
  { id: "sales_export", name: "Export Sales Data" },
  { id: "listings_view", name: "View Listings" },
  { id: "listings_edit", name: "Edit Listings" },
  { id: "team_manage", name: "Manage Team Members" },
  { id: "reports_view", name: "View Reports" },
  { id: "compliance_view", name: "View Compliance Docs" },
  { id: "compliance_upload", name: "Upload Compliance Docs" },
];

// Normalize brand data to ensure all arrays exist
function normalizeBrand(brand: any): BrandProfile {
  return {
    ...brand,
    contractAddendums: brand.contractAddendums || [],
    productImages: brand.productImages || [],
    marketplacesByCountry: brand.marketplacesByCountry || {},
    eligibleMarketplaces: brand.eligibleMarketplaces || [],
    eligibleCountries: brand.eligibleCountries || [],
    teamMembers: brand.teamMembers || [],
    internalNotes: brand.internalNotes || '',
    products: brand.products || [],
    goals: brand.goals || {
      salesTargets: 0,
      marketExpansion: [],
      timeline: ""
    },
    brandRegistry: brand.brandRegistry || {
      tmNumber: "",
      status: "pending",
      trademarkStatus: "pending",
      transparency: false
    }
  };
}

export default function BrandOnboardingEnhanced({ onBack, onNavigate, onEditEmployee, onEditProduct, onPreviewBrand, initialBrandId }: BrandOnboardingEnhancedProps) {
  // Brand context for global brand state
  const brandContext = useBrand();
  
  const [activeView, setActiveView] = useState<"list" | "detail">("list");
  const [selectedBrand, setSelectedBrand] = useState<BrandProfile | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showTeamDialog, setShowTeamDialog] = useState(false);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [productDialogMode, setProductDialogMode] = useState<"add" | "edit" | "view">("add");
  const [selectedProduct, setSelectedProduct] = useState<ProductUpload | null>(null);
  const [showImageUploader, setShowImageUploader] = useState(false);
  const [showComplianceUploader, setShowComplianceUploader] = useState(false);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [productComplianceDocs, setProductComplianceDocs] = useState<string[]>([]);
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showMassUploadDialog, setShowMassUploadDialog] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedProducts, setParsedProducts] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [showSubmissionDialog, setShowSubmissionDialog] = useState(false);
  const [submissionResults, setSubmissionResults] = useState<{
    productsSubmitted: number;
    adsCreated: number;
    errors: string[];
  } | null>(null);
  const [showBrandViewPreview, setShowBrandViewPreview] = useState(false);
  const [showOffboardingDialog, setShowOffboardingDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showReactivateDialog, setShowReactivateDialog] = useState(false);
  const [offboardingType, setOffboardingType] = useState<"sell_through" | "product_removal" | null>(null);
  const [offboardingReason, setOffboardingReason] = useState("");
  const [brandToOffboard, setBrandToOffboard] = useState<BrandProfile | null>(null);
  const [brandPermissions, setBrandPermissions] = useState<BrandPermissions | null>(null);
  const [teamMemberFormData, setTeamMemberFormData] = useState({
    name: '',
    email: ''
  });
  
  // Bulk user upload state
  const [showBulkUserDialog, setShowBulkUserDialog] = useState(false);
  const [bulkUserFile, setBulkUserFile] = useState<File | null>(null);
  const [parsedUsers, setParsedUsers] = useState<Array<{
    name: string;
    email: string;
    role?: string;
    status?: 'valid' | 'invalid';
    errors?: string[];
  }>>([]);
  const [bulkValidationErrors, setBulkValidationErrors] = useState<string[]>([]);
  
  // Trademark eligibility dialog
  const [showTrademarkEligibilityDialog, setShowTrademarkEligibilityDialog] = useState(false);
  
  // Meeting dialog state
  const [showMeetingDialog, setShowMeetingDialog] = useState(false);
  
  // Product Hierarchy Editor state
  const [hierarchyEditorOpen, setHierarchyEditorOpen] = useState(false);
  const [editingHierarchySKU, setEditingHierarchySKU] = useState<string | undefined>(undefined);
  const [editingHierarchyInitialData, setEditingHierarchyInitialData] = useState<any>(undefined);
  const [meetingFormData, setMeetingFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    duration: '30',
    attendees: ''
  });
  const [isSchedulingMeeting, setIsSchedulingMeeting] = useState(false);
  
  // Unsaved changes tracking
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // File input refs
  const logoInputRef = useRef<HTMLInputElement>(null);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const contractInputRef = useRef<HTMLInputElement>(null);
  const complianceDocsInputRef = useRef<HTMLInputElement>(null);
  const addendumInputRef = useRef<HTMLInputElement>(null);
  const trademarkAuthInputRef = useRef<HTMLInputElement>(null);
  const upcAuthInputRef = useRef<HTMLInputElement>(null);

  // Mock data removed - system will use real brands from the database
  const [brands, setBrands] = useState<BrandProfile[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(true);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<"newest" | "oldest" | "a-z" | "z-a">("newest");
  
  // Card background style preference
  const [cardBackgroundStyle, setCardBackgroundStyle] = useState<"blank" | "gradient" | "logo">(() => {
    // Load from localStorage or default to 'blank'
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('brandCardBackgroundStyle');
      return (saved as "blank" | "gradient" | "logo") || "blank";
    }
    return "blank";
  });
  
  // Store extracted colors for each brand
  const [brandColors, setBrandColors] = useState<Record<string, { color1: string; color2: string }>>({});
  
  // Country search state for Markets & Countries step
  const [countrySearch, setCountrySearch] = useState("");
  
  // Products from central database
  const [brandProducts, setBrandProducts] = useState<CentralProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  
  // All products for counting (brand list view)
  const [allProducts, setAllProducts] = useState<CentralProduct[]>([]);

  // Load brands from server on mount - optimized for fast loading
  useEffect(() => {
    async function initializeData() {
      try {
        setIsLoadingBrands(true);
        
        // Load brands directly without waiting for initialization
        const response = await loadBrands();
        
        if (response && response.success && response.brands) {
          const normalizedBrands = response.brands.map(brand => normalizeBrand(brand));
          setBrands(normalizedBrands);
        } else if (response && response.brands) {
          const normalizedBrands = response.brands.map(brand => normalizeBrand(brand));
          setBrands(normalizedBrands);
        } else {
          setBrands([]);
        }
      } catch (error) {
        console.error("❌ Failed to load brands:", error);
        // Don't show error toast on first load - server might just be warming up
        setBrands([]); // Set empty array so UI shows "No brands" instead of loading forever
      } finally {
        setIsLoadingBrands(false);
      }
    }
    initializeData();
  }, []);

  // Sync brands with global BrandContext whenever they change
  useEffect(() => {
    if (brands.length > 0) {
      brandContext.setBrands(brands);
    }
  }, [brands]);

  // Sync selected brand with global context when viewing a brand
  useEffect(() => {
    if (selectedBrand && activeView === 'detail') {
      brandContext.setSelectedBrandId(selectedBrand.id);
    }
  }, [selectedBrand?.id, activeView]);

  // Save card background style preference to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('brandCardBackgroundStyle', cardBackgroundStyle);
    }
  }, [cardBackgroundStyle]);

  // Handle initial brand selection when returning from brand preview
  useEffect(() => {
    if (initialBrandId && brands.length > 0) {
      const brandToSelect = brands.find(b => b.id === initialBrandId);
      if (brandToSelect) {
        setSelectedBrand(brandToSelect);
        setActiveView('detail');
      }
    }
  }, [initialBrandId, brands]);

  // Load brand permissions when a brand is selected
  useEffect(() => {
    if (selectedBrand?.permissions) {
      setBrandPermissions(selectedBrand.permissions);
    } else if (selectedBrand) {
      setBrandPermissions(null);
    }
  }, [selectedBrand?.id]); // Only re-run when the brand ID changes
  
  // Warn user before leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && activeView === 'detail') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, activeView]);

  // Initialize central product service on mount
  // Load products when component mounts and when brand selection changes
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoadingProducts(true);
      try {
        // Initialize service if not already done
        await centralProductService.initialize();
        
        // Get all products
        const allProds = centralProductService.getAllProducts();
        setAllProducts(allProds);
        
        // Filter for current brand if one is selected
        if (selectedBrand) {
          const filtered = allProds.filter(p => 
            p.brandId === selectedBrand.id || 
            p.brand === selectedBrand.companyName ||
            p.brandName === selectedBrand.companyName
          );
          setBrandProducts(filtered);
        } else {
          setBrandProducts([]);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
        setAllProducts([]);
        setBrandProducts([]);
      } finally {
        setIsLoadingProducts(false);
      }
    };
    
    loadProducts();
    
    // Subscribe to product updates for real-time sync
    const unsubscribe = centralProductService.subscribe((products) => {
      setAllProducts(products);
      
      // Re-filter for current brand
      if (selectedBrand) {
        const filtered = products.filter(p => 
          p.brandId === selectedBrand.id || 
          p.brand === selectedBrand.companyName ||
          p.brandName === selectedBrand.companyName
        );
        setBrandProducts(filtered);
      }
    });
    
    return unsubscribe;
  }, [selectedBrand?.id, selectedBrand?.companyName]);

  const createNewBrand = async () => {
    const newBrand: BrandProfile = {
      id: `brand-${Date.now()}`,
      companyName: "New Brand",
      brandName: "",
      profileImage: "",
      ein: "",
      contactEmail: "",
      contactPhone: "",
      address: "",
      financeContact: {
        name: "",
        email: "",
        phone: "",
        mobile: "",
        fax: ""
      },
      companyWebsite: "",
      businessAddress: {
        street: "",
        city: "",
        stateProvinceRegion: "",
        zipPostalCode: "",
        country: ""
      },
      taxInformation: {
        tinEin: "",
        countryOfTaxRegistration: "",
        w9FormUrl: "",
        taxExemptCertificateUrl: ""
      },
      businessDetails: {
        termsOfService: "",
        businessType: "",
        dateEstablished: "",
        primaryGoodsServices: "",
        preferredPaymentMethod: ""
      },
      bankingInformation: {
        bankName: "",
        bankAddress: "",
        bankPhone: "",
        accountName: "",
        accountNumber: "",
        routingNumber: "",
        swiftBicCode: "",
        iban: "",
        accountType: ""
      },
      authorization: {
        authorizedName: "",
        authorizedTitle: "",
        signature: "",
        signatureDate: ""
      },
      contract: "",
      contractAddendums: [],
      productImages: [],
      marketplacesByCountry: {},
      eligibleMarketplaces: [],
      eligibleCountries: [],
      teamMembers: [],
      products: [],
      goals: {
        salesTargets: 0,
        marketExpansion: [],
        timeline: ""
      },
      brandRegistry: {
        tmNumber: "",
        status: "pending",
        trademarkStatus: "pending",
        transparency: false
      },
      onboardingStep: 1,
      overallProgress: 0,
      status: "draft",
      createdDate: new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString().split('T')[0]
    };

    try {
      // Save to database
      const response = await saveBrand(newBrand);
      
      // Use the brand returned from server (in case server modified it)
      const savedBrand = normalizeBrand(response.brand || newBrand);
      
      // Update local state
      setBrands([...brands, savedBrand]);
      setSelectedBrand(savedBrand);
      // Initialize empty permissions for new brand
      setBrandPermissions(null);
      setActiveView("detail");
      setCurrentStep(1);
      
      // ✨ Create DAM folder for this brand immediately when profile is started
      // This ensures the folder is available from the beginning for asset uploads
      const brandId = savedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      try {
        damService.createBrandFolder(brandId, savedBrand.companyName);
      } catch (err) {
        console.error('Failed to create DAM folder:', err);
      }
      
      toast.success("New brand profile created");
    } catch (error) {
      console.error("❌ Failed to create brand:", error);
      toast.error(`Failed to save brand to database: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const updateBrand = (updates: Partial<BrandProfile>) => {
    if (!selectedBrand) return;

    const updatedBrand = { ...selectedBrand, ...updates, lastModified: new Date().toISOString().split('T')[0] };
    
    // Mark as having unsaved changes
    setHasUnsavedChanges(true);
    
    // Update local state IMMEDIATELY (synchronous for responsive UI)
    setBrands(brands.map(b => b.id === selectedBrand.id ? updatedBrand : b));
    setSelectedBrand(updatedBrand);
    
    // Save to database in the background (don't await)
    // IMPORTANT: Only send the actual updates, not the entire brand object
    const updatePayload = { ...updates, lastModified: updatedBrand.lastModified };
    updateBrandOnServer(selectedBrand.id, updatePayload).catch(error => {
      console.error("Failed to update brand in database:", error);
      // Only show error if it's not a network timeout (which is common during typing)
      if (!error.message?.includes('fetch')) {
        toast.error("Changes saved locally but failed to sync to database");
      }
    });
  };

  // Sync products to hierarchy - creates root nodes for products without hierarchy entries
  const syncProductsToHierarchy = () => {
    if (!selectedBrand) return;

    const existingHierarchy = selectedBrand.productHierarchy || [];
    const existingHierarchyProductIds = new Set(
      existingHierarchy.map(node => node.sku || node.id)
    );

    const newRootNodes = brandProducts
      .filter(product => !existingHierarchyProductIds.has(product.mfsku))
      .map(product => ({
        id: `hierarchy-${product.id}`,
        name: product.productName,
        sku: product.mfsku,
        level: 'global' as const,
        metadata: {
          status: product.status || 'active',
          quantity: product.quantity || 0
        },
        children: []
      }));

    if (newRootNodes.length > 0) {
      const updatedHierarchy = [...existingHierarchy, ...newRootNodes];
      updateBrand({ productHierarchy: updatedHierarchy });
    }
  };



  // Open hierarchy editor for existing product
  const handleEditProductHierarchy = (productSku: string) => {
    setEditingHierarchySKU(productSku);
    setEditingHierarchyInitialData(undefined);
    setHierarchyEditorOpen(true);
  };

  // Handle hierarchy save
  const handleHierarchySaved = async (hierarchy: any) => {
    if (!selectedBrand) return;
    
    // Check if product already exists in Central Product Service
    const existingProduct = brandProducts.find(p => p.mfsku === hierarchy.sku);
    
    if (!existingProduct) {
      // Create new product in Central Product Service with hierarchy data attached
      const newProduct: CentralProduct = {
        id: `product-${Date.now()}`,
        productName: hierarchy.title,
        mfsku: hierarchy.sku,
        brandId: selectedBrand.id,
        brandName: selectedBrand.companyName,
        brand: selectedBrand.companyName,
        retailPrice: 0,
        imageUrl: hierarchy.mainImage || '',
        marketplaces: [],
        status: 'draft',
        quantity: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _hierarchyData: hierarchy // ✅ Attach hierarchy data to product
      };
      
      await centralProductService.addProduct(newProduct);
    } else {
      // Update existing product with the new hierarchy data
      await centralProductService.updateProduct(existingProduct.sku, {
        _hierarchyData: hierarchy // ✅ Update hierarchy data on existing product
      });
    }
    
    toast.success('Product hierarchy saved successfully!');
  };

  const handleStartOffboarding = (brand: BrandProfile) => {
    setBrandToOffboard(brand);
    setShowOffboardingDialog(true);
  };

  const handleConfirmOffboarding = async () => {
    if (!brandToOffboard || !offboardingType) return;

    try {
      const updates: Partial<BrandProfile> = {
        status: offboardingType === "sell_through" ? "sell_through" : "product_removal",
        offboardingDetails: {
          initiatedDate: new Date().toISOString(),
          reason: offboardingReason,
          allowSellThrough: offboardingType === "sell_through",
        }
      };

      // Save to database - only send the updates
      await updateBrandOnServer(brandToOffboard.id, updates);

      // Update local state
      setBrands(brands.map(b => 
        b.id === brandToOffboard.id 
          ? { ...b, ...updates, lastModified: new Date().toISOString().split('T')[0] }
          : b
      ));

      if (selectedBrand?.id === brandToOffboard.id) {
        setSelectedBrand({ ...brandToOffboard, ...updates });
      }

      toast.success(
        offboardingType === "sell_through" 
          ? "Brand moved to Sell-Through mode. Listings remain active until inventory depletes."
          : "Brand moved to Product Removal. All listings will be unpublished and ads stopped."
      );

      setShowOffboardingDialog(false);
      setBrandToOffboard(null);
      setOffboardingType(null);
      setOffboardingReason("");
    } catch (error) {
      toast.error("Failed to initiate offboarding");
      console.error("Offboarding error:", error);
    }
  };

  const handleArchiveBrand = async () => {
    if (!brandToOffboard) return;

    try {
      const updates: Partial<BrandProfile> = {
        status: "archived",
        offboardingDetails: {
          ...(brandToOffboard.offboardingDetails || {}),
          expectedCompletionDate: new Date().toISOString(),
        }
      };

      // Save to database - only send the updates
      await updateBrandOnServer(brandToOffboard.id, updates);

      setBrands(brands.map(b => 
        b.id === brandToOffboard.id 
          ? { ...b, ...updates, lastModified: new Date().toISOString().split('T')[0] }
          : b
      ));

      if (selectedBrand?.id === brandToOffboard.id) {
        setSelectedBrand({ ...brandToOffboard, ...updates });
      }

      toast.success("Brand archived. All listings removed from marketplaces and ads stopped.");
      setShowArchiveDialog(false);
      setBrandToOffboard(null);
    } catch (error) {
      toast.error("Failed to archive brand");
      console.error("Archive error:", error);
    }
  };

  const handleReactivateBrand = async () => {
    if (!brandToOffboard) return;

    try {
      const updates: Partial<BrandProfile> = {
        status: "active",
        offboardingDetails: undefined,
      };

      // Save to database - only send the updates
      await updateBrandOnServer(brandToOffboard.id, updates);

      setBrands(brands.map(b => 
        b.id === brandToOffboard.id 
          ? { ...b, ...updates, lastModified: new Date().toISOString().split('T')[0] }
          : b
      ));

      if (selectedBrand?.id === brandToOffboard.id) {
        setSelectedBrand({ ...brandToOffboard, ...updates });
      }

      toast.success("Brand reactivated. Listings and products restored.");
      setShowReactivateDialog(false);
      setBrandToOffboard(null);
    } catch (error) {
      toast.error("Failed to reactivate brand");
      console.error("Reactivation error:", error);
    }
  };

  const handleDeleteBrand = async () => {
    if (!brandToOffboard) return;

    try {
      // Check if archived for at least 30 days (data retention period)
      const archivedDate = brandToOffboard.offboardingDetails?.expectedCompletionDate;
      if (archivedDate) {
        const daysSinceArchive = Math.floor(
          (new Date().getTime() - new Date(archivedDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceArchive < 30) {
          toast.error(`Brand can only be deleted 30 days after archiving. ${30 - daysSinceArchive} days remaining.`);
          return;
        }
      }

      try {
        // Delete from database first (silent mode to avoid console errors if already deleted)
        await deleteBrandOnServer(brandToOffboard.id, true);
      } catch (deleteError: any) {
        // If brand not found (404), it's already deleted - this is fine
        if (!deleteError.message?.includes('404')) {
          throw deleteError; // Re-throw if it's not a 404
        }
        console.log('Brand already deleted from server, cleaning up local state...');
      }
      
      // Update local state
      setBrands(brands.filter(b => b.id !== brandToOffboard.id));
      
      if (selectedBrand?.id === brandToOffboard.id) {
        setSelectedBrand(null);
        setActiveView("list");
      }

      toast.success("Brand permanently deleted. All data has been removed.");
      setShowDeleteDialog(false);
      setBrandToOffboard(null);
    } catch (error) {
      toast.error("Failed to delete brand from database");
      console.error("Delete error:", error);
    }
  };

  // Removed cleanup functions - they were causing product disappearance issues

  const calculateProgress = () => {
    if (!selectedBrand) return 0;

    let totalPoints = 0;
    let completedPoints = 0;

    // Step 1: Brand Profile (30 points total)
    totalPoints += 30;
    let brandProfilePoints = 0;
    
    // Required fields (20 points)
    if (selectedBrand.companyName) brandProfilePoints += 5;
    if (selectedBrand.ein) brandProfilePoints += 5;
    if (selectedBrand.contactEmail) brandProfilePoints += 5;
    if (selectedBrand.contactPhone) brandProfilePoints += 5;
    
    // Important fields (10 points)
    if (selectedBrand.address) brandProfilePoints += 3;
    if (selectedBrand.profileImage) brandProfilePoints += 3;
    if (selectedBrand.contract) brandProfilePoints += 4;
    
    completedPoints += brandProfilePoints;

    // Step 2: Brand Permissions (10 points) - Admin only, but still tracked
    totalPoints += 10;
    if (brandPermissions || selectedBrand.permissions) {
      completedPoints += 10;
    }

    // Step 3: Team Setup (15 points)
    totalPoints += 15;
    const teamMembers = selectedBrand.teamMembers || [];
    if (teamMembers.length > 0) {
      completedPoints += 10; // Has team members
      // Bonus points for active team members
      const activeMembers = teamMembers.filter(tm => tm.status === 'active').length;
      completedPoints += Math.min(5, activeMembers * 1); // Up to 5 bonus points
    }

    // Step 4: Markets & Countries (15 points)
    totalPoints += 15;
    const marketplaceEntries = Object.entries(selectedBrand.marketplacesByCountry || {});
    const hasMarketplaces = marketplaceEntries.some(([_, marketplaces]) => marketplaces.length > 0);
    if (hasMarketplaces) {
      completedPoints += 10; // Has at least one marketplace
      // Bonus for multiple countries/marketplaces
      const countriesWithMarketplaces = marketplaceEntries.filter(([_, m]) => m.length > 0).length;
      completedPoints += Math.min(5, countriesWithMarketplaces);
    }

    // Step 5: Product Management (20 points)
    totalPoints += 20;
    if (brandProducts.length > 0) {
      completedPoints += 10; // Has products
      
      // Check product completeness - handle both interfaces (ProductUpload and CentralProduct)
      const completeProducts = brandProducts.filter(p => {
        const hasName = (p as any).productName || (p as any).name || (p as any).title;
        const hasSku = (p as any).mfsku || (p as any).mfnsku || (p as any).sku || (p as any).mfrSku;
        const hasPrice = ((p as any).retailPrice || (p as any).price || 0) > 0;
        const hasImages = ((p as any).images || (p as any).productImages || []).length > 0;
        const hasMarketplaces = ((p as any).marketplaces || []).length > 0;
        
        return hasName && hasSku && hasPrice && hasImages && hasMarketplaces;
      }).length;
      
      const productCompletionRatio = brandProducts.length > 0 ? completeProducts / brandProducts.length : 0;
      completedPoints += Math.round(productCompletionRatio * 10); // Up to 10 points for complete products
    }

    // Step 6: Brand Registry (10 points)
    totalPoints += 10;
    if (selectedBrand.brandRegistry?.tmNumber) {
      completedPoints += 7;
      if (selectedBrand.brandRegistry?.transparency) {
        completedPoints += 3; // Bonus for transparency
      }
    }

    // Step 7: Goals & Launch Prep (Optional but tracked - 0 points, doesn't affect %)
    // This is tracked separately and doesn't block activation
    
    return Math.round((completedPoints / totalPoints) * 100);
  };

  const getProgressBreakdown = () => {
    if (!selectedBrand) return [];

    const breakdown: Array<{ section: string; completed: number; total: number; percentage: number; status: 'complete' | 'partial' | 'empty' }> = [];

    // Brand Profile
    let brandProfilePoints = 0;
    const brandProfileTotal = 30;
    if (selectedBrand.companyName) brandProfilePoints += 5;
    if (selectedBrand.ein) brandProfilePoints += 5;
    if (selectedBrand.contactEmail) brandProfilePoints += 5;
    if (selectedBrand.contactPhone) brandProfilePoints += 5;
    if (selectedBrand.address) brandProfilePoints += 3;
    if (selectedBrand.profileImage) brandProfilePoints += 3;
    if (selectedBrand.contract) brandProfilePoints += 4;
    breakdown.push({
      section: 'Brand Profile',
      completed: brandProfilePoints,
      total: brandProfileTotal,
      percentage: Math.round((brandProfilePoints / brandProfileTotal) * 100),
      status: brandProfilePoints === brandProfileTotal ? 'complete' : brandProfilePoints > 0 ? 'partial' : 'empty'
    });

    // Brand Permissions
    const permissionsPoints = (brandPermissions || selectedBrand.permissions) ? 10 : 0;
    breakdown.push({
      section: 'Brand Permissions',
      completed: permissionsPoints,
      total: 10,
      percentage: permissionsPoints * 10,
      status: permissionsPoints === 10 ? 'complete' : 'empty'
    });

    // Team Setup
    let teamPoints = 0;
    const teamMembers = selectedBrand.teamMembers || [];
    if (teamMembers.length > 0) {
      teamPoints += 10;
      const activeMembers = teamMembers.filter(tm => tm.status === 'active').length;
      teamPoints += Math.min(5, activeMembers * 1);
    }
    breakdown.push({
      section: 'Team Setup',
      completed: teamPoints,
      total: 15,
      percentage: Math.round((teamPoints / 15) * 100),
      status: teamPoints === 15 ? 'complete' : teamPoints > 0 ? 'partial' : 'empty'
    });

    // Markets & Countries
    let marketPoints = 0;
    const marketplaceEntries = Object.entries(selectedBrand.marketplacesByCountry || {});
    const hasMarketplaces = marketplaceEntries.some(([_, marketplaces]) => marketplaces.length > 0);
    if (hasMarketplaces) {
      marketPoints += 10;
      const countriesWithMarketplaces = marketplaceEntries.filter(([_, m]) => m.length > 0).length;
      marketPoints += Math.min(5, countriesWithMarketplaces);
    }
    breakdown.push({
      section: 'Markets & Countries',
      completed: marketPoints,
      total: 15,
      percentage: Math.round((marketPoints / 15) * 100),
      status: marketPoints === 15 ? 'complete' : marketPoints > 0 ? 'partial' : 'empty'
    });

    // Product Management
    let productPoints = 0;
    if (brandProducts.length > 0) {
      productPoints += 10;
      const completeProducts = brandProducts.filter(p => {
        const hasName = (p as any).productName || (p as any).name || (p as any).title;
        const hasSku = (p as any).mfsku || (p as any).mfnsku || (p as any).sku || (p as any).mfrSku;
        const hasPrice = ((p as any).retailPrice || (p as any).price || 0) > 0;
        const hasImages = ((p as any).images || (p as any).productImages || []).length > 0;
        const hasMarketplaces = ((p as any).marketplaces || []).length > 0;
        return hasName && hasSku && hasPrice && hasImages && hasMarketplaces;
      }).length;
      const productCompletionRatio = brandProducts.length > 0 ? completeProducts / brandProducts.length : 0;
      productPoints += Math.round(productCompletionRatio * 10);
    }
    breakdown.push({
      section: 'Product Management',
      completed: productPoints,
      total: 20,
      percentage: Math.round((productPoints / 20) * 100),
      status: productPoints === 20 ? 'complete' : productPoints > 0 ? 'partial' : 'empty'
    });

    // Brand Registry
    let registryPoints = 0;
    if (selectedBrand.brandRegistry?.tmNumber) {
      registryPoints += 7;
      if (selectedBrand.brandRegistry?.transparency) {
        registryPoints += 3;
      }
    }
    breakdown.push({
      section: 'Brand Registry',
      completed: registryPoints,
      total: 10,
      percentage: Math.round((registryPoints / 10) * 100),
      status: registryPoints === 10 ? 'complete' : registryPoints > 0 ? 'partial' : 'empty'
    });

    return breakdown;
  };

  const sendInvitation = (email: string) => {
    toast.success(`Invitation sent to ${email}`);
    setShowInviteDialog(false);
  };

  const handleScheduleMeeting = async () => {
    if (!meetingFormData.title || !meetingFormData.date || !meetingFormData.time || !meetingFormData.attendees) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSchedulingMeeting(true);

    try {
      // Check if we have a stored Google Calendar token
      let accessToken = localStorage.getItem('google_calendar_token');
      let tokenExpiry = localStorage.getItem('google_calendar_token_expiry');
      
      // If no token or expired, we need to authenticate
      if (!accessToken || (tokenExpiry && new Date(tokenExpiry) < new Date())) {
        
        // Store project ID in localStorage for OAuth callback
        localStorage.setItem('epic_project_id', projectId);
        
        // Get the OAuth URL
        const authUrlResponse = await apiFetch('/calendar/auth-url', {
          method: 'GET'
        });
        
        if (!authUrlResponse.success) {
          if (authUrlResponse.setupRequired) {
            toast.error(
              <div>
                <div className="font-medium">Google Calendar Setup Required</div>
                <div className="text-sm mt-1">Contact your administrator to configure Google Calendar integration</div>
              </div>,
              { duration: 5000 }
            );
          } else {
            toast.error('Google Calendar is not configured. Please contact your administrator.');
          }
          setIsSchedulingMeeting(false);
          return;
        }
        
        // Set up message listener BEFORE opening the window
        // Wait for OAuth callback with improved timeout and error handling
        const token = await new Promise<string>((resolve, reject) => {
          let isResolved = false;
          let authWindow: Window | null = null;
          
          const cleanup = () => {
            if (checkClosed) clearInterval(checkClosed);
            if (timeout) clearTimeout(timeout);
            window.removeEventListener('message', messageHandler);
          };
          
          // Listen for OAuth completion message FIRST
          const messageHandler = (event: MessageEvent) => {
            if (event.data.type === 'google-calendar-auth-success') {
              isResolved = true;
              cleanup();
              
              // Don't close immediately - let callback page handle it
              setTimeout(() => authWindow?.close(), 500);
              
              resolve(event.data.accessToken);
            } else if (event.data.type === 'google-calendar-auth-error') {
              isResolved = true;
              cleanup();
              authWindow?.close();
              reject(new Error(event.data.error || 'Authorization failed'));
            }
          };
          
          // Add listener before opening window
          window.addEventListener('message', messageHandler);
          
          // NOW open the popup
          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;
          
          authWindow = window.open(
            authUrlResponse.authUrl,
            'Google Calendar Authorization',
            `width=${width},height=${height},left=${left},top=${top}`
          );
          
          if (!authWindow) {
            cleanup();
            toast.error('Failed to open authorization window. Please allow popups for this site.');
            setIsSchedulingMeeting(false);
            reject(new Error('Failed to open popup'));
            return;
          }
          
          // Check if window is closed
          const checkClosed = setInterval(() => {
            try {
              // Check if window is closed (with null check)
              if (authWindow && authWindow.closed && !isResolved) {
                cleanup();
                reject(new Error('Authorization window was closed. Please try again.'));
              }
            } catch (e) {
              // Ignore errors checking window state
            }
          }, 1000); // Check every 1 second
          
          // Timeout after 2 minutes
          const timeout = setTimeout(() => {
            if (!isResolved) {
              cleanup();
              authWindow?.close();
              reject(new Error('Authorization timed out after 2 minutes. Please try again.'));
            }
          }, 120000); // 2 minutes
        });
        
        accessToken = token;
        localStorage.setItem('google_calendar_token', token);
        localStorage.setItem('google_calendar_token_expiry', new Date(Date.now() + 3600000).toISOString());
      }

      // Combine date and time into ISO format
      const startDateTime = new Date(`${meetingFormData.date}T${meetingFormData.time}`);
      const endDateTime = new Date(startDateTime.getTime() + parseInt(meetingFormData.duration) * 60000);

      // Always include beka@epicglobalinc.com for all brand registry meetings
      const attendeesList = meetingFormData.attendees.split(',').map(email => email.trim());
      const bekaEmail = 'beka@epicglobalinc.com';
      if (!attendeesList.includes(bekaEmail)) {
        attendeesList.push(bekaEmail);
      }

      // Check calendar availability for all attendees (especially Beka)
      const availabilityCheck = await apiFetch('/calendar/check-availability', {
        method: 'POST',
        body: JSON.stringify({
          startDateTime: startDateTime.toISOString(),
          endDateTime: endDateTime.toISOString(),
          attendees: attendeesList,
          accessToken
        })
      });

      if (availabilityCheck.success) {
        const { availability, allFree } = availabilityCheck;
        
        // Check if Beka is busy
        const bekaAvailability = availability[bekaEmail];
        if (bekaAvailability && !bekaAvailability.isFree) {
          const conflicts = bekaAvailability.conflicts || [];
          const conflictTimes = conflicts.map((c: any) => {
            const start = new Date(c.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const end = new Date(c.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `${start} - ${end}`;
          }).join(', ');
          
          toast.warning(
            <div>
              <div className="font-medium">⚠️ Scheduling Conflict Detected</div>
              <div className="text-sm mt-1">
                Beka (beka@epicglobalinc.com) has a conflict at this time
                {conflictTimes && <div className="mt-1 text-xs">Busy: {conflictTimes}</div>}
              </div>
              <div className="text-sm mt-2">
                The meeting will still be created, but Beka may need to reschedule.
              </div>
            </div>,
            { duration: 8000 }
          );
        }

        // Check for other attendee conflicts
        const busyAttendees = Object.entries(availability)
          .filter(([email, data]: [string, any]) => email !== bekaEmail && !data.isFree)
          .map(([email]) => email);
      }

      const response = await apiFetch('/calendar/create-event', {
        method: 'POST',
        body: JSON.stringify({
          summary: meetingFormData.title,
          description: meetingFormData.description,
          startDateTime: startDateTime.toISOString(),
          endDateTime: endDateTime.toISOString(),
          attendees: attendeesList,
          brandName: selectedBrand?.companyName || 'Brand Onboarding',
          accessToken
        })
      });

      if (response.success) {
        toast.success(
          <div>
            <div className="font-medium">Meeting scheduled successfully!</div>
            <div className="text-sm mt-1">Calendar invitations sent to all attendees</div>
            {response.meetLink && (
              <a 
                href={response.meetLink} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline block mt-1"
              >
                Join Google Meet →
              </a>
            )}
          </div>
        );
        setShowMeetingDialog(false);
        setMeetingFormData({
          title: '',
          description: '',
          date: '',
          time: '',
          duration: '30',
          attendees: ''
        });
      } else {
        if (response.needsAuth) {
          // Clear stored token and retry
          localStorage.removeItem('google_calendar_token');
          localStorage.removeItem('google_calendar_token_expiry');
          toast.error('Google Calendar authorization expired. Please try again.');
        } else {
          toast.error(response.error || 'Failed to schedule meeting');
        }
      }
    } catch (error) {
      console.error('Failed to schedule meeting:', error);
      toast.error(error.message || 'Failed to schedule meeting. Please try again.');
    } finally {
      setIsSchedulingMeeting(false);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBrand) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
      const savedAsset = damService.addAsset(assetData);
      
      updateBrand({ profileImage: savedAsset.url });
      toast.success('Logo uploaded and saved to Digital Asset Manager!');
    } catch (error) {
      toast.error('Failed to upload logo');
      console.error('Upload error:', error);
    }
  };

  const addTeamMember = (member: Omit<TeamMember, "id" | "addedDate" | "status">) => {
    if (!selectedBrand) return;

    const newMember: TeamMember = {
      ...member,
      id: `tm-${Date.now()}`,
      addedDate: new Date().toISOString().split('T')[0],
      status: "pending"
    };

    updateBrand({
      teamMembers: [...selectedBrand.teamMembers, newMember]
    });

    toast.success(`Team member ${member.name} added`);
    setShowTeamDialog(false);
  };

  const removeTeamMember = (memberId: string) => {
    if (!selectedBrand) return;

    updateBrand({
      teamMembers: (selectedBrand.teamMembers || []).filter(m => m.id !== memberId)
    });

    toast.success("Team member removed");
  };

  // Load products from central database for current brand
  const loadBrandProducts = async () => {
    if (!selectedBrand?.id) return;
    
    try {
      setIsLoadingProducts(true);
      console.log(`📦 Loading products for brand: ${selectedBrand.companyName} (${selectedBrand.id})`);
      
      // Get products from central service
      const products = centralProductService.getProductsByBrand(selectedBrand.id);
      
      console.log(`✅ Loaded ${products.length} products for brand ${selectedBrand.companyName}`);
      setBrandProducts(products);
    } catch (error) {
      console.error('❌ Failed to load brand products:', error);
      toast.error('Failed to load products');
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const handleContractUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBrand) return;

    // Validate file type (PDF, DOC, DOCX)
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
      const savedAsset = damService.addAsset(assetData);
      
      updateBrand({ contract: savedAsset.url });
      toast.success('Contract uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload contract');
      console.error('Upload error:', error);
    }
  };

  const handleProductImagesUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !selectedBrand) return;

    const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast.error('Please upload image files');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      const uploadedUrls: string[] = [];

      for (const file of imageFiles) {
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 5MB limit`);
          continue;
        }

        const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
        const savedAsset = damService.addAsset(assetData);
        uploadedUrls.push(savedAsset.url);
      }

      // Add uploaded images to the brand's productImages array
      const existingImages = selectedBrand.productImages || [];
      const updatedImages = [...existingImages, ...uploadedUrls];
      updateBrand({ productImages: updatedImages });

      toast.success(`${uploadedUrls.length} image(s) uploaded successfully!`);
      return uploadedUrls;
    } catch (error) {
      toast.error('Failed to upload images');
      console.error('Upload error:', error);
    }
  };

  const handleComplianceDocsUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !selectedBrand) return;

    const validTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ];

    const validFiles = Array.from(files).filter(f => validTypes.includes(f.type));
    
    if (validFiles.length === 0) {
      toast.error('Please upload PDF, Word, or image files');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      const uploadedUrls: string[] = [];

      for (const file of validFiles) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 10MB limit`);
          continue;
        }

        const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
        const savedAsset = damService.addAsset(assetData);
        uploadedUrls.push(savedAsset.url);
      }

      toast.success(`${uploadedUrls.length} compliance document(s) uploaded successfully!`);
      // Store in temporary state or pass to product creation
      return uploadedUrls;
    } catch (error) {
      toast.error('Failed to upload compliance documents');
      console.error('Upload error:', error);
    }
  };

  const handleAddendumUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBrand) return;

    // Validate file type (PDF, DOC, DOCX)
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\s+/g, '-');
      const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
      const savedAsset = damService.addAsset(assetData);
      
      // Add to contractAddendums array
      const updatedAddendums = [...selectedBrand.contractAddendums, savedAsset.url];
      updateBrand({ contractAddendums: updatedAddendums });
      
      toast.success('Contract addendum uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload addendum');
      console.error('Upload error:', error);
    }
  };

  const removeAddendum = (index: number) => {
    if (!selectedBrand) return;
    
    const updatedAddendums = selectedBrand.contractAddendums.filter((_, idx) => idx !== index);
    updateBrand({ contractAddendums: updatedAddendums });
    toast.success('Addendum removed');
  };

  const handleTrademarkAuthUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBrand) return;

    // Validate file type (PDF, DOC, DOCX)
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\\s+/g, '-');
      const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
      const savedAsset = damService.addAsset(assetData);
      
      updateBrand({ trademarkAuthorizationLetter: savedAsset.url });
      
      toast.success('Trademark authorization letter uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload trademark authorization letter');
      console.error('Upload error:', error);
    }
  };

  const handleUpcAuthUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBrand) return;

    // Validate file type (PDF, DOC, DOCX)
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }

    try {
      const brandId = selectedBrand.companyName.toLowerCase().replace(/\\s+/g, '-');
      const assetData = await fileToAsset(file, brandId, undefined, 'brand-onboarding');
      const savedAsset = damService.addAsset(assetData);
      
      updateBrand({ upcAuthorizationLetter: savedAsset.url });
      
      toast.success('UPC authorization letter uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload UPC authorization letter');
      console.error('Upload error:', error);
    }
  };

  const removeProductImage = (index: number) => {
    if (!selectedBrand) return;
    
    const updatedImages = selectedBrand.productImages.filter((_, idx) => idx !== index);
    updateBrand({ productImages: updatedImages });
    toast.success('Product image removed');
  };

  const downloadTemplate = () => {
    const headers = [
      // Basic Product Information
      "Product Name*",
      "MFNSKU*",
      "UPC/EAN",
      "Brand",
      
      // Product Details
      "Description",
      "Category",
      "Website Link",
      
      // Pricing & Geography
      "Retail Price*",
      "Countries (comma separated)",
      
      // Item Dimensions (separate columns for easy mapping)
      "Item Length",
      "Item Width",
      "Item Height",
      "Item Weight",
      
      // Package Dimensions (separate columns for easy mapping)
      "Package Length",
      "Package Width",
      "Package Height",
      "Package Weight",
      
      // Units
      "Dimension Unit",
      "Weight Unit",
      
      // Compliance & Regulatory
      "HS Code",
      "Country of Origin",
      "Compliance Notes",
      
      // Media & Documentation
      "Image URLs (comma separated)",
      "Compliance Doc Names (comma separated)"
    ];

    // Only include headers, no example data
    const csvContent = headers.join(",");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `product_upload_template_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Template downloaded");
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const lines = text.split("\n").filter(line => line.trim());
    if (lines.length < 2) {
      setValidationErrors(["File is empty or invalid"]);
      return;
    }

    const headers = lines[0].split(",").map(h => h.trim());
    const products: any[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.trim());
      
      // Skip empty rows
      if (values.every(v => !v)) continue;

      // Map to template columns:
      // 0: Product Name*, 1: MFNSKU/MFR SKU*, 2: UPC, 3: Description, 4: Category, 5: Website Link,
      // 6: Retail Price*, 7: Countries, 8-11: Item dimensions, 12-15: Package dimensions,
      // 16: Dimension Unit, 17: Weight Unit, 18: HS Code, 19: Country of Origin, 20: Compliance Notes,
      // 21: Image URLs, 22: Compliance Doc Names
      
      const productName = values[0];
      const mfnsku = values[1];
      const upc = values[2] || "";
      const description = values[3] || "";
      const category = values[4] || "";
      const websiteLink = values[5] || "";
      const retailPrice = parseFloat(values[6]) || 0;
      const countries = values[7] ? values[7].split(";").map(c => c.trim()) : [];
      
      // Item dimensions
      const itemLength = values[8] || "";
      const itemWidth = values[9] || "";
      const itemHeight = values[10] || "";
      const itemWeight = values[11] || "";
      
      // Package dimensions
      const packageLength = values[12] || "";
      const packageWidth = values[13] || "";
      const packageHeight = values[14] || "";
      const packageWeight = values[15] || "";
      
      // Units
      const dimensionUnit = values[16] || "inches";
      const weightUnit = values[17] || "lbs";
      
      // Compliance
      const hsCode = values[18] || "";
      const countryOfOrigin = values[19] || "";
      const complianceNotes = values[20] || "";
      
      // Media
      const imageUrls = values[21] ? values[21].split(";").map(u => u.trim()) : [];
      const complianceDocs = values[22] ? values[22].split(";").map(d => d.trim()) : [];
      
      // Build dimensions object
      const dimensions = itemLength && itemWidth && itemHeight
        ? { length: parseFloat(itemLength), width: parseFloat(itemWidth), height: parseFloat(itemHeight), unit: dimensionUnit }
        : undefined;
      
      const weight = itemWeight ? `${itemWeight} ${weightUnit}` : "";

      // Validation
      if (!productName) {
        errors.push(`Row ${i + 1}: Product Name is required`);
        continue;
      }
      if (!mfnsku) {
        errors.push(`Row ${i + 1}: MFNSKU is required`);
        continue;
      }
      if (!retailPrice || retailPrice <= 0) {
        errors.push(`Row ${i + 1}: Valid Retail Price is required`);
        continue;
      }

      products.push({
        name: productName,
        mfnsku,
        websiteLink,
        retailPrice,
        countries,
        description,
        category,
        weight,
        dimensions,
        upc,
        hsCode,
        countryOfOrigin,
        complianceNotes,
        images: imageUrls,
        complianceDocs,
        // Additional fields
        itemLength,
        itemWidth,
        itemHeight,
        itemWeight,
        packageLength,
        packageWidth,
        packageHeight,
        packageWeight,
        dimensionUnit,
        weightUnit
      });
    }

    setParsedProducts(products);
    setValidationErrors(errors);

    if (products.length > 0) {
      toast.success(`${products.length} product(s) parsed successfully`);
    }
    if (errors.length > 0) {
      toast.error(`${errors.length} validation error(s) found`);
    }
  };

  const importProducts = async () => {
    if (!selectedBrand || parsedProducts.length === 0) return;

    try {
      toast.loading(`Importing ${parsedProducts.length} products...`, { id: 'import-products' });
      
      let successCount = 0;
      let errorCount = 0;
      let updatedCount = 0;
      
      for (const p of parsedProducts) {
        try {
          // Convert to CentralProduct format
          const centralProduct: CentralProduct = {
            sku: p.mfnsku,
            mfrSku: p.mfnsku, // Also store as MFSKU for duplicate detection
            title: p.name,
            brand: selectedBrand.companyName,
            brandId: selectedBrand.id,
            brandName: selectedBrand.companyName,
            description: p.description,
            price: p.retailPrice,
            upc: p.upc,
            images: p.images || [],
            regions: p.countries || [],
            marketplaces: p.marketplaces || [],
            category: p.category,
            weight: p.weight,
            dimensions: typeof p.dimensions === 'string' ? { formatted: p.dimensions } : p.dimensions,
            productStatus: 'live',
            importSource: 'csv',
            isImported: true,
            complianceNotes: p.complianceNotes,
            // Custom fields for compliance
            customFields: {
              hsCode: p.hsCode,
              countryOfOrigin: p.countryOfOrigin,
              complianceDocs: p.complianceDocs || []
            }
          };
          
          // 🎯 SMART CREATE/UPDATE: Check for duplicates and update existing products
          // This prevents creating draft duplicates when re-importing the same products
          const result = await createOrUpdateProduct(centralProduct, {
            updateIfExists: true,
            mergeStrategy: 'fill_missing' // Fill in missing fields from CSV data
          });
          
          if (result.wasUpdated) {
            console.log(`✏️ Updated existing product: ${result.existingProduct?.sku} with data from CSV`);
            updatedCount++;
          } else {
            console.log(`✨ Created new product: ${result.product.sku}`);
          }
          
          successCount++;
          
        } catch (error) {
          console.error(`Failed to import product ${p.mfnsku}:`, error);
          errorCount++;
        }
      }
      
      if (successCount > 0) {
        const createdCount = successCount - updatedCount;
        if (updatedCount > 0 && createdCount > 0) {
          toast.success(`✅ ${createdCount} created, ${updatedCount} updated (merged with existing)`, { id: 'import-products' });
        } else if (updatedCount > 0) {
          toast.success(`✅ ${updatedCount} product(s) updated with new data`, { id: 'import-products' });
        } else {
          toast.success(`✅ ${createdCount} new product(s) created`, { id: 'import-products' });
        }
      }
      if (errorCount > 0) {
        toast.error(`❌ ${errorCount} product(s) failed to import`, { id: 'import-products' });
      }
      
      setShowMassUploadDialog(false);
      setUploadedFile(null);
      setParsedProducts([]);
      setValidationErrors([]);
      
      // Products will appear automatically via subscription
      
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import products', { id: 'import-products' });
    }
  };

  const exportProducts = () => {
    if (!selectedBrand || !brandProducts?.length) {
      toast.error("No products to export");
      return;
    }

    const headers = [
      "Product Name",
      "SKU",
      "Price",
      "Status",
      "Regions",
      "Marketplaces",
      "Image Count"
    ];

    const rows = brandProducts.map(p => [
      p.title || '',
      p.mfrSku || p.sku || '',
      p.price?.toString() || '0',
      p.productStatus || 'draft',
      (p.regions || []).join(";"),
      (p.marketplaces || []).join(";"),
      (p.images?.length || 0).toString()
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${selectedBrand.companyName}_products_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Products exported");
  };

  const handleBrandApproval = async () => {
    if (!selectedBrand) return;

    setIsSubmitting(true);
    setShowSubmissionDialog(true);
    setSubmissionProgress(0);

    const errors: string[] = [];
    let productsSubmitted = 0;
    let adsCreated = 0;

    try {
      // Step 1: Submit all products to Amazon (10%)
      setSubmissionProgress(10);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call

      for (const product of brandProducts) {
        try {
          // Simulate Amazon SP-API product submission
          await new Promise(resolve => setTimeout(resolve, 500));
          productsSubmitted++;
          
          setSubmissionProgress(10 + (productsSubmitted / brandProducts.length) * 40);
        } catch (error) {
          errors.push(`Failed to submit product ${product.productName}`);
        }
      }

      // Step 2: Create advertising campaigns (50%)
      setSubmissionProgress(50);
      await new Promise(resolve => setTimeout(resolve, 1000));

      const amazonProducts = brandProducts.filter(p => 
        p.marketplaces?.some(m => m.toLowerCase().includes('amazon'))
      );

      for (const product of amazonProducts) {
        try {
          // Simulate creating Sponsored Products campaign
          await new Promise(resolve => setTimeout(resolve, 300));
          adsCreated++;
          
          setSubmissionProgress(50 + (adsCreated / amazonProducts.length) * 30);
        } catch (error) {
          errors.push(`Failed to create ads for product ${product.productName}`);
        }
      }

      // Step 3: Update brand status to Active (90%)
      setSubmissionProgress(90);
      await new Promise(resolve => setTimeout(resolve, 500));

      updateBrand({
        status: 'active',
        overallProgress: 100,
        onboardingStep: 8
      });

      // DAM folder was already created when brand profile was started
      
      // Complete (100%)
      setSubmissionProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500));

      setSubmissionResults({
        productsSubmitted,
        adsCreated,
        errors
      });

      if (errors.length === 0) {
        toast.success(
          `Brand activated! ${productsSubmitted} products are now available in the system.`,
          {
            description: 'Products are ready for marketplace sync and order management',
            duration: 8000
          }
        );
        
        // Log completion
        console.log('✅ BRAND ACTIVATION COMPLETE');
        console.log(`📦 ${productsSubmitted} products activated`);
        console.log(`🏷️ Brand: ${selectedBrand.companyName}`);
        console.log(`✨ Status: Active and ready for operations`);
      } else {
        toast.warning(
          `Brand submitted with ${errors.length} errors.`,
          {
            description: `${productsSubmitted} products sent successfully. Check console for error details.`,
            duration: 8000
          }
        );
        console.error('⚠️ Submission completed with errors:', errors);
      }

    } catch (error) {
      console.error('Brand approval error:', error);
      toast.error('Failed to complete brand activation');
      errors.push('Unexpected error during activation');
      setSubmissionResults({
        productsSubmitted,
        adsCreated,
        errors
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Team Member Management Functions
  const handleAddTeamMember = (teamMemberPerms: TeamMemberPermissions) => {
    if (!selectedBrand || !brandPermissions) return;
    
    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      name: teamMemberFormData.name,
      email: teamMemberFormData.email,
      role: teamMemberPerms.role,
      permissions: teamMemberPerms,
      status: 'pending',
      addedDate: new Date().toISOString()
    };
    
    updateBrand({
      teamMembers: [...(selectedBrand.teamMembers || []), newMember]
    });
    
    setShowTeamDialog(false);
    setTeamMemberFormData({ name: '', email: '' });
    setEditingTeamMember(null);
    toast.success(`${newMember.name} added to team`);
  };
  
  const handleEditTeamMember = (member: TeamMember) => {
    setEditingTeamMember(member);
    setTeamMemberFormData({
      name: member.name,
      email: member.email
    });
    setShowTeamDialog(true);
  };
  
  const handleUpdateTeamMember = (teamMemberPerms: TeamMemberPermissions) => {
    if (!selectedBrand || !editingTeamMember) return;
    
    const updatedMembers = selectedBrand.teamMembers.map(m => 
      m.id === editingTeamMember.id 
        ? {
            ...m,
            name: teamMemberFormData.name,
            email: teamMemberFormData.email,
            role: teamMemberPerms.role,
            permissions: teamMemberPerms
          }
        : m
    );
    
    updateBrand({ teamMembers: updatedMembers });
    
    setShowTeamDialog(false);
    setTeamMemberFormData({ name: '', email: '' });
    setEditingTeamMember(null);
    toast.success('Team member updated');
  };
  
  const handleRemoveTeamMember = (memberId: string) => {
    if (!selectedBrand) return;
    
    const updatedMembers = selectedBrand.teamMembers.filter(m => m.id !== memberId);
    updateBrand({ teamMembers: updatedMembers });
    toast.success('Team member removed');
  };
  
  // Bulk User Upload Functions
  const downloadBulkUserTemplate = () => {
    const csvContent = [
      'Name,Email,Role (Optional)',
      'John Smith,john.smith@example.com,BRAND_ADMIN',
      'Jane Doe,jane.doe@example.com,BRAND_MANAGER',
      'Bob Johnson,bob.johnson@example.com,BRAND_EDITOR',
      'Alice Williams,alice.williams@example.com,BRAND_VIEWER',
      '',
      '# Valid Roles: BRAND_ADMIN, BRAND_MANAGER, BRAND_EDITOR, BRAND_VIEWER',
      '# If role is not specified, permissions will need to be configured manually'
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk_users_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('Template downloaded');
  };
  
  const parseBulkUserCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('#'));
      
      if (lines.length < 2) {
        toast.error('CSV file is empty or invalid');
        return;
      }
      
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const nameIndex = headers.findIndex(h => h.includes('name'));
      const emailIndex = headers.findIndex(h => h.includes('email'));
      const roleIndex = headers.findIndex(h => h.includes('role'));
      
      if (nameIndex === -1 || emailIndex === -1) {
        toast.error('CSV must contain Name and Email columns');
        return;
      }
      
      const users = [];
      const errors = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const name = values[nameIndex] || '';
        const email = values[emailIndex] || '';
        const role = roleIndex !== -1 ? values[roleIndex] : '';
        
        const userErrors = [];
        if (!name) userErrors.push('Name is required');
        if (!email) userErrors.push('Email is required');
        if (email && !email.includes('@')) userErrors.push('Invalid email format');
        
        const validRoles = ['BRAND_ADMIN', 'BRAND_MANAGER', 'BRAND_EDITOR', 'BRAND_VIEWER', ''];
        if (role && !validRoles.includes(role.toUpperCase())) {
          userErrors.push(`Invalid role: ${role}`);
        }
        
        users.push({
          name,
          email,
          role: role.toUpperCase() || 'CUSTOM',
          status: userErrors.length > 0 ? 'invalid' : 'valid',
          errors: userErrors
        });
        
        if (userErrors.length > 0) {
          errors.push(`Row ${i + 1}: ${userErrors.join(', ')}`);
        }
      }
      
      setParsedUsers(users as any);
      setBulkValidationErrors(errors);
      
      if (errors.length === 0) {
        toast.success(`${users.length} users parsed successfully`);
      } else {
        toast.warning(`${users.filter((u: any) => u.status === 'valid').length} valid users, ${errors.length} errors found`);
      }
    };
    
    reader.onerror = () => {
      toast.error('Error reading file');
    };
    
    reader.readAsText(file);
  };
  
  const handleBulkAddUsers = () => {
    if (!selectedBrand) return;
    
    const validUsers = parsedUsers.filter(u => u.status === 'valid');
    
    if (validUsers.length === 0) {
      toast.error('No valid users to add');
      return;
    }
    
    const newMembers: TeamMember[] = validUsers.map(user => ({
      id: `tm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: user.name,
      email: user.email,
      role: (user.role || 'CUSTOM') as any,
      status: 'pending',
      permissions: {} as any,
      addedDate: new Date().toISOString()
    }));
    
    updateBrand({
      teamMembers: [...(selectedBrand.teamMembers || []), ...newMembers]
    });
    
    toast.success(`${validUsers.length} users added successfully`);
    setShowBulkUserDialog(false);
    setBulkUserFile(null);
    setParsedUsers([]);
    setBulkValidationErrors([]);
  };
  
  const getStepStatus = (stepNumber: number) => {
    if (!selectedBrand) return "pending";
    if (selectedBrand.onboardingStep > stepNumber) return "completed";
    if (selectedBrand.onboardingStep === stepNumber) return "current";
    return "pending";
  };
  
  // Get product count for a brand from central database
  const getProductCountByBrand = (brandId: string): number => {
    const brand = brands.find(b => b.id === brandId);
    const brandName = brand?.companyName;
    
    return allProducts.filter(p => 
      p.brandId === brandId || 
      (brandName && (p.brand === brandName || p.brandName === brandName))
    ).length;
  };

  // Extract dominant colors from brand logo
  useEffect(() => {
    if (cardBackgroundStyle !== 'gradient') return;
    
    const extractColorsForBrands = async () => {
      for (const brand of brands) {
        if (!brand.profileImage || brandColors[brand.id]) continue;
        
        try {
          const img = document.createElement('img');
          img.crossOrigin = 'anonymous';
          img.src = brand.profileImage;
          
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });
          
          // Create canvas to analyze image
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;
          
          // Use small size for performance
          canvas.width = 50;
          canvas.height = 50;
          ctx.drawImage(img, 0, 0, 50, 50);
          
          const imageData = ctx.getImageData(0, 0, 50, 50);
          const data = imageData.data;
          
          // Enhanced color extraction: Find dominant colors with better contrast
          const colorMap = new Map<string, number>();
          
          // Sample pixels and count color occurrences (skip white/near-white pixels)
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];
            
            // Skip transparent and very light pixels
            if (a < 128 || (r > 240 && g > 240 && b > 240)) continue;
            
            // Bucket colors to reduce variation (every 30 values)
            const bucketR = Math.floor(r / 30) * 30;
            const bucketG = Math.floor(g / 30) * 30;
            const bucketB = Math.floor(b / 30) * 30;
            const colorKey = `${bucketR},${bucketG},${bucketB}`;
            
            colorMap.set(colorKey, (colorMap.get(colorKey) || 0) + 1);
          }
          
          // Get top colors sorted by frequency
          const sortedColors = Array.from(colorMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
          
          // Calculate color difference
          const getColorDifference = (rgb1: string, rgb2: string) => {
            const [r1, g1, b1] = rgb1.split(',').map(Number);
            const [r2, g2, b2] = rgb2.split(',').map(Number);
            
            return Math.sqrt(
              Math.pow(r2 - r1, 2) + 
              Math.pow(g2 - g1, 2) + 
              Math.pow(b2 - b1, 2)
            );
          };
          
          // Find two colors with good contrast
          let color1Str = sortedColors[0]?.[0] || '100,100,100';
          let color2Str = color1Str;
          
          // Find the most contrasting color
          let maxDiff = 0;
          for (let i = 1; i < sortedColors.length; i++) {
            const diff = getColorDifference(color1Str, sortedColors[i][0]);
            if (diff > maxDiff) {
              maxDiff = diff;
              color2Str = sortedColors[i][0];
            }
          }
          
          // If colors are too similar (difference < 80), use white as second color
          const MIN_CONTRAST = 80;
          if (maxDiff < MIN_CONTRAST) {
            color2Str = '255,255,255';
          }
          
          const color1 = `rgb(${color1Str})`;
          const color2 = `rgb(${color2Str})`;
          
          setBrandColors(prev => ({
            ...prev,
            [brand.id]: { color1, color2 }
          }));
        } catch (error) {
          console.error(`Failed to extract colors for brand ${brand.companyName}:`, error);
        }
      }
    };
    
    extractColorsForBrands();
  }, [brands, cardBackgroundStyle]);

  // Get card background styling based on selected style and brand logo
  const getCardBackgroundStyle = (brand: BrandProfile) => {
    if (cardBackgroundStyle === 'gradient' && brand.profileImage) {
      const colors = brandColors[brand.id];
      
      if (colors) {
        // Use extracted colors for a diagonal gradient from top-left to bottom-right
        return {
          background: `linear-gradient(135deg, ${colors.color1} 0%, ${colors.color2} 100%)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      } else {
        // Fallback while colors are being extracted
        return {
          background: `
            linear-gradient(135deg, rgba(255,255,255,0.75) 0%, transparent 50%, rgba(255,255,255,0.75) 100%),
            url(${brand.profileImage})
          `,
          backgroundSize: '100%, cover',
          backgroundPosition: 'center, center',
          backgroundRepeat: 'no-repeat, no-repeat',
        };
      }
    } else if (cardBackgroundStyle === 'logo' && brand.profileImage) {
      return {
        background: `url(${brand.profileImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: '0.12',
        position: 'absolute' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none' as const,
        zIndex: 0,
      };
    }
    return {}; // blank style - no background
  };

  const renderStepContent = () => {
    if (!selectedBrand) return null;

    switch (currentStep) {
      case 1: // Brand Profile
        return (
          <ScrollArea className="h-[700px] pr-4">
            <div className="space-y-6">
              {/* Logo Upload */}
              <div className="flex flex-col items-center gap-4">
                <Label>Company Logo</Label>
                {selectedBrand.profileImage && (
                  <ImageWithFallback
                    src={selectedBrand.profileImage}
                    alt={selectedBrand.companyName}
                    className="h-32 w-32 rounded-lg object-cover"
                  />
                )}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <Button 
                  variant="outline"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Logo
                </Button>
                <p className="text-xs text-muted-foreground">
                  Uploaded to Digital Asset Manager
                </p>
              </div>

              {/* Basic Company Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-[#7cb342]" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Company Name *</Label>
                      <Input
                        value={selectedBrand.companyName}
                        onChange={(e) => updateBrand({ companyName: e.target.value })}
                        placeholder="Your Company Inc."
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Brand Name *</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2"
                                onClick={async () => {
                                  // Save current brand
                                  await saveBrand();
                                  setHasUnsavedChanges(false);
                                  toast.success("Brand saved");
                                  
                                  // Create new brand
                                  const newBrandId = `brand_${Date.now()}`;
                                  const newBrand: BrandProfile = {
                                    id: newBrandId,
                                    companyName: '',
                                    brandName: '',
                                    ein: '',
                                    address: '',
                                    city: '',
                                    state: '',
                                    zipCode: '',
                                    country: '',
                                    phone: '',
                                    email: '',
                                    website: '',
                                    status: 'pending_review',
                                    onboardingStep: 1,
                                    createdAt: new Date().toISOString(),
                                    updatedAt: new Date().toISOString(),
                                    profileImage: '',
                                    businessLicense: '',
                                    taxDocuments: '',
                                    insuranceCertificate: '',
                                    complianceDocuments: [],
                                    teamMembers: [],
                                    products: [],
                                    notes: '',
                                    notifications: [],
                                    targetMarketplaces: [],
                                    targetCountries: [],
                                    productCategories: [],
                                    permissions: createPermissionsFromTemplate('full_access')
                                  };
                                  
                                  setSelectedBrand(newBrand);
                                  setCurrentStep(1);
                                  toast.success("Ready to create new brand");
                                }}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Save & Create New Brand</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Input
                        value={selectedBrand.brandName || ''}
                        onChange={(e) => updateBrand({ brandName: e.target.value })}
                        placeholder="Your Brand Name"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Company Website</Label>
                    <Input
                      type="url"
                      value={selectedBrand.companyWebsite || ''}
                      onChange={(e) => updateBrand({ companyWebsite: e.target.value })}
                      placeholder="https://www.yourcompany.com"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Contact Email *</Label>
                      <Input
                        type="email"
                        value={selectedBrand.contactEmail}
                        onChange={(e) => updateBrand({ contactEmail: e.target.value })}
                        placeholder="contact@company.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Phone</Label>
                      <Input
                        value={selectedBrand.contactPhone}
                        onChange={(e) => updateBrand({ contactPhone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-[#7cb342]" />
                    Business Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Street Address</Label>
                    <Input
                      value={selectedBrand.businessAddress?.street || ''}
                      onChange={(e) => updateBrand({ 
                        businessAddress: { ...(selectedBrand.businessAddress || { street: '', city: '', stateProvinceRegion: '', zipPostalCode: '', country: '' }), street: e.target.value }
                      })}
                      placeholder="123 Business Street"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input
                        value={selectedBrand.businessAddress?.city || ''}
                        onChange={(e) => updateBrand({ 
                          businessAddress: { ...(selectedBrand.businessAddress || { street: '', city: '', stateProvinceRegion: '', zipPostalCode: '', country: '' }), city: e.target.value }
                        })}
                        placeholder="New York"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>State/Province/Region</Label>
                      <Input
                        value={selectedBrand.businessAddress?.stateProvinceRegion || ''}
                        onChange={(e) => updateBrand({ 
                          businessAddress: { ...(selectedBrand.businessAddress || { street: '', city: '', stateProvinceRegion: '', zipPostalCode: '', country: '' }), stateProvinceRegion: e.target.value }
                        })}
                        placeholder="NY"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>ZIP/Postal Code</Label>
                      <Input
                        value={selectedBrand.businessAddress?.zipPostalCode || ''}
                        onChange={(e) => updateBrand({ 
                          businessAddress: { ...(selectedBrand.businessAddress || { street: '', city: '', stateProvinceRegion: '', zipPostalCode: '', country: '' }), zipPostalCode: e.target.value }
                        })}
                        placeholder="10001"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Country</Label>
                      <Input
                        value={selectedBrand.businessAddress?.country || ''}
                        onChange={(e) => updateBrand({ 
                          businessAddress: { ...(selectedBrand.businessAddress || { street: '', city: '', stateProvinceRegion: '', zipPostalCode: '', country: '' }), country: e.target.value }
                        })}
                        placeholder="United States"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-[#7cb342]" />
                    Business Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Terms of Service / Payment Terms</Label>
                    <Textarea
                      value={selectedBrand.businessDetails?.termsOfService || ''}
                      onChange={(e) => updateBrand({ 
                        businessDetails: { ...(selectedBrand.businessDetails || { termsOfService: '', businessType: '', dateEstablished: '', primaryGoodsServices: '', preferredPaymentMethod: '' }), termsOfService: e.target.value }
                      })}
                      placeholder="Net 30, Net 60, etc."
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Business Type</Label>
                      <Select
                        value={selectedBrand.businessDetails?.businessType || ''}
                        onValueChange={(value) => updateBrand({ 
                          businessDetails: { ...(selectedBrand.businessDetails || { termsOfService: '', businessType: '', dateEstablished: '', primaryGoodsServices: '', preferredPaymentMethod: '' }), businessType: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="corporation">Corporation</SelectItem>
                          <SelectItem value="llc">LLC</SelectItem>
                          <SelectItem value="partnership">Partnership</SelectItem>
                          <SelectItem value="sole_proprietorship">Sole Proprietorship</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Date Established</Label>
                      <Input
                        type="date"
                        value={selectedBrand.businessDetails?.dateEstablished || ''}
                        onChange={(e) => updateBrand({ 
                          businessDetails: { ...(selectedBrand.businessDetails || { termsOfService: '', businessType: '', dateEstablished: '', primaryGoodsServices: '', preferredPaymentMethod: '' }), dateEstablished: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Primary Goods/Services Offered</Label>
                    <Textarea
                      value={selectedBrand.businessDetails?.primaryGoodsServices || ''}
                      onChange={(e) => updateBrand({ 
                        businessDetails: { ...(selectedBrand.businessDetails || { termsOfService: '', businessType: '', dateEstablished: '', primaryGoodsServices: '', preferredPaymentMethod: '' }), primaryGoodsServices: e.target.value }
                      })}
                      placeholder="Describe your primary products or services"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Preferred Method of Payment</Label>
                    <Select
                      value={selectedBrand.businessDetails?.preferredPaymentMethod || ''}
                      onValueChange={(value) => updateBrand({ 
                        businessDetails: { ...(selectedBrand.businessDetails || { termsOfService: '', businessType: '', dateEstablished: '', primaryGoodsServices: '', preferredPaymentMethod: '' }), preferredPaymentMethod: value }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ach">ACH (Electronic Transfer)</SelectItem>
                        <SelectItem value="wire">Wire Transfer</SelectItem>
                        <SelectItem value="check">Check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Tax Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#ff8c42]" />
                    Tax Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>TIN/EIN *</Label>
                      <Input
                        value={selectedBrand.taxInformation?.tinEin || selectedBrand.ein}
                        onChange={(e) => updateBrand({ 
                          taxInformation: { ...(selectedBrand.taxInformation || { tinEin: '', countryOfTaxRegistration: '', w9FormUrl: '', taxExemptCertificateUrl: '' }), tinEin: e.target.value },
                          ein: e.target.value
                        })}
                        placeholder="12-3456789"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Country of Tax Registration</Label>
                      <Input
                        value={selectedBrand.taxInformation?.countryOfTaxRegistration || ''}
                        onChange={(e) => updateBrand({ 
                          taxInformation: { ...(selectedBrand.taxInformation || { tinEin: '', countryOfTaxRegistration: '', w9FormUrl: '', taxExemptCertificateUrl: '' }), countryOfTaxRegistration: e.target.value }
                        })}
                        placeholder="United States"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>W-9 Form</Label>
                    <Input
                      value={selectedBrand.taxInformation?.w9FormUrl || ''}
                      onChange={(e) => updateBrand({ 
                        taxInformation: { ...(selectedBrand.taxInformation || { tinEin: '', countryOfTaxRegistration: '', w9FormUrl: '', taxExemptCertificateUrl: '' }), w9FormUrl: e.target.value }
                      })}
                      placeholder="Upload or paste URL to completed W-9 form"
                    />
                    <p className="text-xs text-muted-foreground">
                      Download blank form: <a href="https://www.irs.gov/pub/irs-pdf/fw9.pdf" target="_blank" rel="noopener noreferrer" className="text-[#7cb342] hover:underline">IRS W-9 Form</a>
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Epic Global Tax Exempt Certificate</Label>
                    <Input
                      value={selectedBrand.taxInformation?.taxExemptCertificateUrl || ''}
                      onChange={(e) => updateBrand({ 
                        taxInformation: { ...(selectedBrand.taxInformation || { tinEin: '', countryOfTaxRegistration: '', w9FormUrl: '', taxExemptCertificateUrl: '' }), taxExemptCertificateUrl: e.target.value }
                      })}
                      placeholder="URL to tax exempt certificate"
                    />
                    <p className="text-xs text-muted-foreground">
                      View our certificate: <a href="#" className="text-[#7cb342] hover:underline">Epic Global Tax Exempt Certificate</a>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Finance Contact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-[#ff8c42]" />
                    Finance Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Finance Contact Name</Label>
                    <Input
                      value={selectedBrand.financeContact?.name || ''}
                      onChange={(e) => updateBrand({ 
                        financeContact: { ...(selectedBrand.financeContact || { name: '', email: '', phone: '', mobile: '', fax: '' }), name: e.target.value }
                      })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input
                        type="email"
                        value={selectedBrand.financeContact?.email || ''}
                        onChange={(e) => updateBrand({ 
                          financeContact: { ...(selectedBrand.financeContact || { name: '', email: '', phone: '', mobile: '', fax: '' }), email: e.target.value }
                        })}
                        placeholder="finance@company.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input
                        value={selectedBrand.financeContact?.phone || ''}
                        onChange={(e) => updateBrand({ 
                          financeContact: { ...(selectedBrand.financeContact || { name: '', email: '', phone: '', mobile: '', fax: '' }), phone: e.target.value }
                        })}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Mobile Number</Label>
                      <Input
                        value={selectedBrand.financeContact?.mobile || ''}
                        onChange={(e) => updateBrand({ 
                          financeContact: { ...(selectedBrand.financeContact || { name: '', email: '', phone: '', mobile: '', fax: '' }), mobile: e.target.value }
                        })}
                        placeholder="+1 (555) 987-6543"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Fax Number</Label>
                      <Input
                        value={selectedBrand.financeContact?.fax || ''}
                        onChange={(e) => updateBrand({ 
                          financeContact: { ...(selectedBrand.financeContact || { name: '', email: '', phone: '', mobile: '', fax: '' }), fax: e.target.value }
                        })}
                        placeholder="+1 (555) 123-4568"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Banking Information for ACH */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-[#ff8c42]" />
                    Vendor ACH Payment Authorization
                  </CardTitle>
                  <CardDescription>
                    Authorization Agreement for Direct Deposit (ACH Credit)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      I hereby authorize Epic Global Inc. to initiate credit entries to the account listed below for payments owed.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Bank Name</Label>
                      <Input
                        value={selectedBrand.bankingInformation?.bankName || ''}
                        onChange={(e) => updateBrand({ 
                          bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), bankName: e.target.value }
                        })}
                        placeholder="Bank of America"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Bank Address</Label>
                      <Input
                        value={selectedBrand.bankingInformation?.bankAddress || ''}
                        onChange={(e) => updateBrand({ 
                          bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), bankAddress: e.target.value }
                        })}
                        placeholder="123 Bank St, City, State, ZIP"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Bank Phone Number</Label>
                      <Input
                        value={selectedBrand.bankingInformation?.bankPhone || ''}
                        onChange={(e) => updateBrand({ 
                          bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), bankPhone: e.target.value }
                        })}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Account Name</Label>
                      <Input
                        value={selectedBrand.bankingInformation?.accountName || ''}
                        onChange={(e) => updateBrand({ 
                          bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), accountName: e.target.value }
                        })}
                        placeholder="Your Company Inc."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Bank Account Number</Label>
                        <Input
                          type="password"
                          value={selectedBrand.bankingInformation?.accountNumber || ''}
                          onChange={(e) => updateBrand({ 
                            bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), accountNumber: e.target.value }
                          })}
                          placeholder="••••••••••"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Bank Routing Number (ABA)</Label>
                        <Input
                          value={selectedBrand.bankingInformation?.routingNumber || ''}
                          onChange={(e) => updateBrand({ 
                            bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), routingNumber: e.target.value }
                          })}
                          placeholder="021000021"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>SWIFT / BIC Code (International)</Label>
                        <Input
                          value={selectedBrand.bankingInformation?.swiftBicCode || ''}
                          onChange={(e) => updateBrand({ 
                            bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), swiftBicCode: e.target.value }
                          })}
                          placeholder="BOFAUS3N"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>IBAN (International)</Label>
                        <Input
                          value={selectedBrand.bankingInformation?.iban || ''}
                          onChange={(e) => updateBrand({ 
                            bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), iban: e.target.value }
                          })}
                          placeholder="GB29 NWBK 6016 1331 9268 19"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Account Type</Label>
                      <Select
                        value={selectedBrand.bankingInformation?.accountType || ''}
                        onValueChange={(value) => updateBrand({ 
                          bankingInformation: { ...(selectedBrand.bankingInformation || { bankName: '', bankAddress: '', bankPhone: '', accountName: '', accountNumber: '', routingNumber: '', swiftBicCode: '', iban: '', accountType: '' }), accountType: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="checking">Checking</SelectItem>
                          <SelectItem value="savings">Savings</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Authorization & Certification */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#7cb342]" />
                    Authorizations & Certification
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      I certify that I am an authorized representative of the above company and authorized to provide the banking information listed. 
                      I agree to notify Epic Global Inc. immediately of any changes to the banking details.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Authorized Name</Label>
                      <Input
                        value={selectedBrand.authorization?.authorizedName || ''}
                        onChange={(e) => updateBrand({ 
                          authorization: { ...(selectedBrand.authorization || { authorizedName: '', authorizedTitle: '', signature: '', signatureDate: '' }), authorizedName: e.target.value }
                        })}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={selectedBrand.authorization?.authorizedTitle || ''}
                        onChange={(e) => updateBrand({ 
                          authorization: { ...(selectedBrand.authorization || { authorizedName: '', authorizedTitle: '', signature: '', signatureDate: '' }), authorizedTitle: e.target.value }
                        })}
                        placeholder="CEO, CFO, etc."
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Signature</Label>
                      <Input
                        value={selectedBrand.authorization?.signature || ''}
                        onChange={(e) => updateBrand({ 
                          authorization: { ...(selectedBrand.authorization || { authorizedName: '', authorizedTitle: '', signature: '', signatureDate: '' }), signature: e.target.value }
                        })}
                        placeholder="Type full name to sign"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={selectedBrand.authorization?.signatureDate || ''}
                        onChange={(e) => updateBrand({ 
                          authorization: { ...(selectedBrand.authorization || { authorizedName: '', authorizedTitle: '', signature: '', signatureDate: '' }), signatureDate: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Separator />

              {/* Contract Documents */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#7cb342]" />
                    Contract Documents
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Contract Document</Label>
                    <div className="flex items-center gap-2">
                      <Input value={selectedBrand.contract} readOnly placeholder="No contract uploaded" />
                      <Button variant="outline" onClick={() => contractInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload
                      </Button>
                      <input
                        ref={contractInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleContractUpload}
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Contract Addendums</Label>
                    {(selectedBrand.contractAddendums || []).map((addendum, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input value={addendum} readOnly />
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => removeAddendum(idx)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => addendumInputRef.current?.click()}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Addendum
                    </Button>
                    <input
                      ref={addendumInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleAddendumUpload}
                      className="hidden"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Trademark Letter of Authorization */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-[#7cb342]" />
                    Trademark Letter of Authorization
                  </CardTitle>
                  <CardDescription>
                    Not required for brand registry, required for selling on Amazon
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Download the template, fill it out completely, sign it, and upload the completed document.
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => {
                        // In a real implementation, this would download the actual template
                        toast.info('Download trademark authorization template');
                      }}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Template
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Upload Completed Authorization Letter</Label>
                    <div className="flex items-center gap-2">
                      <Input 
                        value={selectedBrand.trademarkAuthorizationLetter || ''} 
                        readOnly 
                        placeholder="No letter uploaded" 
                      />
                      <Button 
                        variant="outline" 
                        onClick={() => trademarkAuthInputRef.current?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload
                      </Button>
                      <input
                        ref={trademarkAuthInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleTrademarkAuthUpload}
                        className="hidden"
                      />
                    </div>
                    {selectedBrand.trademarkAuthorizationLetter && (
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>Letter uploaded successfully</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* UPC Letter of Authorization */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-[#ff8c42]" />
                    UPC Letter of Authorization
                  </CardTitle>
                  <CardDescription>
                    Required if you don't own your UPC codes
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Do you have your own UPCs?</Label>
                    <Select
                      value={selectedBrand.hasOwnUPCs?.toString() || 'true'}
                      onValueChange={(value) => updateBrand({ 
                        hasOwnUPCs: value === 'true',
                        // Clear UPC auth letter if they have their own UPCs
                        upcAuthorizationLetter: value === 'true' ? undefined : selectedBrand.upcAuthorizationLetter
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes, I own my UPCs</SelectItem>
                        <SelectItem value="false">No, I need UPCs</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedBrand.hasOwnUPCs === false && (
                    <>
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Since you don't have UPCs, you'll need to provide a UPC Letter of Authorization.
                        </AlertDescription>
                      </Alert>

                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => {
                            // In a real implementation, this would download the actual template
                            toast.info('Download UPC authorization template');
                          }}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download Template
                        </Button>
                      </div>

                      <div className="space-y-2">
                        <Label>Upload Completed UPC Authorization Letter</Label>
                        <div className="flex items-center gap-2">
                          <Input 
                            value={selectedBrand.upcAuthorizationLetter || ''} 
                            readOnly 
                            placeholder="No letter uploaded" 
                          />
                          <Button 
                            variant="outline" 
                            onClick={() => upcAuthInputRef.current?.click()}
                          >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload
                          </Button>
                          <input
                            ref={upcAuthInputRef}
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleUpcAuthUpload}
                            className="hidden"
                          />
                        </div>
                        {selectedBrand.upcAuthorizationLetter && (
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span>Letter uploaded successfully</span>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {selectedBrand.hasOwnUPCs === true && (
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-900">
                        Great! Since you own your UPCs, no authorization letter is required.
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>

              <Separator />

              {/* Epic-Only Internal Notes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-amber-600" />
                    Internal Notes
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help ml-2" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">These notes are only visible to Epic Global team members.<br/>Use this to track brand goals, expectations, or any internal information.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className="bg-amber-50 border-amber-200">
                    <Shield className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-900">
                      <strong>Epic-Only:</strong> This field is private and will never be shown to the brand.
                    </AlertDescription>
                  </Alert>
                  <Textarea
                    value={selectedBrand.internalNotes || ''}
                    onChange={(e) => updateBrand({ internalNotes: e.target.value })}
                    placeholder="Enter internal notes about brand goals, expectations, special requirements, etc."
                    rows={4}
                    className="resize-y"
                  />
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        );

      case 2: // Brand Permissions (Admin Only)
        return (
          <div className="space-y-6">
            <Alert className="bg-blue-50 border-blue-200">
              <Shield className="h-4 w-4 text-blue-600" />
              <AlertDescription>
                <strong className="text-blue-900">Admin-Only Step:</strong> This section is only visible to Epic Global administrators. Configure what data and features this brand team can access.
              </AlertDescription>
            </Alert>

            {!brandPermissions ? (
              // Step 1: Quick Template Selection
              <Card>
                <CardHeader>
                  <CardTitle>Select Permission Template</CardTitle>
                  <CardDescription>Choose a starting template, then customize individual permissions below</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-start" 
                      onClick={() => { 
                        const perms = createPermissionsFromTemplate(selectedBrand.id, selectedBrand.companyName, 'STANDARD_PARTNER'); 
                        setBrandPermissions(perms); 
                        toast.success('Applied Standard Partner template - now customize below'); 
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="h-4 w-4 text-blue-600" />
                        <span>Standard Partner</span>
                        <Badge variant="secondary" className="ml-auto">Recommended</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground text-left">
                        Can manage products & advertising, limited financial data
                      </span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-start" 
                      onClick={() => { 
                        const perms = createPermissionsFromTemplate(selectedBrand.id, selectedBrand.companyName, 'FULL_ACCESS'); 
                        setBrandPermissions(perms); 
                        toast.success('Applied Full Access template - now customize below'); 
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="h-4 w-4 text-green-600" />
                        <span>Full Access</span>
                      </div>
                      <span className="text-xs text-muted-foreground text-left">
                        Complete access to all features and data
                      </span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-start" 
                      onClick={() => { 
                        const perms = createPermissionsFromTemplate(selectedBrand.id, selectedBrand.companyName, 'LIMITED_PARTNER'); 
                        setBrandPermissions(perms); 
                        toast.success('Applied Limited Partner template - now customize below'); 
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Shield className="h-4 w-4 text-orange-600" />
                        <span>Limited Partner</span>
                      </div>
                      <span className="text-xs text-muted-foreground text-left">
                        Restricted access, view-only for most features
                      </span>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-auto py-4 flex flex-col items-start" 
                      onClick={() => { 
                        const perms = createPermissionsFromTemplate(selectedBrand.id, selectedBrand.companyName, 'READ_ONLY'); 
                        setBrandPermissions(perms); 
                        toast.success('Applied Read-Only template - now customize below'); 
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Eye className="h-4 w-4 text-gray-600" />
                        <span>Read-Only</span>
                      </div>
                      <span className="text-xs text-muted-foreground text-left">
                        View-only access, cannot modify data
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              // Step 2: Granular Permissions Manager
              <div className="space-y-4">
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="text-sm">
                        Template applied! Fine-tune individual permissions below, or proceed to the next step.
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <BrandPermissionsManager
                  brandId={selectedBrand.id}
                  brandName={selectedBrand.companyName}
                  initialPermissions={brandPermissions}
                  onSave={(updatedPerms) => {
                    setBrandPermissions(updatedPerms);
                    // Also save to the brand object
                    updateBrand({ permissions: updatedPerms });
                    toast.success('Permissions updated successfully');
                  }}
                  readOnly={false}
                />

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setBrandPermissions(null);
                    toast.info('Cleared permissions - select a new template');
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Start Over with Different Template
                </Button>
              </div>
            )}
          </div>
        );

      case 3: // Team Setup
        return (
          <div className="space-y-6">
            {!brandPermissions && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription>
                  <strong>Brand permissions not configured.</strong> Team member permissions will be limited by brand permissions. Configure brand permissions in Step 2 first.
                </AlertDescription>
              </Alert>
            )}
            
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription className="mt-1">
                      Add, remove, or update users who can access your account. There are four types of users: Owners are the original creators of the selling account. 
                      This user can't be granted or revoked. Administrators have the ability to grant or revoke the access of either users.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline"
                      onClick={() => setShowBulkUserDialog(true)}
                      disabled={!brandPermissions}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Bulk Add Users
                    </Button>
                    <Button 
                      onClick={() => setShowTeamDialog(true)}
                      disabled={!brandPermissions}
                      className="bg-[#ff9900] hover:bg-[#ff9900]/90 text-white"
                    >
                      Add Employee
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {(selectedBrand.teamMembers || []).length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b">
                        <TableHead>Name</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Email Address</TableHead>
                        <TableHead>Phone Number</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(selectedBrand.teamMembers || []).map((member) => (
                        <TableRow key={member.id}>
                          <TableCell 
                            className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer" 
                            onClick={() => {
                              if (onEditEmployee && selectedBrand) {
                                onEditEmployee(selectedBrand.id, member.id);
                              }
                            }}
                          >
                            {member.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{member.title || '—'}</TableCell>
                          <TableCell className="text-muted-foreground">{member.email}</TableCell>
                          <TableCell className="text-muted-foreground">{member.phone || '—'}</TableCell>
                          <TableCell>
                            <Badge variant={
                              member.status === "active" ? "default" :
                              member.status === "pending" ? "secondary" : "outline"
                            }>
                              {member.status === "active" ? "Active" : member.status === "pending" ? "Pending" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                  if (onEditEmployee && selectedBrand) {
                                    onEditEmployee(selectedBrand.id, member.id);
                                  }
                                }}
                                className="h-8"
                              >
                                Edit
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <ChevronDown className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleRemoveTeamMember(member.id)} className="text-red-600">
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Remove User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg mb-2">No Team Members Yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Add team members to collaborate on this brand
                    </p>
                    <Button onClick={() => setShowTeamDialog(true)} disabled={!brandPermissions}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Employee
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 4: // Markets & Countries
        return (
          <MarketplaceCountryGrid
            marketplacesByCountry={selectedBrand.marketplacesByCountry}
            onUpdate={(marketplacesByCountry) => updateBrand({ marketplacesByCountry })}
          />
        );

      case 5: // Product Management (Manual, CSV, Hierarchy View)
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg">Product Management</h3>
              <p className="text-sm text-muted-foreground">
                Add products manually, upload via CSV, or visualize your product hierarchy
              </p>
            </div>

            <Tabs defaultValue="manual" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="csv">CSV Upload</TabsTrigger>
                <TabsTrigger value="hierarchy">Hierarchy View</TabsTrigger>
              </TabsList>

              {/* Tab 1: Manual Entry */}
              <TabsContent value="manual" className="space-y-6 mt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base">Product List</h4>
                    <p className="text-sm text-muted-foreground">
                      Manually add and manage products one at a time
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={exportProducts}>
                      <Download className="mr-2 h-4 w-4" />
                      Export Products
                    </Button>
                    <Button onClick={() => {
                      console.log('➕ Add Product clicked (top button):', {
                        hasOnEditProduct: !!onEditProduct,
                        hasSelectedBrand: !!selectedBrand,
                        brandName: selectedBrand?.companyName,
                        brandId: selectedBrand?.id
                      });
                      if (onEditProduct && selectedBrand) {
                        onEditProduct(selectedBrand, null, 'add');
                      } else {
                        console.error('❌ Cannot add product:', {
                          onEditProduct: !!onEditProduct,
                          selectedBrand: !!selectedBrand
                        });
                        toast.error('Unable to add product. Please try again.');
                      }
                    }}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Product
                    </Button>
                  </div>
                </div>

                {isLoadingProducts ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
                    <p className="text-sm text-muted-foreground">Loading products...</p>
                  </div>
                ) : brandProducts.length > 0 ? (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[30%]">Product Name</TableHead>
                          <TableHead className="w-[15%]">SKU</TableHead>
                          <TableHead className="w-[10%]">Price</TableHead>
                          <TableHead className="w-[10%]">Status</TableHead>
                          <TableHead className="w-[8%] text-center">Images</TableHead>
                          <TableHead className="w-[8%] text-center">Docs</TableHead>
                          <TableHead className="w-[8%] text-center">Markets</TableHead>
                          <TableHead className="w-[8%] text-center">Countries</TableHead>
                          <TableHead className="w-[3%] text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {brandProducts.map((product) => (
                          <TableRow key={product.sku || product.id} className="hover:bg-muted/50">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <ImageWithFallback
                                  src={product.heroImage || ''}
                                  alt={product.title}
                                  className="w-12 h-12 object-cover rounded border border-gray-200"
                                />
                                <div className="space-y-1">
                                  <div className="font-medium">{product.title}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{product.mfrSku || product.sku}</TableCell>
                            <TableCell>${product.price?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={
                                  product.productStatus === "approved" ? "default" :
                                  product.productStatus === "pending" ? "secondary" :
                                  product.productStatus === "rejected" ? "destructive" : "outline"
                                }
                                className="text-xs"
                              >
                                {product.productStatus || 'draft'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="inline-flex items-center gap-1 cursor-help">
                                      <Image className="h-3.5 w-3.5 text-muted-foreground" />
                                      <span className="text-xs">{product.images?.length || 0}</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{product.images?.length || 0} image(s) uploaded</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="inline-flex items-center gap-1 cursor-help">
                                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                                      <span className="text-xs">{product.customFields?.complianceDocs?.length || 0}</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{product.customFields?.complianceDocs?.length || 0} compliance doc(s)</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="inline-flex items-center gap-1 cursor-help">
                                      <Store className="h-3.5 w-3.5 text-muted-foreground" />
                                      <span className="text-xs">{product.marketplaces?.length || 0}</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{product.marketplaces?.length || 0} marketplace(s) selected</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-center">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="inline-flex items-center gap-1 cursor-help">
                                      <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                                      <span className="text-xs">{product.regions?.length || 0}</span>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>{product.regions?.length || 0} countr{product.regions?.length === 1 ? 'y' : 'ies'}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => handleEditProductHierarchy(product.mfrSku || product.sku)}
                                  >
                                    <Package className="mr-2 h-4 w-4" />
                                    Edit Hierarchy
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      console.log('🔍 View Product clicked:', {
                                        hasOnEditProduct: !!onEditProduct,
                                        hasSelectedBrand: !!selectedBrand,
                                        brandName: selectedBrand?.companyName,
                                        productName: product.title,
                                        productId: product.id
                                      });
                                      if (onEditProduct && selectedBrand) {
                                        // Convert CentralProduct to ProductUpload format
                                        const productUploadFormat = {
                                          id: product.id || product.sku,
                                          name: product.title,
                                          websiteLink: '',
                                          mfnsku: product.mfrSku || product.sku,
                                          upc: product.upc,
                                          retailPrice: product.price,
                                          images: product.images || [],
                                          countries: product.regions || [],
                                          complianceDocs: product.customFields?.complianceDocs || [],
                                          marketplaces: product.marketplaces || [],
                                          status: product.productStatus as any || 'draft',
                                          progress: 0
                                        };
                                        onEditProduct(selectedBrand, productUploadFormat, 'view');
                                      } else {
                                        console.error('❌ Cannot view product:', {
                                          onEditProduct: !!onEditProduct,
                                          selectedBrand: !!selectedBrand
                                        });
                                        toast.error('Unable to open product. Please try again.');
                                      }
                                    }}
                                  >
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => {
                                      console.log('✏️ Edit Product clicked:', {
                                        hasOnEditProduct: !!onEditProduct,
                                        hasSelectedBrand: !!selectedBrand,
                                        brandName: selectedBrand?.companyName,
                                        productName: product.title,
                                        productId: product.id
                                      });
                                      if (onEditProduct && selectedBrand) {
                                        // Convert CentralProduct to ProductUpload format
                                        const productUploadFormat = {
                                          id: product.id || product.sku,
                                          name: product.title,
                                          websiteLink: '',
                                          mfnsku: product.mfrSku || product.sku,
                                          upc: product.upc,
                                          retailPrice: product.price,
                                          images: product.images || [],
                                          countries: product.regions || [],
                                          complianceDocs: product.customFields?.complianceDocs || [],
                                          marketplaces: product.marketplaces || [],
                                          status: product.productStatus as any || 'draft',
                                          progress: 0
                                        };
                                        onEditProduct(selectedBrand, productUploadFormat, 'edit');
                                      } else {
                                        console.error('❌ Cannot edit product:', {
                                          onEditProduct: !!onEditProduct,
                                          selectedBrand: !!selectedBrand
                                        });
                                        toast.error('Unable to edit product. Please try again.');
                                      }
                                    }}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Product
                                  </DropdownMenuItem>
                                  {false && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() => window.open(product.websiteLink, '_blank')}
                                      >
                                        <LinkIcon className="mr-2 h-4 w-4" />
                                        Open Website
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={async () => {
                                      if (!confirm(`Are you sure you want to delete "${product.title}"? This action cannot be undone.`)) {
                                        return;
                                      }
                                      
                                      try {
                                        toast.loading('Deleting product...', { id: 'delete-product' });
                                        await centralProductService.deleteProduct(product.sku);
                                        toast.success('Product deleted successfully', { id: 'delete-product' });
                                        // Product list will update automatically via subscription
                                      } catch (error) {
                                        console.error('Failed to delete product:', error);
                                        toast.error('Failed to delete product', { id: 'delete-product' });
                                      }
                                    }}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Product
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg mb-2">No Products Yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Add products to begin the onboarding process
                    </p>
                    

                    <Button onClick={() => {
                      console.log('➕ Add First Product clicked:', {
                        hasOnEditProduct: !!onEditProduct,
                        hasSelectedBrand: !!selectedBrand,
                        brandName: selectedBrand?.companyName,
                        brandId: selectedBrand?.id
                      });
                      if (onEditProduct && selectedBrand) {
                        onEditProduct(selectedBrand, null, 'add');
                      } else {
                        console.error('❌ Cannot add first product:', {
                          onEditProduct: !!onEditProduct,
                          selectedBrand: !!selectedBrand
                        });
                        toast.error('Unable to add product. Please try again.');
                      }
                    }}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Product
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* Tab 2: CSV Upload */}
              <TabsContent value="csv" className="space-y-6 mt-6">
                <div>
                  <h4 className="text-base mb-2">Mass Product Upload</h4>
                  <p className="text-sm text-muted-foreground">
                    Upload multiple products at once using a CSV file
                  </p>
                </div>

                <Button variant="outline" onClick={() => setShowMassUploadDialog(true)}>
                  <Upload className="mr-2 h-4 w-4" />
                  Open CSV Upload Wizard
                </Button>

                {brandProducts.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Current Products ({brandProducts.length})</CardTitle>
                      <CardDescription>
                        Products imported via CSV or added manually will appear in all views
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {brandProducts.slice(0, 5).map((product) => (
                          <div key={product.id} className="flex items-center justify-between py-2 border-b last:border-0">
                            <div>
                              <p className="text-sm">{product.productName}</p>
                              <p className="text-xs text-muted-foreground">SKU: {product.mfsku}</p>
                            </div>
                            <Badge variant="outline">{product.status || 'Active'}</Badge>
                          </div>
                        ))}
                        {brandProducts.length > 5 && (
                          <p className="text-xs text-muted-foreground text-center pt-2">
                            ...and {brandProducts.length - 5} more products
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Tab 3: Hierarchy View */}
              <TabsContent value="hierarchy" className="mt-6">
                <ProductHierarchyMindmap
                  brandId={selectedBrand.id}
                  initialData={selectedBrand.productHierarchy || []}
                  onSave={(hierarchy) => {
                    updateBrand({ productHierarchy: hierarchy });
                    toast.success('Product hierarchy saved successfully');
                  }}
                  readonly={false}
                />
              </TabsContent>
            </Tabs>
          </div>
        );

      case 6: // Brand Registry
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg mb-2">Amazon Brand Registry</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Work with Beka (onboarding specialist) for Brand Registry setup
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label>Trademark Number *</Label>
                  <Input
                    value={selectedBrand.brandRegistry.tmNumber}
                    onChange={(e) => updateBrand({
                      brandRegistry: { ...selectedBrand.brandRegistry, tmNumber: e.target.value }
                    })}
                    placeholder="Enter TM number (e.g., TM-123456)"
                  />
                  <p className="text-xs text-muted-foreground">
                    Required for Amazon Brand Registry enrollment
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Trademark Status *</Label>
                  <Select
                    value={selectedBrand.brandRegistry.trademarkStatus || "pending"}
                    onValueChange={(value: any) => {
                      updateBrand({
                        brandRegistry: { 
                          ...selectedBrand.brandRegistry, 
                          trademarkStatus: value,
                          // Auto-disable transparency if trademark becomes pending
                          transparency: value === "pending" ? false : selectedBrand.brandRegistry.transparency
                        }
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="registered">Registered</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Only registered trademarks are eligible for Amazon Transparency Program
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Brand Registry Status</Label>
                  <Select
                    value={selectedBrand.brandRegistry.status}
                    onValueChange={(value: any) => updateBrand({
                      brandRegistry: { 
                        ...selectedBrand.brandRegistry, 
                        status: value,
                        // Auto-disable transparency if status becomes not_eligible
                        transparency: value === "not_eligible" ? false : selectedBrand.brandRegistry.transparency
                      }
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending Submission</SelectItem>
                      <SelectItem value="submitted">Submitted to Amazon</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="not_eligible">Not Eligible</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Transparency Program enrollment requires eligible registry status
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="transparency"
                    checked={selectedBrand.brandRegistry.transparency}
                    disabled={
                      selectedBrand.brandRegistry.trademarkStatus === "pending" || 
                      selectedBrand.brandRegistry.status === "not_eligible"
                    }
                    onCheckedChange={(checked) => {
                      if (selectedBrand.brandRegistry.trademarkStatus === "pending") {
                        setShowTrademarkEligibilityDialog(true);
                        return;
                      }
                      if (selectedBrand.brandRegistry.status === "not_eligible") {
                        toast.error("Cannot enroll in Transparency Program: Brand Registry status is not eligible");
                        return;
                      }
                      updateBrand({
                        brandRegistry: { ...selectedBrand.brandRegistry, transparency: checked as boolean }
                      });
                    }}
                  />
                  <label 
                    htmlFor="transparency" 
                    className={`text-sm ${
                      selectedBrand.brandRegistry.trademarkStatus === "pending" || 
                      selectedBrand.brandRegistry.status === "not_eligible"
                        ? "cursor-not-allowed text-muted-foreground" 
                        : "cursor-pointer"
                    }`}
                    onClick={() => {
                      if (selectedBrand.brandRegistry.trademarkStatus === "pending") {
                        setShowTrademarkEligibilityDialog(true);
                      }
                      if (selectedBrand.brandRegistry.status === "not_eligible") {
                        toast.error("Cannot enroll in Transparency Program: Brand Registry status is not eligible");
                      }
                    }}
                  >
                    Enroll in Amazon Transparency Program
                    {selectedBrand.brandRegistry.trademarkStatus === "pending" && (
                      <span className="ml-2 text-xs text-muted-foreground">(Requires Registered Trademark)</span>
                    )}
                    {selectedBrand.brandRegistry.status === "not_eligible" && (
                      <span className="ml-2 text-xs text-muted-foreground">(Brand Registry Not Eligible)</span>
                    )}
                  </label>
                </div>

                {selectedBrand.brandRegistry.status === "not_eligible" && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex gap-3">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm">
                          This brand is not eligible for Amazon Brand Registry. Alternative listing options will be provided.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Brand Registry Checklist - Only show if not submitted or approved */}
            {selectedBrand.brandRegistry.status !== "submitted" && selectedBrand.brandRegistry.status !== "approved" && (
              <Card>
                <CardHeader>
                  <CardTitle>Brand Registry Checklist</CardTitle>
                  <CardDescription>
                    Complete this checklist to prepare your Brand Registry application
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Section 1 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <div className="h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</div>
                      <h4 className="font-semibold">Trademark Information</h4>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Exact Trademark Name *</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.exactTrademarkName || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, exactTrademarkName: e.target.value }
                          }
                        })}
                        placeholder="Enter exact trademark name (with correct capitalization and spacing)"
                      />
                      <p className="text-xs text-muted-foreground">
                        Ensure to follow the exact capitalization, spaces, and special characters used
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Corresponding Trademark Number *</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.trademarkNumber || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, trademarkNumber: e.target.value }
                          }
                        })}
                        placeholder="Enter trademark or serial number"
                      />
                      <p className="text-xs text-muted-foreground">
                        If your trademark is pending, please provide the serial number
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Copy of Trademark Certificate *</Label>
                      <Input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            // Handle file upload
                            updateBrand({
                              brandRegistry: { 
                                ...selectedBrand.brandRegistry, 
                                checklist: { ...selectedBrand.brandRegistry.checklist, trademarkCertificateFile: file.name }
                              }
                            });
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        If pending, provide trademark filing receipt or application notice
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Product Image *</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            updateBrand({
                              brandRegistry: { 
                                ...selectedBrand.brandRegistry, 
                                checklist: { ...selectedBrand.brandRegistry.checklist, productImageFile: file.name }
                              }
                            });
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        Image must not be digitally altered. Hold product showing trademark and snap with your phone (max 5MB)
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Link to Your Website</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.websiteLink || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, websiteLink: e.target.value }
                          }
                        })}
                        placeholder="https://yourwebsite.com"
                      />
                      <p className="text-xs text-muted-foreground">
                        Skip if website name does not match trademark name
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>High-Resolution Image of Your Logo *</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("File size must not exceed 5MB");
                              return;
                            }
                            updateBrand({
                              brandRegistry: { 
                                ...selectedBrand.brandRegistry, 
                                checklist: { ...selectedBrand.brandRegistry.checklist, logoFile: file.name }
                              }
                            });
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        File should not exceed 5MB
                      </p>
                    </div>
                  </div>

                  {/* Section 2 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <div className="h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center text-sm">2</div>
                      <h4 className="font-semibold">Manufacturing Information</h4>
                    </div>

                    <div className="space-y-2">
                      <Label>Do you have your own manufacturing set-up? *</Label>
                      <Select
                        value={selectedBrand.brandRegistry.checklist?.ownManufacturing?.toString() || 'false'}
                        onValueChange={(value) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, ownManufacturing: value === 'true' }
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        If "Yes," you can skip the rest of this section
                      </p>
                    </div>

                    {!selectedBrand.brandRegistry.checklist?.ownManufacturing && (
                      <>
                        <div className="space-y-2">
                          <Label>Do you have a third-party manufacturer? *</Label>
                          <Select
                            value={selectedBrand.brandRegistry.checklist?.thirdPartyManufacturer?.toString() || 'false'}
                            onValueChange={(value) => updateBrand({
                              brandRegistry: { 
                                ...selectedBrand.brandRegistry, 
                                checklist: { ...selectedBrand.brandRegistry.checklist, thirdPartyManufacturer: value === 'true' }
                              }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="true">Yes</SelectItem>
                              <SelectItem value="false">No</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {selectedBrand.brandRegistry.checklist?.thirdPartyManufacturer && (
                          <>
                            <div className="space-y-2">
                              <Label>Proof of Manufacturer Arrangement *</Label>
                              <Input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 10 * 1024 * 1024) {
                                      toast.error("File size must not exceed 10MB");
                                      return;
                                    }
                                    updateBrand({
                                      brandRegistry: { 
                                        ...selectedBrand.brandRegistry, 
                                        checklist: { ...selectedBrand.brandRegistry.checklist, manufacturerProofFile: file.name }
                                      }
                                    });
                                  }
                                }}
                              />
                              <p className="text-xs text-muted-foreground">
                                Agreement, contract, or relationship proof (max 10MB)
                              </p>
                            </div>

                            <div className="space-y-2">
                              <Label>Manufacturing/Supply Invoices *</Label>
                              <Input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    if (file.size > 10 * 1024 * 1024) {
                                      toast.error("File size must not exceed 10MB");
                                      return;
                                    }
                                    updateBrand({
                                      brandRegistry: { 
                                        ...selectedBrand.brandRegistry, 
                                        checklist: { ...selectedBrand.brandRegistry.checklist, invoicesFile: file.name }
                                      }
                                    });
                                  }
                                }}
                              />
                              <p className="text-xs text-muted-foreground">
                                Recent invoices from last 6 months with product names (hide sensitive pricing, max 10MB)
                              </p>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>

                  {/* Section 3 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <div className="h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center text-sm">3</div>
                      <h4 className="font-semibold">Distribution & Licensing</h4>
                    </div>

                    <div className="space-y-2">
                      <Label>Does your brand sell to distributors? *</Label>
                      <Select
                        value={selectedBrand.brandRegistry.checklist?.sellsToDistributors?.toString() || 'false'}
                        onValueChange={(value) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, sellsToDistributors: value === 'true' }
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Do your distributors sell on Amazon? *</Label>
                      <Select
                        value={selectedBrand.brandRegistry.checklist?.distributorsSellOnAmazon?.toString() || 'false'}
                        onValueChange={(value) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, distributorsSellOnAmazon: value === 'true' }
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Does your brand license trademarks to others? *</Label>
                      <Select
                        value={selectedBrand.brandRegistry.checklist?.licensesTrademark?.toString() || 'false'}
                        onValueChange={(value) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, licensesTrademark: value === 'true' }
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Section 4 */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <div className="h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center text-sm">4</div>
                      <h4 className="font-semibold">Business Registration</h4>
                    </div>

                    <div className="space-y-2">
                      <Label>Jurisdiction of Incorporation *</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.jurisdictionOfIncorporation || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, jurisdictionOfIncorporation: e.target.value }
                          }
                        })}
                        placeholder="e.g., Delaware, California, etc."
                      />
                      <p className="text-xs text-muted-foreground">
                        This verifies the existence of your business
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>City of Registration *</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.cityOfRegistration || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, cityOfRegistration: e.target.value }
                          }
                        })}
                        placeholder="Enter city name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Postal Code *</Label>
                      <Input
                        value={selectedBrand.brandRegistry.checklist?.postalCode || ''}
                        onChange={(e) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, postalCode: e.target.value }
                          }
                        })}
                        placeholder="Enter postal code"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Identity Type *</Label>
                      <Select
                        value={selectedBrand.brandRegistry.checklist?.identityType || ''}
                        onValueChange={(value: any) => updateBrand({
                          brandRegistry: { 
                            ...selectedBrand.brandRegistry, 
                            checklist: { ...selectedBrand.brandRegistry.checklist, identityType: value }
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select identity type..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="state_entity_id">State Entity ID</SelectItem>
                          <SelectItem value="ein">Employer Identification Number (EIN)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedBrand.brandRegistry.checklist?.identityType === 'state_entity_id' && (
                      <div className="space-y-2">
                        <Label>State Entity ID *</Label>
                        <Input
                          value={selectedBrand.brandRegistry.checklist?.stateEntityId || ''}
                          onChange={(e) => updateBrand({
                            brandRegistry: { 
                              ...selectedBrand.brandRegistry, 
                              checklist: { ...selectedBrand.brandRegistry.checklist, stateEntityId: e.target.value }
                            }
                          })}
                          placeholder="Enter valid Entity ID"
                        />
                      </div>
                    )}

                    {selectedBrand.brandRegistry.checklist?.identityType === 'ein' && (
                      <div className="space-y-2">
                        <Label>Employer Identification Number (EIN) *</Label>
                        <Input
                          value={selectedBrand.brandRegistry.checklist?.employerIdentificationNumber || ''}
                          onChange={(e) => updateBrand({
                            brandRegistry: { 
                              ...selectedBrand.brandRegistry, 
                              checklist: { ...selectedBrand.brandRegistry.checklist, employerIdentificationNumber: e.target.value }
                            }
                          })}
                          placeholder="Enter valid EIN"
                        />
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex gap-3">
                      <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-blue-900">
                        <p className="font-medium mb-1">Ready to Submit?</p>
                        <p>Once you've completed all sections of this checklist, contact your onboarding specialist to review and submit your Brand Registry application.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact Onboarding Specialist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p>Beka - Onboarding Specialist</p>
                    <p className="text-sm text-muted-foreground">beka@epicglobalinc.com</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowMeetingDialog(true)}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule Meeting
                </Button>
              </CardContent>
            </Card>
          </div>
        );

      case 7: // Final Review
        const getBrandStatusBadge = () => {
          const status = selectedBrand.status;
          
          switch (status) {
            case 'draft':
            case 'pending_review':
              return <Badge variant="secondary" className="text-base px-4 py-2"><Clock className="w-4 h-4 mr-2" />Pending Review</Badge>;
            case 'approved':
            case 'active':
              return <Badge className="text-base px-4 py-2 bg-[#7cb342]"><CheckCircle className="w-4 h-4 mr-2" />Active</Badge>;
            case 'rejected':
              return <Badge variant="destructive" className="text-base px-4 py-2"><X className="w-4 h-4 mr-2" />Rejected</Badge>;
            default:
              return <Badge variant="secondary" className="text-base px-4 py-2">Draft</Badge>;
          }
        };

        return (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-[#7cb342] to-[#ff8c42] mb-4">
                <Send className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl mb-2">Submit for Review</h2>
              <p className="text-muted-foreground">Ready to launch your brand?</p>
            </div>

            <Card className="border-2">
              <CardContent className="pt-6 space-y-6">
                {/* Brand Status */}
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Brand Status</p>
                    <p className="font-semibold">{selectedBrand.companyName}</p>
                  </div>
                  {getBrandStatusBadge()}
                </div>

                <Separator />

                {/* Submit Button Section */}
                {selectedBrand.status === 'active' || selectedBrand.status === 'approved' ? (
                  <Alert className="border-[#7cb342]/30 bg-[#7cb342]/5">
                    <CheckCircle className="w-4 h-4 text-[#7cb342]" />
                    <AlertDescription>
                      Your brand is active and ready to use!
                    </AlertDescription>
                  </Alert>
                ) : selectedBrand.status === 'pending_review' ? (
                  <Alert className="border-blue-500/30 bg-blue-500/5">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <AlertDescription>
                      Your brand has been submitted and is waiting for admin review. We'll notify you once it's been reviewed.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <Alert className="border-[#7cb342]/30 bg-[#7cb342]/5">
                      <CheckCircle className="w-4 h-4 text-[#7cb342]" />
                      <AlertDescription>
                        Your brand is ready for review! Click submit below to send your application.
                      </AlertDescription>
                    </Alert>

                    <Button 
                      className="w-full bg-gradient-to-r from-[#7cb342] to-[#ff8c42] hover:opacity-90 text-lg py-6"
                      onClick={handleBrandApproval}
                      disabled={isSubmitting || brandProducts.length === 0}
                    >
                      {isSubmitting ? (
                        <>
                          <Clock className="mr-2 h-5 w-5 animate-spin" />
                          Submitting Brand...
                        </>
                      ) : brandProducts.length === 0 ? (
                        <>
                          <AlertCircle className="mr-2 h-5 w-5" />
                          No Products to Submit
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Submit Brand for Review
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      Your brand will be reviewed by an administrator
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  if (activeView === "detail" && selectedBrand) {
    return (
      <div className="h-screen bg-background flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b bg-card flex-shrink-0">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => setActiveView("list")}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to List
                </Button>
                <div className="border-l pl-4 flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={async () => {
                      // Save current brand
                      await saveBrand();
                      setHasUnsavedChanges(false);
                      toast.success("Brand saved");
                      
                      // Create new brand
                      const newBrandId = `brand_${Date.now()}`;
                      const newBrand: BrandProfile = {
                        id: newBrandId,
                        companyName: '',
                        brandName: '',
                        ein: '',
                        address: '',
                        city: '',
                        state: '',
                        zipCode: '',
                        country: '',
                        phone: '',
                        email: '',
                        website: '',
                        status: 'pending_review',
                        onboardingStep: 1,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        profileImage: '',
                        businessLicense: '',
                        taxDocuments: '',
                        insuranceCertificate: '',
                        complianceDocuments: [],
                        teamMembers: [],
                        products: [],
                        notes: '',
                        notifications: [],
                        targetMarketplaces: [],
                        targetCountries: [],
                        productCategories: [],
                        permissions: createPermissionsFromTemplate('full_access')
                      };
                      
                      setSelectedBrand(newBrand);
                      setCurrentStep(1);
                      toast.success("Ready to create new brand");
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Another Brand
                  </Button>
                </div>
                <div>
                  <h1 className="text-lg">{selectedBrand.companyName}</h1>
                  <div className="flex items-center gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>

                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="w-80">
                          <div className="space-y-3 p-2">
                            <div className="mb-2">
                              <p className="text-xs mb-1">Onboarding Progress Breakdown</p>
                              <Separator className="my-1" />
                            </div>
                            {getProgressBreakdown().map((item, idx) => (
                              <div key={idx} className="space-y-1">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="flex items-center gap-1.5">
                                    {item.status === 'complete' && <CheckCircle className="h-3 w-3 text-green-600" />}
                                    {item.status === 'partial' && <AlertCircle className="h-3 w-3 text-yellow-600" />}
                                    {item.status === 'empty' && <XCircle className="h-3 w-3 text-gray-400" />}
                                    <span className={item.status === 'complete' ? 'text-green-700' : ''}>{item.section}</span>
                                  </span>
                                  <span className={item.status === 'complete' ? 'text-green-700' : 'text-muted-foreground'}>
                                    {item.percentage}%
                                  </span>
                                </div>
                                <Progress value={item.percentage} className="h-1.5" />
                              </div>
                            ))}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    if (onPreviewBrand && selectedBrand) {
                      onPreviewBrand(selectedBrand.id);
                    } else if (onNavigate) {
                      onNavigate('brand-view-onboarding');
                    } else {
                      toast.info("Brand view preview available in full app");
                    }
                  }}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Preview Brand View
                </Button>
                <Button variant="outline" onClick={() => setShowInviteDialog(true)}>
                  <Send className="mr-2 h-4 w-4" />
                  Send Invitation
                </Button>

                <Badge variant={
                  selectedBrand.status === "active" ? "default" :
                  selectedBrand.status === "approved" ? "default" :
                  selectedBrand.status === "pending_review" ? "secondary" : "outline"
                }>
                  {selectedBrand.status.replace("_", " ")}
                </Badge>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 xp-progress-container">
              <Progress value={calculateProgress()} className="h-2 xp-progress-bar" />
            </div>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Steps Sidebar */}
            <div className="col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Onboarding Steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {ONBOARDING_STEPS.map((step) => {
                    const Icon = step.icon;
                    const status = getStepStatus(step.id);
                    return (
                      <div
                        key={step.id}
                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          currentStep === step.id
                            ? "bg-primary text-primary-foreground"
                            : status === "completed"
                            ? "bg-green-50 hover:bg-green-100"
                            : "hover:bg-muted"
                        }`}
                        onClick={() => setCurrentStep(step.id)}
                      >
                        <div className={`p-2 rounded-lg ${
                          currentStep === step.id
                            ? "bg-primary-foreground/20"
                            : status === "completed"
                            ? "bg-green-100"
                            : "bg-muted"
                        }`}>
                          <Icon className={`h-4 w-4 ${
                            currentStep === step.id
                              ? "text-primary-foreground"
                              : status === "completed"
                              ? "text-green-600"
                              : ""
                          }`} />
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${
                            currentStep === step.id ? "font-medium" : ""
                          }`}>
                            {step.name}
                          </p>
                        </div>
                        {status === "completed" && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            {/* Main Content Area */}
            <div className="col-span-9">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>
                        <div className="flex items-center gap-2">
                          <Shield className="w-5 h-5 text-blue-600" />
                          Step {currentStep}: {ONBOARDING_STEPS.find(s => s.id === currentStep)?.name}
                        </div>
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Complete this step to continue the onboarding process
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {renderStepContent()}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Navigation Buttons - Fixed at Bottom */}
        <div className="border-t bg-card p-6 flex-shrink-0">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3"></div>
            <div className="col-span-9">
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                >
                  Previous Step
                </Button>
                <Button
                  onClick={() => {
                    if (currentStep < ONBOARDING_STEPS.length) {
                      setCurrentStep(currentStep + 1);
                      updateBrand({ onboardingStep: currentStep + 1 });
                      setHasUnsavedChanges(false);
                      toast.success("Progress saved");
                    }
                  }}
                  disabled={currentStep === ONBOARDING_STEPS.length}
                >
                  {hasUnsavedChanges && <span className="mr-2">●</span>}
                  Save & Continue
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    // Save current brand
                    await saveBrand();
                    setHasUnsavedChanges(false);
                    toast.success("Brand saved");
                    
                    // Create new brand
                    const newBrandId = `brand_${Date.now()}`;
                    const newBrand: BrandProfile = {
                      id: newBrandId,
                      companyName: '',
                      brandName: '',
                      ein: '',
                      address: '',
                      city: '',
                      state: '',
                      zipCode: '',
                      country: '',
                      phone: '',
                      email: '',
                      website: '',
                      status: 'pending_review',
                      onboardingStep: 1,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                      profileImage: '',
                      businessLicense: '',
                      taxDocuments: '',
                      insuranceCertificate: '',
                      complianceDocuments: [],
                      teamMembers: [],
                      products: [],
                      notes: '',
                      notifications: [],
                      targetMarketplaces: [],
                      targetCountries: [],
                      productCategories: [],
                      permissions: createPermissionsFromTemplate('full_access')
                    };
                    
                    setSelectedBrand(newBrand);
                    setCurrentStep(1);
                    toast.success("Ready to create new brand");
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Save & Create New
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Add Employee Dialog - Simple name and email */}
        <Dialog open={showTeamDialog} onOpenChange={(open) => {
          setShowTeamDialog(open);
          if (!open) {
            setTeamMemberFormData({ name: '', email: '' });
          }
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Employee</DialogTitle>
              <DialogDescription>
                Enter the employee's name and email address. You can configure their permissions after adding them.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input 
                  value={teamMemberFormData.name}
                  onChange={(e) => setTeamMemberFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="John Smith" 
                />
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input 
                  type="email"
                  value={teamMemberFormData.email}
                  onChange={(e) => setTeamMemberFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="john@company.com" 
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowTeamDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (!teamMemberFormData.name || !teamMemberFormData.email) {
                    toast.error('Please enter name and email');
                    return;
                  }
                  
                  // Create team member with default permissions (none)
                  const newMember: TeamMember = {
                    id: `tm-${Date.now()}`,
                    name: teamMemberFormData.name,
                    email: teamMemberFormData.email,
                    role: 'CUSTOM',
                    status: 'pending',
                    permissions: {} as any
                  };
                  
                  updateBrand({
                    teamMembers: [...(selectedBrand.teamMembers || []), newMember]
                  });
                  
                  toast.success(`${teamMemberFormData.name} added. Click Edit to configure permissions.`);
                  setShowTeamDialog(false);
                  setTeamMemberFormData({ name: '', email: '' });
                }}
                disabled={!teamMemberFormData.name || !teamMemberFormData.email}
              >
                Add Employee
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bulk User Upload Dialog */}
        <Dialog open={showBulkUserDialog} onOpenChange={(open) => {
          setShowBulkUserDialog(open);
          if (!open) {
            setBulkUserFile(null);
            setParsedUsers([]);
            setBulkValidationErrors([]);
          }
        }}>
          <DialogContent className="max-w-3xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Bulk Add Users</DialogTitle>
              <DialogDescription>
                Upload a CSV file to add multiple users at once. Download the template to see the required format.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Template Download */}
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Download CSV Template</p>
                    <p className="text-xs text-muted-foreground">Use this template to format your user data</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={downloadBulkUserTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Upload CSV File</Label>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setBulkUserFile(file);
                        parseBulkUserCSV(file);
                      }
                    }}
                    className="flex-1"
                  />
                </div>
                {bulkUserFile && (
                  <p className="text-sm text-muted-foreground">
                    File: {bulkUserFile.name} ({(bulkUserFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>

              {/* Validation Errors */}
              {bulkValidationErrors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">Validation Errors:</div>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {bulkValidationErrors.slice(0, 5).map((error, idx) => (
                        <li key={idx}>{error}</li>
                      ))}
                      {bulkValidationErrors.length > 5 && (
                        <li className="text-muted-foreground">
                          ... and {bulkValidationErrors.length - 5} more errors
                        </li>
                      )}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Preview Table */}
              {parsedUsers.length > 0 && (
                <div className="border rounded-lg">
                  <div className="p-3 bg-muted border-b">
                    <h4 className="font-medium">Preview ({parsedUsers.length} users)</h4>
                    <p className="text-sm text-muted-foreground">
                      {parsedUsers.filter(u => u.status === 'valid').length} valid, 
                      {' '}{parsedUsers.filter(u => u.status === 'invalid').length} invalid
                    </p>
                  </div>
                  <ScrollArea className="h-[300px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Status</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Errors</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {parsedUsers.map((user, idx) => (
                          <TableRow key={idx} className={user.status === 'invalid' ? 'bg-red-50' : ''}>
                            <TableCell>
                              {user.status === 'valid' ? (
                                <Badge variant="default" className="bg-green-600">
                                  <Check className="h-3 w-3 mr-1" />
                                  Valid
                                </Badge>
                              ) : (
                                <Badge variant="destructive">
                                  <X className="h-3 w-3 mr-1" />
                                  Invalid
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{user.role || 'CUSTOM'}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-red-600">
                              {user.errors?.join(', ')}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              )}

              {/* Info Alert */}
              {parsedUsers.length > 0 && parsedUsers.filter(u => u.status === 'valid').length > 0 && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Users will be added with pending status. You'll need to configure their permissions individually or apply a role template after import.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowBulkUserDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleBulkAddUsers}
                disabled={parsedUsers.filter(u => u.status === 'valid').length === 0}
                className="bg-[#ff9900] hover:bg-[#ff9900]/90 text-white"
              >
                <Users className="h-4 w-4 mr-2" />
                Add {parsedUsers.filter(u => u.status === 'valid').length} Users
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Trademark Eligibility Alert Dialog */}
        <AlertDialog open={showTrademarkEligibilityDialog} onOpenChange={setShowTrademarkEligibilityDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Trademark Not Eligible
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-3">
                <p>
                  Your trademark is currently not eligible for the Amazon Transparency Program. 
                  Only <span className="font-semibold">registered trademarks</span> are eligible for this program.
                </p>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <strong>Next Steps:</strong> Once your trademark status changes to "Registered", 
                    you'll be able to enroll in the Transparency Program.
                  </p>
                </div>
                <p className="text-sm">
                  To update your trademark status, select "Registered" in the Trademark Status field above.
                </p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction 
                onClick={() => setShowTrademarkEligibilityDialog(false)}
                className="bg-[#ff9900] hover:bg-[#ff9900]/90"
              >
                Got it
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Product Upload Dialog */}
        <Dialog open={showProductDialog} onOpenChange={(open) => {
          setShowProductDialog(open);
          if (!open) {
            setSelectedProduct(null);
            setProductDialogMode("add");
            setProductImages([]);
            setProductComplianceDocs([]);
            setSelectedMarketplaces([]);
            setSelectedCountries([]);
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
            <div className="px-6 pt-6">
              <DialogHeader>
                <DialogTitle>
                  {productDialogMode === "add" ? "Add Product" : 
                   productDialogMode === "edit" ? "Edit Product" : "View Product Details"}
                </DialogTitle>
                <DialogDescription>
                  {productDialogMode === "add" ? "Upload product details and compliance documents" :
                   productDialogMode === "edit" ? "Update product information and documents" :
                   "View product information and compliance documents"}
                </DialogDescription>
              </DialogHeader>
            </div>
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-4 pt-2 pb-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Product Name *</Label>
                  <Input 
                    id="product-name" 
                    placeholder="Product name"
                    defaultValue={selectedProduct?.name || ""}
                    readOnly={productDialogMode === "view"}
                    disabled={productDialogMode === "view"}
                    onFocus={(e) => e.target.classList.remove("border-red-500", "border-2")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>MFNSKU *</Label>
                  <Input 
                    id="product-sku" 
                    placeholder="SKU-001"
                    defaultValue={selectedProduct?.mfnsku || ""}
                    readOnly={productDialogMode === "view"}
                    disabled={productDialogMode === "view"}
                    onFocus={(e) => e.target.classList.remove("border-red-500", "border-2")}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Website Link</Label>
                  <Input 
                    id="product-link" 
                    placeholder="https://..." 
                    defaultValue={selectedProduct?.websiteLink || ""}
                    readOnly={productDialogMode === "view"}
                    disabled={productDialogMode === "view"}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Retail Price *</Label>
                  <Input 
                    id="product-price" 
                    type="number" 
                    placeholder="99.99"
                    defaultValue={selectedProduct?.retailPrice || ""}
                    readOnly={productDialogMode === "view"}
                    disabled={productDialogMode === "view"}
                    onFocus={(e) => e.target.classList.remove("border-red-500", "border-2")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Product Images</Label>
                {productDialogMode === "view" ? (
                  productImages.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3 border rounded-lg p-4">
                      {productImages.map((imageUrl, idx) => {
                        const fileName = imageUrl.split('/').pop() || `Image ${idx + 1}`;
                        return (
                          <div key={idx} className="relative">
                            <div className="aspect-square rounded-lg overflow-hidden border bg-white">
                              <ImageWithFallback 
                                src={imageUrl} 
                                alt={fileName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 truncate text-center" title={fileName}>
                              {fileName}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground border rounded-lg p-4">No images uploaded</p>
                  )
                ) : (
                  <div className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setShowImageUploader(true)}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Images from Computer or Cloud
                    </Button>
                    {productImages.length > 0 && (
                      <div className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm">{productImages.length} image(s) selected</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setProductImages([])}
                          >
                            Clear All
                          </Button>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {productImages.map((imageUrl, idx) => (
                            <div key={idx} className="relative group">
                              <div className="aspect-square rounded overflow-hidden border bg-white">
                                <ImageWithFallback 
                                  src={imageUrl} 
                                  alt={`Image ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <Button
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  setProductImages(prev => prev.filter((_, i) => i !== idx));
                                }}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Marketplace Availability</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Select which marketplaces this product can be sold on
                </p>
                {productDialogMode === "view" ? (
                  selectedMarketplaces.length > 0 ? (
                    <div className="border rounded-lg p-3">
                      <div className="flex flex-wrap gap-2">
                        {selectedMarketplaces.map((marketplace) => (
                          <Badge key={marketplace} variant="secondary">{marketplace}</Badge>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground border rounded-lg p-3">
                      No marketplaces selected
                    </p>
                  )
                ) : (
                  <div className="border rounded-lg p-3 max-h-48 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-3">
                      {MARKETPLACES.map((marketplace) => (
                        <div key={marketplace} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`marketplace-${marketplace}`}
                            checked={selectedMarketplaces.includes(marketplace)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedMarketplaces(prev => [...prev, marketplace]);
                              } else {
                                setSelectedMarketplaces(prev => prev.filter(m => m !== marketplace));
                              }
                            }}
                          />
                          <label 
                            htmlFor={`marketplace-${marketplace}`} 
                            className="text-sm cursor-pointer"
                          >
                            {marketplace}
                          </label>
                        </div>
                      ))}
                    </div>
                    {selectedMarketplaces.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            {selectedMarketplaces.length} marketplace(s) selected
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedMarketplaces([])}
                          >
                            Clear All
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Country Availability</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Select which countries this product can be sold in
                </p>
                {productDialogMode === "view" ? (
                  selectedCountries.length > 0 ? (
                    <div className="border rounded-lg p-3">
                      <div className="flex flex-wrap gap-2">
                        {selectedCountries.map((country) => (
                          <Badge key={country} variant="secondary">{country}</Badge>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground border rounded-lg p-3">
                      No countries selected
                    </p>
                  )
                ) : (
                  <div className="border rounded-lg p-3 max-h-48 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-3">
                      {COUNTRIES.map((country) => (
                        <div key={country} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`country-${country}`}
                            checked={selectedCountries.includes(country)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedCountries(prev => [...prev, country]);
                              } else {
                                setSelectedCountries(prev => prev.filter(c => c !== country));
                              }
                            }}
                          />
                          <label 
                            htmlFor={`country-${country}`} 
                            className="text-sm cursor-pointer"
                          >
                            {country}
                          </label>
                        </div>
                      ))}
                    </div>
                    {selectedCountries.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            {selectedCountries.length} country/countries selected
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCountries([])}
                          >
                            Clear All
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Compliance Documents</Label>
                {productDialogMode === "view" ? (
                  productComplianceDocs.length > 0 ? (
                    <div className="border rounded-lg p-3">
                      <p className="text-sm mb-2">{productComplianceDocs.length} document(s) uploaded</p>
                      <div className="space-y-1">
                        {productComplianceDocs.map((doc, idx) => {
                          const getFileName = (url: string) => {
                            if (url.startsWith('data:')) {
                              return `Document ${idx + 1}`;
                            }
                            try {
                              const urlObj = new URL(url);
                              const pathParts = urlObj.pathname.split('/');
                              const fileWithTimestamp = pathParts[pathParts.length - 1];
                              const parts = fileWithTimestamp.split('_');
                              return parts.length > 1 ? parts.slice(1).join('_') : fileWithTimestamp;
                            } catch {
                              return doc.split('/').pop() || `Document ${idx + 1}`;
                            }
                          };

                          const handleDownload = async () => {
                            try {
                              const fileName = getFileName(doc);
                              
                              if (doc.startsWith('data:')) {
                                const link = document.createElement('a');
                                link.href = doc;
                                link.download = fileName;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              } else {
                                const response = await fetch(doc);
                                const blob = await response.blob();
                                const url = window.URL.createObjectURL(blob);
                                const link = document.createElement('a');
                                link.href = url;
                                link.download = fileName;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                                window.URL.revokeObjectURL(url);
                              }
                              toast.success(`Downloaded ${fileName}`);
                            } catch (error) {
                              toast.error('Failed to download document');
                              console.error('Download error:', error);
                            }
                          };

                          return (
                            <div key={idx} className="flex items-center justify-between gap-2 text-xs p-2 bg-muted rounded group">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <FileText className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                <a 
                                  href={doc} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="truncate hover:underline cursor-pointer"
                                  title="Click to view document"
                                >
                                  {getFileName(doc)}
                                </a>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={handleDownload}
                                title="Download document"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground border rounded-lg p-3">
                      No compliance documents uploaded
                    </p>
                  )
                ) : (
                  <div className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setShowComplianceUploader(true)}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Compliance Documents from Computer or Cloud
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Upload GMP, COA, safety certifications, and other compliance documents
                    </p>
                    {productComplianceDocs.length > 0 && (
                      <div className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm">{productComplianceDocs.length} document(s) selected</p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setProductComplianceDocs([])}
                          >
                            Clear All
                          </Button>
                        </div>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {productComplianceDocs.map((doc, idx) => {
                            const getFileName = (url: string) => {
                              if (url.startsWith('data:')) {
                                return `Document ${idx + 1}`;
                              }
                              try {
                                const urlObj = new URL(url);
                                const pathParts = urlObj.pathname.split('/');
                                const fileWithTimestamp = pathParts[pathParts.length - 1];
                                const parts = fileWithTimestamp.split('_');
                                return parts.length > 1 ? parts.slice(1).join('_') : fileWithTimestamp;
                              } catch {
                                return doc.split('/').pop() || `Document ${idx + 1}`;
                              }
                            };

                            const handleDownload = async () => {
                              try {
                                const fileName = getFileName(doc);
                                
                                if (doc.startsWith('data:')) {
                                  const link = document.createElement('a');
                                  link.href = doc;
                                  link.download = fileName;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                } else {
                                  const response = await fetch(doc);
                                  const blob = await response.blob();
                                  const url = window.URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.href = url;
                                  link.download = fileName;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  window.URL.revokeObjectURL(url);
                                }
                                toast.success(`Downloaded ${fileName}`);
                              } catch (error) {
                                toast.error('Failed to download document');
                                console.error('Download error:', error);
                              }
                            };

                            return (
                              <div key={idx} className="flex items-center justify-between gap-2 text-sm p-2 bg-muted rounded group">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                  <a 
                                    href={doc} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="truncate hover:underline cursor-pointer"
                                    title="Click to view document"
                                  >
                                    {getFileName(doc)}
                                  </a>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={handleDownload}
                                    title="Download document"
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => {
                                      setProductComplianceDocs(prev => prev.filter((_, i) => i !== idx));
                                    }}
                                    title="Remove document"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {productDialogMode === "view" && selectedProduct && (
                <div className="space-y-2 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className="ml-2" variant={
                        selectedProduct.status === "approved" ? "default" :
                        selectedProduct.status === "pending" ? "secondary" :
                        selectedProduct.status === "rejected" ? "destructive" : "outline"
                      }>
                        {selectedProduct.status}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Progress:</span>
                      <span className="ml-2">{selectedProduct.progress}%</span>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </ScrollArea>
            
            {/* Fixed buttons at bottom */}
            <div className="flex gap-2 justify-end pt-4 border-t px-6 pb-6 bg-background">
                <Button variant="outline" onClick={() => {
                  setShowProductDialog(false);
                  setSelectedProduct(null);
                }}>
                  {productDialogMode === "view" ? "Close" : "Cancel"}
                </Button>
                {productDialogMode === "view" && (
                  <Button onClick={() => {
                    setProductDialogMode("edit");
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Product
                  </Button>
                )}
                {productDialogMode === "edit" && selectedProduct && (
                  <Button onClick={() => {
                    const name = (document.getElementById("product-name") as HTMLInputElement)?.value || "";
                    const sku = (document.getElementById("product-sku") as HTMLInputElement)?.value || "";
                    const link = (document.getElementById("product-link") as HTMLInputElement)?.value || "";
                    const price = Number((document.getElementById("product-price") as HTMLInputElement)?.value) || 0;
                    
                    if (name && sku && price) {
                      updateProduct(selectedProduct.id, {
                        name,
                        mfnsku: sku,
                        websiteLink: link,
                        retailPrice: price,
                        images: productImages,
                        complianceDocs: productComplianceDocs,
                        marketplaces: selectedMarketplaces,
                        countries: selectedCountries,
                      });
                    } else {
                      // Highlight missing required fields
                      if (!name) {
                        document.getElementById("product-name")?.classList.add("border-red-500", "border-2");
                      }
                      if (!sku) {
                        document.getElementById("product-sku")?.classList.add("border-red-500", "border-2");
                      }
                      if (!price) {
                        document.getElementById("product-price")?.classList.add("border-red-500", "border-2");
                      }
                      toast.error("Please fill in all required fields marked with *");
                    }
                  }}>
                    Save Changes
                  </Button>
                )}
                {productDialogMode === "add" && (
                  <Button onClick={() => {
                    const name = (document.getElementById("product-name") as HTMLInputElement)?.value || "";
                    const sku = (document.getElementById("product-sku") as HTMLInputElement)?.value || "";
                    const link = (document.getElementById("product-link") as HTMLInputElement)?.value || "";
                    const price = Number((document.getElementById("product-price") as HTMLInputElement)?.value) || 0;
                    
                    if (name && sku && price) {
                      addProduct({
                        name,
                        mfnsku: sku,
                        websiteLink: link,
                        retailPrice: price,
                        images: productImages,
                        countries: selectedCountries,
                        complianceDocs: productComplianceDocs,
                        marketplaces: selectedMarketplaces
                      });
                    } else {
                      // Highlight missing required fields
                      if (!name) {
                        document.getElementById("product-name")?.classList.add("border-red-500", "border-2");
                      }
                      if (!sku) {
                        document.getElementById("product-sku")?.classList.add("border-red-500", "border-2");
                      }
                      if (!price) {
                        document.getElementById("product-price")?.classList.add("border-red-500", "border-2");
                      }
                      toast.error("Please fill in all required fields marked with *");
                    }
                  }}>
                    Add Product
                  </Button>
                )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Invitation Dialog */}
        <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Platform Invitation</DialogTitle>
              <DialogDescription>
                Send an invitation link to the brand for platform access
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  placeholder={selectedBrand.contactEmail}
                  defaultValue={selectedBrand.contactEmail}
                />
              </div>

              <div className="space-y-2">
                <Label>Message (Optional)</Label>
                <Textarea
                  placeholder="Add a personalized message to the invitation"
                  rows={3}
                />
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm">
                  The brand will receive an email with a secure link to access the platform and complete their profile setup.
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => sendInvitation(selectedBrand.contactEmail)}>
                  <Send className="mr-2 h-4 w-4" />
                  Send Invitation
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Meeting Scheduler Dialog */}
        <Dialog open={showMeetingDialog} onOpenChange={setShowMeetingDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Schedule Meeting with Onboarding Specialist</DialogTitle>
              <DialogDescription>
                Schedule a video call with Beka to discuss brand onboarding and next steps
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Meeting Title *</Label>
                <Input
                  placeholder="Brand Onboarding Call"
                  value={meetingFormData.title}
                  onChange={(e) => setMeetingFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Add meeting agenda or notes"
                  rows={3}
                  value={meetingFormData.description}
                  onChange={(e) => setMeetingFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={meetingFormData.date}
                    onChange={(e) => setMeetingFormData(prev => ({ ...prev, date: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time *</Label>
                  <Input
                    type="time"
                    value={meetingFormData.time}
                    onChange={(e) => setMeetingFormData(prev => ({ ...prev, time: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Duration</Label>
                <Select 
                  value={meetingFormData.duration} 
                  onValueChange={(value) => setMeetingFormData(prev => ({ ...prev, duration: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Attendee Emails * (comma-separated)</Label>
                <Input
                  type="text"
                  placeholder="beka@epicglobal.com, contact@brand.com"
                  value={meetingFormData.attendees}
                  onChange={(e) => setMeetingFormData(prev => ({ ...prev, attendees: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  Separate multiple email addresses with commas
                </p>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-green-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-green-900 mb-1">Google Meet Link Included</p>
                    <p className="text-green-700">
                      A Google Meet video conference link will be automatically generated and included in the calendar invitation.
                    </p>
                  </div>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  All attendees will receive a Google Calendar invitation with the meeting details and video link.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowMeetingDialog(false)}
                  disabled={isSchedulingMeeting}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleScheduleMeeting}
                  disabled={isSchedulingMeeting}
                >
                  {isSchedulingMeeting ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Scheduling...
                    </>
                  ) : (
                    <>
                      <Calendar className="mr-2 h-4 w-4" />
                      Schedule Meeting
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Mass Upload Dialog */}
        <Dialog open={showMassUploadDialog} onOpenChange={setShowMassUploadDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Mass Product Upload</DialogTitle>
              <DialogDescription>
                Upload multiple products at once using a CSV spreadsheet
              </DialogDescription>
            </DialogHeader>
            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload Products</TabsTrigger>
                <TabsTrigger value="preview">Preview & Import ({parsedProducts.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-4 mt-4">
                <div className="space-y-4">
                  {/* Template Download */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Step 1: Download Template</CardTitle>
                      <CardDescription>
                        Download the CSV template with all required fields
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button onClick={downloadTemplate} variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        Download CSV Template
                      </Button>
                      <div className="mt-4 p-3 bg-muted rounded-lg">
                        <p className="text-xs mb-2">Template includes:</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                          <div>• Product Name*</div>
                          <div>• Retail Price*</div>
                          <div>• MFNSKU*</div>
                          <div>• Countries</div>
                          <div>• Website Link</div>
                          <div>• Compliance Docs</div>
                          <div>• Description & Brand</div>
                          <div>• Image URLs</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* File Upload */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Step 2: Fill Out & Upload</CardTitle>
                      <CardDescription>
                        Complete the template and upload your CSV file
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="border-2 border-dashed rounded-lg p-8 text-center">
                        <input
                          type="file"
                          accept=".csv"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="csv-upload"
                        />
                        <label htmlFor="csv-upload" className="cursor-pointer">
                          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <p className="mb-2">
                            {uploadedFile ? uploadedFile.name : "Click to upload CSV file"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            CSV files only, maximum 10MB
                          </p>
                        </label>
                      </div>

                      {uploadedFile && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center gap-3">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <div>
                              <p className="text-sm">File uploaded: {uploadedFile.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {parsedProducts.length} products parsed
                                {validationErrors.length > 0 && `, ${validationErrors.length} errors found`}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Format Guide */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Formatting Guide</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm space-y-2">
                        <div className="flex gap-2">
                          <Badge variant="outline">*</Badge>
                          <span className="text-muted-foreground">= Required field</span>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline">;</Badge>
                          <span className="text-muted-foreground">Use semicolons to separate multiple values (countries, images, docs)</span>
                        </div>
                        <div className="flex gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Price format: 149.99 (no currency symbol)</span>
                        </div>
                        <div className="flex gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Countries: Use full names as shown in Step 3</span>
                        </div>
                      </div>

                      <Separator />

                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Example country format:</p>
                        <code className="block bg-muted p-2 rounded">
                          United States;Canada;United Kingdom
                        </code>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="preview" className="mt-4">
                <div className="space-y-4">
                  {/* Validation Errors */}
                  {validationErrors.length > 0 && (
                    <Card className="border-red-200 bg-red-50">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2 text-red-700">
                          <AlertCircle className="h-5 w-5" />
                          Validation Errors ({validationErrors.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-32">
                          <div className="space-y-1">
                            {validationErrors.map((error, idx) => (
                              <p key={idx} className="text-sm text-red-700">
                                • {error}
                              </p>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  )}

                  {/* Parsed Products Preview */}
                  {parsedProducts.length > 0 ? (
                    <>
                      <Card>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-base">Products Ready to Import</CardTitle>
                              <CardDescription>
                                Review the parsed products before importing
                              </CardDescription>
                            </div>
                            <Badge variant="default">{parsedProducts.length} Products</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-96">
                            <div className="space-y-3">
                              {parsedProducts.map((product, idx) => (
                                <Card key={idx}>
                                  <CardContent className="pt-4">
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                      <div>
                                        <span className="text-muted-foreground">Name:</span>
                                        <p>{product.name}</p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">SKU:</span>
                                        <p>{product.mfnsku}</p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">Price:</span>
                                        <p>${product.retailPrice}</p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">Countries:</span>
                                        <p>{product.countries.length || 0} selected</p>
                                      </div>
                                      {product.brand && (
                                        <div>
                                          <span className="text-muted-foreground">Brand:</span>
                                          <p>{product.brand}</p>
                                        </div>
                                      )}
                                      {product.websiteLink && (
                                        <div>
                                          <span className="text-muted-foreground">Website:</span>
                                          <p className="truncate text-blue-600">{product.websiteLink}</p>
                                        </div>
                                      )}
                                      <div>
                                        <span className="text-muted-foreground">Images:</span>
                                        <p>{product.images.length} URL(s)</p>
                                      </div>
                                      <div>
                                        <span className="text-muted-foreground">Docs:</span>
                                        <p>{product.complianceDocs.length} file(s)</p>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>

                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setUploadedFile(null);
                            setParsedProducts([]);
                            setValidationErrors([]);
                          }}
                        >
                          Clear Upload
                        </Button>
                        <Button
                          onClick={importProducts}
                          disabled={parsedProducts.length === 0 || validationErrors.length > 0}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Import {parsedProducts.length} Product(s)
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg mb-2">No Products Uploaded</h3>
                      <p className="text-sm text-muted-foreground">
                        Upload a CSV file to see the preview here
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Show animated loading screen
  if (isLoadingBrands) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <AnimatedEpicLogo />
      </div>
    );
  }

  // List View
  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b bg-card flex-shrink-0">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-lg flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Brand Onboarding
                </h1>
                <p className="text-sm text-muted-foreground">
                  Manage brand profiles and onboarding workflow
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings className="mr-2 h-4 w-4" />
                    Tools
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={async () => {
                      console.log('📊 Brand Analysis:');
                      console.log('Total brands:', brands.length);
                      
                      // Group by company name
                      const brandsByName = brands.reduce((acc, brand) => {
                        const name = brand.companyName || 'Unnamed';
                        if (!acc[name]) acc[name] = [];
                        acc[name].push(brand);
                        return acc;
                      }, {} as Record<string, typeof brands>);
                      
                      // Find duplicates
                      const duplicates = Object.entries(brandsByName)
                        .filter(([_, brands]) => brands.length > 1)
                        .map(([name, brands]) => ({ name, count: brands.length, brands }));
                      
                      console.log('Duplicate brand names:', duplicates);
                      console.log('Unique brands:', Object.keys(brandsByName).length);
                      
                      if (duplicates.length > 0) {
                        toast.error(`Found ${duplicates.length} duplicate brand names! Check console for details.`);
                      } else {
                        toast.success(`All ${brands.length} brands have unique names`);
                      }
                    }}
                  >
                    <Info className="mr-2 h-4 w-4" />
                    Analyze Brands
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={createNewBrand}>
                <Plus className="mr-2 h-4 w-4" />
                New Brand Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoadingBrands ? (
          <div className="flex items-center justify-center py-12">
            <AnimatedEpicLogo />
          </div>
        ) : brands.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg mb-2">No brands yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first brand profile to get started
              </p>
              <Button onClick={createNewBrand}>
                <Plus className="mr-2 h-4 w-4" />
                New Brand Profile
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Multi-Brand Info */}
            {brands.length > 0 && (
              <Alert className="mb-6 bg-blue-50 border-blue-200">
                <Info className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  <strong>Managing Multiple Brands?</strong> You can create and manage unlimited brand profiles. 
                  Click "New Brand Profile" to add another brand, or click on any brand card below to edit it.
                </AlertDescription>
              </Alert>
            )}

            {/* Search and Filter Bar */}
            <div className="mb-6 flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search brands by name, email, or EIN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Label className="text-sm text-muted-foreground whitespace-nowrap">Sort by:</Label>
                <Select value={sortOption} onValueChange={(value: any) => setSortOption(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="a-z">A to Z</SelectItem>
                    <SelectItem value="z-a">Z to A</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 border-l pl-4">
                <div className="flex items-center gap-1">
                  <Label className="text-sm text-muted-foreground whitespace-nowrap">Card Style:</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs">Gradient and Logo Pattern use each brand's uploaded logo image</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Select value={cardBackgroundStyle} onValueChange={(value: any) => setCardBackgroundStyle(value)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blank">Blank</SelectItem>
                    <SelectItem value="gradient">Gradient</SelectItem>
                    <SelectItem value="logo">Logo Pattern</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Brand Statistics */}
            {(() => {
              // Calculate statistics
              const totalBrands = brands.length;
              const activeBrands = brands.filter(b => b.status === "active" || b.status === "approved").length;
              const pendingBrands = brands.filter(b => b.status === "pending_review" || b.status === "pending").length;
              const archivedBrands = brands.filter(b => b.status === "archived").length;
              const offboardingBrands = brands.filter(b => b.status === "sell_through" || b.status === "product_removal").length;

              return (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                  <Card className="border-l-4 border-l-[#7cb342]">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Brands</p>
                          <p className="text-2xl mt-1">{totalBrands}</p>
                        </div>
                        <Building className="h-8 w-8 text-[#7cb342] opacity-60" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Active</p>
                          <p className="text-2xl mt-1">{activeBrands}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-500 opacity-60" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-[#ff8c42]">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Pending</p>
                          <p className="text-2xl mt-1">{pendingBrands}</p>
                        </div>
                        <Clock className="h-8 w-8 text-[#ff8c42] opacity-60" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-yellow-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Offboarding</p>
                          <p className="text-2xl mt-1">{offboardingBrands}</p>
                        </div>
                        <PackageX className="h-8 w-8 text-yellow-500 opacity-60" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-l-4 border-l-gray-400">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Archived</p>
                          <p className="text-2xl mt-1">{archivedBrands}</p>
                        </div>
                        <Archive className="h-8 w-8 text-gray-400 opacity-60" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            })()}

            {/* Brand Cards Grid */}
            {(() => {
              // Filter brands based on search query
              const filteredBrands = brands.filter(brand => {
                if (!searchQuery) return true;
                const query = searchQuery.toLowerCase();
                return (
                  brand.companyName.toLowerCase().includes(query) ||
                  brand.contactEmail.toLowerCase().includes(query) ||
                  brand.ein.toLowerCase().includes(query)
                );
              });

              // Sort brands based on sort option
              const sortedBrands = [...filteredBrands].sort((a, b) => {
                switch (sortOption) {
                  case "newest":
                    return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
                  case "oldest":
                    return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
                  case "a-z":
                    return a.companyName.localeCompare(b.companyName);
                  case "z-a":
                    return b.companyName.localeCompare(a.companyName);
                  default:
                    return 0;
                }
              });

              // Show "no results" message if search returns nothing
              if (sortedBrands.length === 0) {
                return (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg mb-2">No brands found</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Try adjusting your search query
                      </p>
                      <Button variant="outline" onClick={() => setSearchQuery("")}>
                        Clear Search
                      </Button>
                    </div>
                  </div>
                );
              }

              return (
                <>
                  {/* Filtered count indicator */}
                  {searchQuery && (
                    <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                      <Search className="h-4 w-4" />
                      <span>
                        Showing {sortedBrands.length} of {brands.length} brand{brands.length !== 1 ? 's' : ''}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setSearchQuery("")}
                        className="h-6 px-2 text-xs"
                      >
                        Clear
                      </Button>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sortedBrands.map((brand) => (
              <Card
                key={brand.id}
                className="hover:shadow-md transition-shadow overflow-hidden relative"
                style={cardBackgroundStyle === 'gradient' ? getCardBackgroundStyle(brand) : {}}
              >
              {cardBackgroundStyle === 'logo' && brand.profileImage && (
                <div style={getCardBackgroundStyle(brand)} />
              )}
              <CardHeader className="relative z-10">
                <div className="flex items-start justify-between">
                  <div 
                    className="flex items-center gap-3 flex-1 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      console.log('📝 Opening brand for editing:', {
                        id: brand.id,
                        name: brand.companyName,
                        step: brand.onboardingStep,
                        status: brand.status,
                        products: brand.products?.length || 0
                      });
                      setSelectedBrand(brand);
                      setCurrentStep(brand.onboardingStep || 1);
                      setActiveView("detail");
                      toast.info(`Opening ${brand.companyName} for editing`);
                    }}
                  >
                    {brand.profileImage ? (
                      <ImageWithFallback
                        src={brand.profileImage}
                        alt={brand.companyName}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 bg-muted rounded-lg flex items-center justify-center">
                        <Building className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-base">{brand.companyName}</CardTitle>
                      <CardDescription className="text-xs">{brand.contactEmail}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {/* Quick Delete Button for Testing */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBrandToOffboard(brand);
                        setShowDeleteDialog(true);
                      }}
                      title="Delete brand (testing)"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        {brand.status === "archived" ? (
                          <>
                            <DropdownMenuItem onClick={() => {
                              setBrandToOffboard(brand);
                              setShowReactivateDialog(true);
                            }}>
                              <RotateCcw className="mr-2 h-4 w-4" />
                              Reactivate Brand
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => {
                                setBrandToOffboard(brand);
                                setShowDeleteDialog(true);
                              }}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Permanently
                            </DropdownMenuItem>
                          </>
                        ) : brand.status === "active" || brand.status === "approved" ? (
                          <>
                            <DropdownMenuItem onClick={() => handleStartOffboarding(brand)}>
                              <PackageX className="mr-2 h-4 w-4" />
                              Start Offboarding
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              setBrandToOffboard(brand);
                              setShowArchiveDialog(true);
                            }}>
                              <Archive className="mr-2 h-4 w-4" />
                              Archive Brand
                            </DropdownMenuItem>
                          </>
                        ) : brand.status === "sell_through" || brand.status === "product_removal" ? (
                          <>
                            <DropdownMenuItem onClick={() => {
                              setBrandToOffboard(brand);
                              setShowArchiveDialog(true);
                            }}>
                              <Archive className="mr-2 h-4 w-4" />
                              Complete & Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              setBrandToOffboard(brand);
                              setShowReactivateDialog(true);
                            }}>
                              <RotateCcw className="mr-2 h-4 w-4" />
                              Cancel Offboarding
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <>
                            <DropdownMenuItem 
                              onClick={() => {
                                console.log('✏️ Edit button clicked for brand:', brand.companyName);
                                setSelectedBrand(brand);
                                setCurrentStep(brand.onboardingStep || 1);
                                setActiveView("detail");
                                toast.info(`Editing ${brand.companyName}`);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Brand
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleStartOffboarding(brand)}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Offboard Brand
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 relative z-10">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span>{(() => {
                      let completed = 0;
                      const total = 8;
                      const productCount = getProductCountByBrand(brand.id);
                      if (brand.companyName && brand.ein && brand.contactEmail) completed++;
                      if ((brand.teamMembers || []).length > 0) completed++;
                      if ((brand.eligibleMarketplaces || []).length > 0 && (brand.eligibleCountries || []).length > 0) completed++;
                      if (productCount > 0) completed++;
                      if (brand.brandRegistry?.tmNumber) completed++;
                      if (brand.goals?.salesTargets > 0) completed++;
                      if (allProducts.filter(p => (p.brandId === brand.id || p.brand === brand.companyName) && p.status === "approved").length > 0) completed++;
                      if (brand.onboardingStep >= 8) completed++;
                      return Math.round((completed / total) * 100);
                    })()}%</span>
                  </div>
                  <Progress value={(() => {
                    let completed = 0;
                    const total = 8;
                    const productCount = getProductCountByBrand(brand.id);
                    if (brand.companyName && brand.ein && brand.contactEmail) completed++;
                    if ((brand.teamMembers || []).length > 0) completed++;
                    if ((brand.eligibleMarketplaces || []).length > 0 && (brand.eligibleCountries || []).length > 0) completed++;
                    if (productCount > 0) completed++;
                    if (brand.brandRegistry?.tmNumber) completed++;
                    if (brand.goals?.salesTargets > 0) completed++;
                    if (allProducts.filter(p => (p.brandId === brand.id || p.brand === brand.companyName) && p.status === "approved").length > 0) completed++;
                    if (brand.onboardingStep >= 8) completed++;
                    return Math.round((completed / total) * 100);
                  })()} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs">Team</span>
                    <span>{brand.teamMembers?.length || 0} members</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Products</span>
                    <span>{getProductCountByBrand(brand.id)} items</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Markets</span>
                    <span>{brand.eligibleMarketplaces?.length || 0}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Step</span>
                    <span>{brand.onboardingStep || 1}/8</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={
                      brand.status === "active" ? "default" :
                      brand.status === "approved" ? "default" :
                      brand.status === "archived" ? "outline" :
                      brand.status === "sell_through" ? "secondary" :
                      brand.status === "product_removal" ? "destructive" :
                      brand.status === "pending_offboarding" ? "secondary" :
                      brand.status === "pending_review" ? "secondary" : "outline"
                    }>
                      {brand.status === "sell_through" ? "Sell Through" :
                       brand.status === "product_removal" ? "Product Removal" :
                       brand.status === "pending_offboarding" ? "Pending Offboarding" :
                       brand.status?.replace("_", " ") || "Unknown"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {brand.lastModified}
                    </span>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('✏️ Edit button clicked for brand:', brand.companyName);
                      setSelectedBrand(brand);
                      setCurrentStep(brand.onboardingStep || 1);
                      // Load brand permissions if they exist
                      if (brand.permissions) {
                        setBrandPermissions(brand.permissions);
                      }
                      setActiveView("detail");
                      toast.info(`Opening ${brand.companyName} for editing`);
                    }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Brand Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
                    ))}
                  </div>
                </>
              );
            })()}
          </>
        )}
      </div>

      {/* Brand View Preview Dialog */}
      <Dialog open={showBrandViewPreview} onOpenChange={setShowBrandViewPreview}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Brand View Preview: {selectedBrand?.companyName}</DialogTitle>
            <DialogDescription>
              This is what the brand partner will see when they access the platform
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Alert>
              <Eye className="h-4 w-4" />
              <AlertDescription>
                In Brand View mode, partners can only see their own products, inventory, and performance data. They cannot access other brands' information.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Product Visibility</CardTitle>
                <CardDescription>Products visible to this brand</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedBrand?.products.slice(0, 3).map((product, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                      <Package className="h-8 w-8 text-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">SKU: {product.mfnsku}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">${product.retailPrice.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">{product.countries.length} markets</p>
                      </div>
                    </div>
                  ))}
                  {(selectedBrand?.products.length || 0) > 3 && (
                    <p className="text-sm text-muted-foreground text-center pt-2">
                      + {(selectedBrand?.products.length || 0) - 3} more products
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Features Available to Brand</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>View own inventory</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Edit product listings</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>View sales analytics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Upload product images</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>View performance reports</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Manage team members</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600" />
                    <span>View other brands</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <X className="h-4 w-4 text-red-600" />
                    <span>Access admin console</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowBrandViewPreview(false)}
              >
                Close Preview
              </Button>
              <Button 
                className="flex-1"
                onClick={() => {
                  setShowBrandViewPreview(false);
                  // Navigate to inventory with brand view mode set
                  const event = new CustomEvent('switch-brand-view', {
                    detail: { brandId: selectedBrand?.id || 'samsung' }
                  });
                  window.dispatchEvent(event);
                  toast.success(`Switched to ${selectedBrand?.companyName} view`);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Switch to This View
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Offboarding Dialog */}
      <Dialog open={showOffboardingDialog} onOpenChange={setShowOffboardingDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Start Brand Offboarding</DialogTitle>
            <DialogDescription>
              Choose how to handle this brand's offboarding process
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Starting offboarding will prevent new SKU creation and freeze the onboarding workflow
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <Label>Offboarding Method</Label>
              <div className="space-y-3">
                <div 
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    offboardingType === "sell_through" 
                      ? "border-primary bg-primary/5" 
                      : "hover:border-primary/50"
                  }`}
                  onClick={() => setOffboardingType("sell_through")}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      checked={offboardingType === "sell_through"}
                      onCheckedChange={(checked) => {
                        if (checked) setOffboardingType("sell_through");
                      }}
                    />
                    <div className="flex-1">
                      <p className="font-medium">Sell-Through Mode</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Keep listings active until inventory depletes. Stop inbound shipments. 
                        Listings auto-archive when stock reaches zero.
                      </p>
                    </div>
                  </div>
                </div>

                <div 
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    offboardingType === "product_removal" 
                      ? "border-destructive bg-destructive/5" 
                      : "hover:border-destructive/50"
                  }`}
                  onClick={() => setOffboardingType("product_removal")}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      checked={offboardingType === "product_removal"}
                      onCheckedChange={(checked) => {
                        if (checked) setOffboardingType("product_removal");
                      }}
                    />
                    <div className="flex-1">
                      <p className="font-medium">Product Removal</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Immediately unpublish all listings from marketplaces, stop all ad campaigns, 
                        and flag inventory for return/removal.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Reason for Offboarding</Label>
              <Textarea 
                placeholder="Enter the reason for offboarding this brand..."
                value={offboardingReason}
                onChange={(e) => setOffboardingReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => {
                setShowOffboardingDialog(false);
                setOffboardingType(null);
                setOffboardingReason("");
              }}
            >
              Cancel
            </Button>
            <Button 
              className="flex-1"
              onClick={handleConfirmOffboarding}
              disabled={!offboardingType}
            >
              <PackageX className="mr-2 h-4 w-4" />
              Start Offboarding
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Archive Brand Dialog */}
      <AlertDialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Brand</AlertDialogTitle>
            <AlertDialogDescription>
              This will archive <strong>{brandToOffboard?.companyName}</strong> and automatically:
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-4">
            <div className="flex items-center gap-2 text-sm">
              <XCircle className="h-4 w-4 text-destructive" />
              <span>Remove all listings from marketplaces</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <XCircle className="h-4 w-4 text-destructive" />
              <span>Stop all advertising campaigns</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Archive className="h-4 w-4 text-muted-foreground" />
              <span>Move all data to read-only archive</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-600" />
              <span>Preserve all historical data</span>
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Archived brands can be reactivated at any time to restore listings and products.
            </AlertDescription>
          </Alert>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchiveBrand}>
              <Archive className="mr-2 h-4 w-4" />
              Archive Brand
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reactivate Brand Dialog */}
      <AlertDialog open={showReactivateDialog} onOpenChange={setShowReactivateDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reactivate Brand</AlertDialogTitle>
            <AlertDialogDescription>
              This will reactivate <strong>{brandToOffboard?.companyName}</strong> and automatically:
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-4">
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-600" />
              <span>Restore brand profile and products</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-600" />
              <span>Re-enable listing management</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-600" />
              <span>Allow new product creation</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span>Listings must be manually republished</span>
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You'll need to manually republish listings and restart ad campaigns as needed.
            </AlertDescription>
          </Alert>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleReactivateBrand}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reactivate Brand
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Brand Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Permanently Delete Brand</AlertDialogTitle>
            <AlertDialogDescription>
              This will <strong className="text-destructive">permanently delete</strong> all data for <strong>{brandToOffboard?.companyName}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3 py-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> This action cannot be undone. All historical data will be permanently removed.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Trash2 className="h-4 w-4 text-destructive" />
                <span>All product data will be deleted</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Trash2 className="h-4 w-4 text-destructive" />
                <span>All historical sales data will be deleted</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Trash2 className="h-4 w-4 text-destructive" />
                <span>All team member associations will be removed</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Must be archived for at least 30 days</span>
              </div>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteBrand}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Brand Submission Progress Dialog */}
      <Dialog open={showSubmissionDialog} onOpenChange={setShowSubmissionDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {submissionResults ? 'Brand Activation Complete' : 'Activating Brand...'}
            </DialogTitle>
            <DialogDescription>
              {submissionResults 
                ? 'Review the activation summary below' 
                : 'Activating brand and making products available in the system'}
            </DialogDescription>
          </DialogHeader>

          {!submissionResults ? (
            <div className="space-y-4 py-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{submissionProgress}%</span>
                </div>
                <Progress value={submissionProgress} className="h-2" />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${submissionProgress >= 10 ? 'text-green-600' : 'text-muted-foreground'}`} />
                  <span>Initializing brand activation...</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${submissionProgress >= 50 ? 'text-green-600' : 'text-muted-foreground'}`} />
                  <span>Activating products in system...</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${submissionProgress >= 80 ? 'text-green-600' : 'text-muted-foreground'}`} />
                  <span>Setting up brand infrastructure...</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`h-4 w-4 ${submissionProgress >= 100 ? 'text-green-600' : 'text-muted-foreground'}`} />
                  <span>Finalizing brand activation...</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <div>
                    <p className="font-medium text-green-900">Brand Successfully Activated!</p>
                    <p className="text-sm text-green-700">Products are now available in the system</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-white rounded p-3 border">
                    <p className="text-muted-foreground">Products Activated</p>
                    <p className="text-2xl font-bold text-green-600">{submissionResults.productsSubmitted}</p>
                  </div>
                  <div className="bg-white rounded p-3 border">
                    <p className="text-muted-foreground">Ready for Marketplace</p>
                    <p className="text-2xl font-bold text-blue-600">{submissionResults.adsCreated}</p>
                  </div>
                </div>
              </div>

              {submissionResults.errors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-medium mb-1">{submissionResults.errors.length} Warning(s):</p>
                    <ul className="text-xs space-y-1">
                      {submissionResults.errors.map((error, idx) => (
                        <li key={idx}>• {error}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setShowSubmissionDialog(false);
                    setSubmissionResults(null);
                    setSubmissionProgress(0);
                  }}
                >
                  Close
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    setShowSubmissionDialog(false);
                    setSubmissionResults(null);
                    setSubmissionProgress(0);
                    setActiveView('list');
                  }}
                >
                  View All Brands
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Product Hierarchy Editor */}
      <ProductHierarchyEditor
        open={hierarchyEditorOpen}
        onOpenChange={setHierarchyEditorOpen}
        productSku={editingHierarchySKU}
        initialData={editingHierarchyInitialData}
        onSave={handleHierarchySaved}
      />
    </div>
  );
}
