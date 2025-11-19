import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ScrollArea } from "./ui/scroll-area";
import { 
  ArrowLeft, ArrowRight, Upload, FileText, Image, DollarSign, Package, Building, 
  CheckCircle, AlertCircle, AlertTriangle, Users, Globe, Mail, Shield, Target, TrendingUp, 
  Plus, Trash2, Check, Sparkles, Rocket, Award, Lock, Edit, X, Info, Clock
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { damService, fileToAsset } from "../utils/damService";
import epicLogo from 'figma:asset/80686123af5c1a7870c96da15858f848f471df62.png';
import { Alert, AlertDescription } from "./ui/alert";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { COUNTRIES_BY_REGION } from "../utils/marketplaceCountryConstants";
import BrandCard from "./BrandCard";
import { OnboardingBrandFull } from "../utils/productDataTypes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import MarketplaceCountryGrid from "./MarketplaceCountryGrid";

interface BrandViewOnboardingProps {
  onBack: (brandId?: string) => void;
  brandId?: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  status?: "active" | "pending" | "inactive";
  addedDate?: string;
}

interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  badgeColor: string;
  badgeText: string;
  permissions: string[];
  isBuiltIn: boolean;
}

interface Product {
  id: string;
  name: string;
  websiteLink: string;
  mfnsku: string;
  retailPrice: number;
  images: string[];
  countries: string[];
  complianceDocs?: string[];
  marketplaces?: string[];
  status?: "draft" | "pending" | "approved" | "rejected";
  progress?: number;
}

interface BrandData {
  companyName: string;
  brandName: string;
  profileImage: string;
  ein: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  
  // Finance Contact
  financeContact: {
    name: string;
    email: string;
    phone: string;
    mobile: string;
    fax: string;
  };
  
  // Company Website
  companyWebsite: string;
  
  // Enhanced Business Address
  businessAddress: {
    street: string;
    city: string;
    stateProvinceRegion: string;
    zipPostalCode: string;
    country: string;
  };
  
  // Tax Information
  taxInformation: {
    tinEin: string;
    countryOfTaxRegistration: string;
    w9FormUrl: string;
    taxExemptCertificateUrl: string;
  };
  
  // Business Details
  businessDetails: {
    termsOfService: string;
    businessType: string;
    dateEstablished: string;
    primaryGoodsServices: string;
    preferredPaymentMethod: string;
  };
  
  // Banking Information (ACH)
  bankingInformation: {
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
  authorization: {
    authorizedName: string;
    authorizedTitle: string;
    signature: string;
    signatureDate: string;
  };
  
  teamMembers: TeamMember[];
  marketplacesByCountry: Record<string, string[]>; // New structure
  eligibleMarketplaces: string[]; // Legacy - for backward compatibility
  eligibleCountries: string[]; // Legacy - for backward compatibility
  products: Product[];
  brandRegistry: {
    tmNumber: string;
    transparency: boolean;
  };
  goals: {
    salesTargets: number;
    marketExpansion: string[];
    timeline: string;
  };
  status?: 'draft' | 'in_review' | 'pending' | 'active' | 'rejected';
}

const ONBOARDING_STEPS = [
  { id: 1, name: "Welcome", icon: Rocket },
  { id: 2, name: "Company Information", icon: Building },
  { id: 3, name: "Team Members", icon: Users },
  { id: 4, name: "Permissions", icon: Lock },
  { id: 5, name: "Eligible Markets", icon: Globe },
  { id: 6, name: "Product Catalog", icon: Package },
  { id: 7, name: "Brand Registry", icon: Shield },
  { id: 8, name: "Review & Submit", icon: CheckCircle },
];

const MARKETPLACES = [
  "Amazon US", "Amazon CA", "Amazon UK", "Amazon DE", "Amazon FR", "Amazon IT", "Amazon ES", "Amazon JP",
  "Walmart", "eBay", "Shopify", "TikTok Shop"
];

const COUNTRIES = [
  "United States", "Canada", "United Kingdom", "Germany", "France", "Italy", "Spain",
  "Japan", "Australia", "Mexico"
];

export default function BrandViewOnboarding({ onBack, brandId }: BrandViewOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [brandData, setBrandData] = useState<BrandData>({
    companyName: "",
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
    teamMembers: [],
    marketplacesByCountry: {},
    eligibleMarketplaces: [],
    eligibleCountries: [],
    products: [],
    brandRegistry: {
      tmNumber: "",
      transparency: false
    },
    goals: {
      salesTargets: 0,
      marketExpansion: [],
      timeline: "6 months"
    }
  });

  const logoInputRef = useRef<HTMLInputElement>(null);

  // Role Templates State
  const [roleTemplates, setRoleTemplates] = useState<RoleTemplate[]>([
    {
      id: 'admin',
      name: 'Brand Administrator',
      description: 'Complete control over all brand features',
      badgeColor: 'bg-[#7cb342]',
      badgeText: 'Full Access',
      permissions: ['Product Management', 'Financial Data Access', 'Team Management', 'Purchase Orders'],
      isBuiltIn: true
    },
    {
      id: 'operations',
      name: 'Operations Manager',
      description: 'Inventory, fulfillment, and warehouse access',
      badgeColor: 'bg-blue-500',
      badgeText: 'Operations',
      permissions: ['Inventory Management', 'Warehouse Operations', 'Purchase Orders', 'Limited Financial Access'],
      isBuiltIn: true
    },
    {
      id: 'marketing',
      name: 'Marketing Manager',
      description: 'Advertising, listings, and marketplace performance',
      badgeColor: 'bg-[#ff8c42]',
      badgeText: 'Marketing',
      permissions: ['Advertising Campaigns', 'Listing Management', 'Marketplace Performance', 'No Inventory Access'],
      isBuiltIn: true
    },
    {
      id: 'viewer',
      name: 'Viewer',
      description: 'View-only access to basic information',
      badgeColor: 'bg-gray-400',
      badgeText: 'Read-Only',
      permissions: ['View Products', 'View Analytics', 'No Editing Access', 'No Financial Data'],
      isBuiltIn: true
    }
  ]);

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RoleTemplate | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    badgeColor: '',
    badgeText: '',
    permissions: [] as string[]
  });

  // Member Permissions Editor State
  const [editingMemberPermissions, setEditingMemberPermissions] = useState<TeamMember | null>(null);
  const [memberPermissionsForm, setMemberPermissionsForm] = useState<string[]>([]);

  // Active Permissions Tab State
  const [activePermissionsTab, setActivePermissionsTab] = useState<'roles' | 'team'>('roles');

  // Product Management Tab State
  const [activeProductTab, setActiveProductTab] = useState<'manual' | 'csv'>('manual');
  
  // Product Soft Delete State
  const [softDeletedProducts, setSoftDeletedProducts] = useState<Set<string>>(new Set());
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{ open: boolean; productId: string; productName: string }>({
    open: false,
    productId: '',
    productName: ''
  });

  // Warn user before leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (brandId) {
      loadBrandData(brandId);
    }
  }, [brandId]);

  // Helper function to convert BrandProfile TeamMember to BrandViewOnboarding TeamMember
  const convertTeamMemberToSimpleFormat = (member: any): TeamMember => {
    // If permissions is an object (BrandPermissions), extract permission names
    let permissionsList: string[] = [];
    if (member.permissions && typeof member.permissions === 'object' && !Array.isArray(member.permissions)) {
      // Extract permission names from BrandPermissions object
      // This is a simplified conversion - you may want to customize based on your needs
      permissionsList = [];
    } else if (Array.isArray(member.permissions)) {
      permissionsList = member.permissions;
    }

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role || "Viewer",
      permissions: permissionsList,
      status: member.status || "pending",
      addedDate: member.addedDate || new Date().toISOString().split('T')[0]
    };
  };

  const loadBrandData = async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        const loadedBrand = data.brand;
        
        // Transform BrandProfile to BrandData structure
        const convertedTeamMembers = (loadedBrand.teamMembers || []).map(convertTeamMemberToSimpleFormat);
        
        setBrandData({
          companyName: loadedBrand.companyName || "",
          brandName: loadedBrand.brandName || "",
          profileImage: loadedBrand.profileImage || "",
          ein: loadedBrand.ein || "",
          contactEmail: loadedBrand.contactEmail || "",
          contactPhone: loadedBrand.contactPhone || "",
          address: loadedBrand.address || "",
          financeContact: {
            name: loadedBrand.financeContact?.name || "",
            email: loadedBrand.financeContact?.email || "",
            phone: loadedBrand.financeContact?.phone || "",
            mobile: loadedBrand.financeContact?.mobile || "",
            fax: loadedBrand.financeContact?.fax || ""
          },
          companyWebsite: loadedBrand.companyWebsite || "",
          businessAddress: {
            street: loadedBrand.businessAddress?.street || "",
            city: loadedBrand.businessAddress?.city || "",
            stateProvinceRegion: loadedBrand.businessAddress?.stateProvinceRegion || "",
            zipPostalCode: loadedBrand.businessAddress?.zipPostalCode || "",
            country: loadedBrand.businessAddress?.country || ""
          },
          taxInformation: {
            tinEin: loadedBrand.taxInformation?.tinEin || "",
            countryOfTaxRegistration: loadedBrand.taxInformation?.countryOfTaxRegistration || "",
            w9FormUrl: loadedBrand.taxInformation?.w9FormUrl || "",
            taxExemptCertificateUrl: loadedBrand.taxInformation?.taxExemptCertificateUrl || ""
          },
          businessDetails: {
            termsOfService: loadedBrand.businessDetails?.termsOfService || "",
            businessType: loadedBrand.businessDetails?.businessType || "",
            dateEstablished: loadedBrand.businessDetails?.dateEstablished || "",
            primaryGoodsServices: loadedBrand.businessDetails?.primaryGoodsServices || "",
            preferredPaymentMethod: loadedBrand.businessDetails?.preferredPaymentMethod || ""
          },
          bankingInformation: {
            bankName: loadedBrand.bankingInformation?.bankName || "",
            bankAddress: loadedBrand.bankingInformation?.bankAddress || "",
            bankPhone: loadedBrand.bankingInformation?.bankPhone || "",
            accountName: loadedBrand.bankingInformation?.accountName || "",
            accountNumber: loadedBrand.bankingInformation?.accountNumber || "",
            routingNumber: loadedBrand.bankingInformation?.routingNumber || "",
            swiftBicCode: loadedBrand.bankingInformation?.swiftBicCode || "",
            iban: loadedBrand.bankingInformation?.iban || "",
            accountType: loadedBrand.bankingInformation?.accountType || ""
          },
          authorization: {
            authorizedName: loadedBrand.authorization?.authorizedName || "",
            authorizedTitle: loadedBrand.authorization?.authorizedTitle || "",
            signature: loadedBrand.authorization?.signature || "",
            signatureDate: loadedBrand.authorization?.signatureDate || ""
          },
          teamMembers: convertedTeamMembers,
          marketplacesByCountry: loadedBrand.marketplacesByCountry || {},
          eligibleMarketplaces: loadedBrand.eligibleMarketplaces || [],
          eligibleCountries: loadedBrand.eligibleCountries || [],
          products: loadedBrand.products || [],
          brandRegistry: {
            tmNumber: loadedBrand.brandRegistry?.tmNumber || "",
            transparency: loadedBrand.brandRegistry?.transparency || false
          },
          goals: {
            salesTargets: loadedBrand.goals?.salesTargets || 0,
            marketExpansion: loadedBrand.goals?.marketExpansion || [],
            timeline: loadedBrand.goals?.timeline || "6 months"
          }
        });
        
        console.log('✅ Loaded brand data for Brand View:', {
          brandId: id,
          companyName: loadedBrand.companyName,
          hasMarketplaces: Object.keys(loadedBrand.marketplacesByCountry || {}).length > 0,
          teamMemberCount: (loadedBrand.teamMembers || []).length,
          productCount: (loadedBrand.products || []).length
        });
      } else {
        toast.error('Failed to load brand data');
      }
    } catch (error) {
      console.error('Error loading brand:', error);
      toast.error('Error loading brand data');
    } finally {
      setLoading(false);
    }
  };

  const saveBrandData = async () => {
    try {
      // If we have a brandId, update the existing brand. Otherwise, create new.
      const endpoint = brandId 
        ? `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brandId}/update`
        : `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/create`;
      
      const method = brandId ? 'PUT' : 'POST';

      // Transform BrandData to match BrandProfile structure for consistency with Epic's view
      const payload = {
        companyName: brandData.companyName,
        brandName: brandData.brandName,
        profileImage: brandData.profileImage,
        ein: brandData.ein,
        contactEmail: brandData.contactEmail,
        contactPhone: brandData.contactPhone,
        address: brandData.address,
        financeContact: brandData.financeContact,
        companyWebsite: brandData.companyWebsite,
        businessAddress: brandData.businessAddress,
        taxInformation: brandData.taxInformation,
        businessDetails: brandData.businessDetails,
        bankingInformation: brandData.bankingInformation,
        authorization: brandData.authorization,
        teamMembers: brandData.teamMembers,
        marketplacesByCountry: brandData.marketplacesByCountry,
        eligibleMarketplaces: brandData.eligibleMarketplaces,
        eligibleCountries: brandData.eligibleCountries,
        products: brandData.products,
        brandRegistry: {
          tmNumber: brandData.brandRegistry.tmNumber,
          transparency: brandData.brandRegistry.transparency,
          status: 'pending' as const
        },
        goals: brandData.goals,
        lastModified: new Date().toISOString().split('T')[0]
      };

      console.log(`💾 Saving brand data (${method}):`, {
        brandId,
        endpoint,
        companyName: payload.companyName
      });

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        console.log('✅ Brand data saved successfully');
        toast.success('Progress saved!');
      } else {
        const errorText = await response.text();
        console.error('❌ Save failed:', errorText);
        toast.error('Failed to save progress');
      }
    } catch (error) {
      console.error('Error saving brand:', error);
      toast.error('Failed to save progress');
    }
  };

  const updateBrandData = (updates: Partial<BrandData>) => {
    setBrandData(prev => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const assetData = await fileToAsset(file, 'brand-onboarding', undefined, 'brand-logos');
      const savedAsset = damService.addAsset(assetData);
      updateBrandData({ profileImage: savedAsset.url });
      toast.success('Logo uploaded!');
    } catch (error) {
      toast.error('Failed to upload logo');
    }
  };

  const addTeamMember = () => {
    const newMember: TeamMember = {
      id: `tm-${Date.now()}`,
      name: "",
      email: "",
      role: "Viewer",
      permissions: [],
      status: "pending",
      addedDate: new Date().toISOString().split('T')[0]
    };
    updateBrandData({
      teamMembers: [...brandData.teamMembers, newMember]
    });
  };

  const updateTeamMember = (id: string, updates: Partial<TeamMember>) => {
    updateBrandData({
      teamMembers: brandData.teamMembers.map(tm =>
        tm.id === id ? { ...tm, ...updates } : tm
      )
    });
  };

  const removeTeamMember = (id: string) => {
    updateBrandData({
      teamMembers: brandData.teamMembers.filter(tm => tm.id !== id)
    });
  };

  // Role Template Management Functions
  const handleCreateTemplate = () => {
    setEditingTemplate(null);
    setEditForm({
      name: '',
      description: '',
      badgeColor: 'bg-[#7cb342]',
      badgeText: 'Custom',
      permissions: []
    });
    setIsEditDialogOpen(true);
  };

  const handleEditTemplate = (template: RoleTemplate) => {
    setEditingTemplate(template);
    setEditForm({
      name: template.name,
      description: template.description,
      badgeColor: template.badgeColor,
      badgeText: template.badgeText,
      permissions: [...template.permissions]
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteTemplate = (templateId: string) => {
    const template = roleTemplates.find(t => t.id === templateId);
    if (template?.isBuiltIn) {
      toast.error('Cannot delete built-in templates');
      return;
    }
    setRoleTemplates(prev => prev.filter(t => t.id !== templateId));
    toast.success('Template deleted');
  };

  const handleSaveTemplate = () => {
    if (!editForm.name || !editForm.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingTemplate) {
      // Update existing template
      setRoleTemplates(prev => prev.map(t => 
        t.id === editingTemplate.id 
          ? { ...t, ...editForm }
          : t
      ));
      toast.success('Template updated');
    } else {
      // Create new template
      const newTemplate: RoleTemplate = {
        id: `custom-${Date.now()}`,
        ...editForm,
        isBuiltIn: false
      };
      setRoleTemplates(prev => [...prev, newTemplate]);
      toast.success('Template created');
    }
    setIsEditDialogOpen(false);
  };

  const handleAddPermission = (permission: string) => {
    if (permission && !editForm.permissions.includes(permission)) {
      setEditForm(prev => ({
        ...prev,
        permissions: [...prev.permissions, permission]
      }));
    }
  };

  const handleRemovePermission = (permission: string) => {
    setEditForm(prev => ({
      ...prev,
      permissions: prev.permissions.filter(p => p !== permission)
    }));
  };

  // Product addition functionality removed - will be rewritten

  const toggleMarketplace = (marketplace: string) => {
    const current = brandData.eligibleMarketplaces;
    if (current.includes(marketplace)) {
      updateBrandData({
        eligibleMarketplaces: current.filter(m => m !== marketplace)
      });
    } else {
      updateBrandData({
        eligibleMarketplaces: [...current, marketplace]
      });
    }
  };

  const toggleCountry = (country: string) => {
    const current = brandData.eligibleCountries;
    if (current.includes(country)) {
      updateBrandData({
        eligibleCountries: current.filter(c => c !== country)
      });
    } else {
      updateBrandData({
        eligibleCountries: [...current, country]
      });
    }
  };

  const calculateProgress = () => {
    let progress = 0;
    if (brandData.companyName && brandData.brandName && brandData.ein && brandData.contactEmail) progress += 11;
    if (brandData.teamMembers.length > 0) progress += 11;
    // Permissions step (always considered complete once visited)
    if (currentStep >= 4) progress += 11;
    // Check if any marketplaces are assigned to any country
    const hasMarketplaces = Object.values(brandData.marketplacesByCountry || {}).some(m => m.length > 0);
    if (hasMarketplaces) progress += 11;
    if (brandData.products.length > 0) progress += 11;
    if (brandData.brandRegistry.tmNumber) progress += 11;
    if (brandData.goals.salesTargets > 0) progress += 11;
    if (currentStep === 8) progress += 23;
    return progress;
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return true; // Welcome screen
      case 2:
        return brandData.companyName && brandData.brandName && brandData.ein && brandData.contactEmail;
      case 3:
        return brandData.teamMembers.length > 0;
      case 4:
        return true; // Permissions - can always proceed
      case 5:
        // Check if any marketplaces are assigned (read-only, so always allow proceeding)
        return true;
      case 6:
        return brandData.products.length > 0;
      case 7:
        return true; // Optional
      case 8:
        return brandData.goals.salesTargets > 0;
      case 9:
        return calculateProgress() >= 80;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (canProceed()) {
      saveBrandData();
      setHasUnsavedChanges(false);
      setCurrentStep(prev => Math.min(prev + 1, 9));
    } else {
      toast.error('Please complete all required fields before proceeding');
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (calculateProgress() < 80) {
      toast.error('Please complete at least 80% of the onboarding');
      return;
    }

    setLoading(true);
    try {
      // First save the latest data
      await saveBrandData();
      
      // Then submit for review
      const submitEndpoint = brandId
        ? `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brandId}/submit`
        : `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/submit`;

      const response = await fetch(submitEndpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(brandId ? {} : { brand: brandData })
      });

      if (response.ok) {
        setHasUnsavedChanges(false);
        toast.success('🎉 Your brand has been submitted for review!');
        setTimeout(() => onBack(), 2000);
      } else {
        toast.error('Failed to submit brand');
      }
    } catch (error) {
      console.error('Error submitting:', error);
      toast.error('Failed to submit brand');
    } finally {
      setLoading(false);
    }
  };

  const progress = calculateProgress();

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center justify-center mb-4">
              <img src={epicLogo} alt="Epic Global Logo" className="w-32 h-32 object-contain" />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-4xl">Welcome to Epic Global!</h1>
              <p className="text-xl text-muted-foreground">
                Let's get your brand set up for global success
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Card className="border-[#7cb342]/20">
                <CardHeader>
                  <Globe className="w-8 h-8 text-[#7cb342] mb-2" />
                  <CardTitle className="text-lg">Global Reach</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Access multiple marketplaces and expand internationally
                  </p>
                </CardContent>
              </Card>

              <Card className="border-[#ff8c42]/20">
                <CardHeader>
                  <TrendingUp className="w-8 h-8 text-[#ff8c42] mb-2" />
                  <CardTitle className="text-lg">Growth Tools</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    AI-powered insights and automated management
                  </p>
                </CardContent>
              </Card>

              <Card className="border-blue-500/20">
                <CardHeader>
                  <Users className="w-8 h-8 text-blue-500 mb-2" />
                  <CardTitle className="text-lg">Team Collaboration</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Invite your team and manage permissions easily
                  </p>
                </CardContent>
              </Card>
            </div>

            <Alert className="border-[#7cb342]/30 bg-[#7cb342]/5 text-left">
              <Sparkles className="w-4 h-4 text-[#7cb342]" />
              <AlertDescription>
                <strong>What you'll need:</strong>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• Company information and EIN</li>
                  <li>• Team member details</li>
                  <li>• Product catalog information</li>
                  <li>• Brand registry details (if applicable)</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>
        );

      case 2:
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <Building className="w-12 h-12 text-[#7cb342] mx-auto mb-4" />
              <h2 className="text-2xl">Company Information</h2>
              <p className="text-muted-foreground">Tell us about your business</p>
            </div>

            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-8">
                {/* Logo Upload */}
                <div className="flex flex-col items-center gap-4">
                  <Label>Company Logo</Label>
                  <div className="relative">
                    {brandData.profileImage ? (
                      <ImageWithFallback
                        src={brandData.profileImage}
                        alt="Company logo"
                        className="w-32 h-32 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                        <Image className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      className="mt-2"
                      onClick={() => logoInputRef.current?.click()}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Logo
                    </Button>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </div>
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
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Company Name *</Label>
                        <Input
                          value={brandData.companyName}
                          onChange={(e) => updateBrandData({ companyName: e.target.value })}
                          placeholder="Your Company Inc."
                        />
                      </div>
                      <div>
                        <Label>Brand Name *</Label>
                        <Input
                          value={brandData.brandName}
                          onChange={(e) => updateBrandData({ brandName: e.target.value })}
                          placeholder="Your Brand Name"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label>Company Website</Label>
                      <Input
                        type="url"
                        value={brandData.companyWebsite}
                        onChange={(e) => updateBrandData({ companyWebsite: e.target.value })}
                        placeholder="https://www.yourcompany.com"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Contact Email *</Label>
                        <Input
                          type="email"
                          value={brandData.contactEmail}
                          onChange={(e) => updateBrandData({ contactEmail: e.target.value })}
                          placeholder="contact@company.com"
                        />
                      </div>
                      <div>
                        <Label>Contact Phone</Label>
                        <Input
                          value={brandData.contactPhone}
                          onChange={(e) => updateBrandData({ contactPhone: e.target.value })}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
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
                    <div>
                      <Label>Finance Contact Name</Label>
                      <Input
                        value={brandData.financeContact.name}
                        onChange={(e) => updateBrandData({ 
                          financeContact: { ...brandData.financeContact, name: e.target.value }
                        })}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Email Address</Label>
                        <Input
                          type="email"
                          value={brandData.financeContact.email}
                          onChange={(e) => updateBrandData({ 
                            financeContact: { ...brandData.financeContact, email: e.target.value }
                          })}
                          placeholder="finance@company.com"
                        />
                      </div>
                      <div>
                        <Label>Phone Number</Label>
                        <Input
                          value={brandData.financeContact.phone}
                          onChange={(e) => updateBrandData({ 
                            financeContact: { ...brandData.financeContact, phone: e.target.value }
                          })}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Mobile Number</Label>
                        <Input
                          value={brandData.financeContact.mobile}
                          onChange={(e) => updateBrandData({ 
                            financeContact: { ...brandData.financeContact, mobile: e.target.value }
                          })}
                          placeholder="+1 (555) 987-6543"
                        />
                      </div>
                      <div>
                        <Label>Fax Number</Label>
                        <Input
                          value={brandData.financeContact.fax}
                          onChange={(e) => updateBrandData({ 
                            financeContact: { ...brandData.financeContact, fax: e.target.value }
                          })}
                          placeholder="+1 (555) 123-4568"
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
                    <div>
                      <Label>Street Address</Label>
                      <Input
                        value={brandData.businessAddress.street}
                        onChange={(e) => updateBrandData({ 
                          businessAddress: { ...brandData.businessAddress, street: e.target.value }
                        })}
                        placeholder="123 Business Street"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>City</Label>
                        <Input
                          value={brandData.businessAddress.city}
                          onChange={(e) => updateBrandData({ 
                            businessAddress: { ...brandData.businessAddress, city: e.target.value }
                          })}
                          placeholder="New York"
                        />
                      </div>
                      <div>
                        <Label>State/Province/Region</Label>
                        <Input
                          value={brandData.businessAddress.stateProvinceRegion}
                          onChange={(e) => updateBrandData({ 
                            businessAddress: { ...brandData.businessAddress, stateProvinceRegion: e.target.value }
                          })}
                          placeholder="NY"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>ZIP/Postal Code</Label>
                        <Input
                          value={brandData.businessAddress.zipPostalCode}
                          onChange={(e) => updateBrandData({ 
                            businessAddress: { ...brandData.businessAddress, zipPostalCode: e.target.value }
                          })}
                          placeholder="10001"
                        />
                      </div>
                      <div>
                        <Label>Country</Label>
                        <Input
                          value={brandData.businessAddress.country}
                          onChange={(e) => updateBrandData({ 
                            businessAddress: { ...brandData.businessAddress, country: e.target.value }
                          })}
                          placeholder="United States"
                        />
                      </div>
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
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>TIN/EIN *</Label>
                        <Input
                          value={brandData.taxInformation.tinEin}
                          onChange={(e) => updateBrandData({ 
                            taxInformation: { ...brandData.taxInformation, tinEin: e.target.value }
                          })}
                          placeholder="12-3456789"
                        />
                      </div>
                      <div>
                        <Label>Country of Tax Registration</Label>
                        <Input
                          value={brandData.taxInformation.countryOfTaxRegistration}
                          onChange={(e) => updateBrandData({ 
                            taxInformation: { ...brandData.taxInformation, countryOfTaxRegistration: e.target.value }
                          })}
                          placeholder="United States"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>W-9 Form</Label>
                      <div className="space-y-2">
                        <Input
                          value={brandData.taxInformation.w9FormUrl}
                          onChange={(e) => updateBrandData({ 
                            taxInformation: { ...brandData.taxInformation, w9FormUrl: e.target.value }
                          })}
                          placeholder="Upload or paste URL to completed W-9 form"
                        />
                        <p className="text-xs text-muted-foreground">
                          Download blank form: <a href="https://www.irs.gov/pub/irs-pdf/fw9.pdf" target="_blank" rel="noopener noreferrer" className="text-[#7cb342] hover:underline">IRS W-9 Form</a>
                        </p>
                      </div>
                    </div>
                    <div>
                      <Label>Epic Global Tax Exempt Certificate</Label>
                      <div className="space-y-2">
                        <Input
                          value={brandData.taxInformation.taxExemptCertificateUrl}
                          onChange={(e) => updateBrandData({ 
                            taxInformation: { ...brandData.taxInformation, taxExemptCertificateUrl: e.target.value }
                          })}
                          placeholder="URL to tax exempt certificate"
                        />
                        <p className="text-xs text-muted-foreground">
                          View our certificate: <a href="#" className="text-[#7cb342] hover:underline">Epic Global Tax Exempt Certificate</a>
                        </p>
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
                    <div>
                      <Label>Terms of Service / Payment Terms</Label>
                      <Textarea
                        value={brandData.businessDetails.termsOfService}
                        onChange={(e) => updateBrandData({ 
                          businessDetails: { ...brandData.businessDetails, termsOfService: e.target.value }
                        })}
                        placeholder="Net 30, Net 60, etc."
                        rows={2}
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Business Type</Label>
                        <Select
                          value={brandData.businessDetails.businessType}
                          onValueChange={(value) => updateBrandData({ 
                            businessDetails: { ...brandData.businessDetails, businessType: value }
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
                      <div>
                        <Label>Date Established</Label>
                        <Input
                          type="date"
                          value={brandData.businessDetails.dateEstablished}
                          onChange={(e) => updateBrandData({ 
                            businessDetails: { ...brandData.businessDetails, dateEstablished: e.target.value }
                          })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Primary Goods/Services Offered</Label>
                      <Textarea
                        value={brandData.businessDetails.primaryGoodsServices}
                        onChange={(e) => updateBrandData({ 
                          businessDetails: { ...brandData.businessDetails, primaryGoodsServices: e.target.value }
                        })}
                        placeholder="Describe your primary products or services"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label>Preferred Method of Payment</Label>
                      <Select
                        value={brandData.businessDetails.preferredPaymentMethod}
                        onValueChange={(value) => updateBrandData({ 
                          businessDetails: { ...brandData.businessDetails, preferredPaymentMethod: value }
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
                      <div>
                        <Label>Bank Name</Label>
                        <Input
                          value={brandData.bankingInformation.bankName}
                          onChange={(e) => updateBrandData({ 
                            bankingInformation: { ...brandData.bankingInformation, bankName: e.target.value }
                          })}
                          placeholder="Bank of America"
                        />
                      </div>
                      <div>
                        <Label>Bank Address</Label>
                        <Input
                          value={brandData.bankingInformation.bankAddress}
                          onChange={(e) => updateBrandData({ 
                            bankingInformation: { ...brandData.bankingInformation, bankAddress: e.target.value }
                          })}
                          placeholder="123 Bank St, City, State, ZIP"
                        />
                      </div>
                      <div>
                        <Label>Bank Phone Number</Label>
                        <Input
                          value={brandData.bankingInformation.bankPhone}
                          onChange={(e) => updateBrandData({ 
                            bankingInformation: { ...brandData.bankingInformation, bankPhone: e.target.value }
                          })}
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                      <div>
                        <Label>Account Name</Label>
                        <Input
                          value={brandData.bankingInformation.accountName}
                          onChange={(e) => updateBrandData({ 
                            bankingInformation: { ...brandData.bankingInformation, accountName: e.target.value }
                          })}
                          placeholder="Your Company Inc."
                        />
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Bank Account Number</Label>
                          <Input
                            type="password"
                            value={brandData.bankingInformation.accountNumber}
                            onChange={(e) => updateBrandData({ 
                              bankingInformation: { ...brandData.bankingInformation, accountNumber: e.target.value }
                            })}
                            placeholder="••••••••••"
                          />
                        </div>
                        <div>
                          <Label>Bank Routing Number (ABA)</Label>
                          <Input
                            value={brandData.bankingInformation.routingNumber}
                            onChange={(e) => updateBrandData({ 
                              bankingInformation: { ...brandData.bankingInformation, routingNumber: e.target.value }
                            })}
                            placeholder="021000021"
                          />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>SWIFT / BIC Code (International)</Label>
                          <Input
                            value={brandData.bankingInformation.swiftBicCode}
                            onChange={(e) => updateBrandData({ 
                              bankingInformation: { ...brandData.bankingInformation, swiftBicCode: e.target.value }
                            })}
                            placeholder="BOFAUS3N"
                          />
                        </div>
                        <div>
                          <Label>IBAN (International)</Label>
                          <Input
                            value={brandData.bankingInformation.iban}
                            onChange={(e) => updateBrandData({ 
                              bankingInformation: { ...brandData.bankingInformation, iban: e.target.value }
                            })}
                            placeholder="GB29 NWBK 6016 1331 9268 19"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Account Type</Label>
                        <Select
                          value={brandData.bankingInformation.accountType}
                          onValueChange={(value) => updateBrandData({ 
                            bankingInformation: { ...brandData.bankingInformation, accountType: value }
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
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Authorized Name</Label>
                        <Input
                          value={brandData.authorization.authorizedName}
                          onChange={(e) => updateBrandData({ 
                            authorization: { ...brandData.authorization, authorizedName: e.target.value }
                          })}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label>Title</Label>
                        <Input
                          value={brandData.authorization.authorizedTitle}
                          onChange={(e) => updateBrandData({ 
                            authorization: { ...brandData.authorization, authorizedTitle: e.target.value }
                          })}
                          placeholder="CEO, CFO, etc."
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Signature</Label>
                        <Input
                          value={brandData.authorization.signature}
                          onChange={(e) => updateBrandData({ 
                            authorization: { ...brandData.authorization, signature: e.target.value }
                          })}
                          placeholder="Type full name to sign"
                        />
                      </div>
                      <div>
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={brandData.authorization.signatureDate}
                          onChange={(e) => updateBrandData({ 
                            authorization: { ...brandData.authorization, signatureDate: e.target.value }
                          })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </div>
        );

      case 3:
        return (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <Users className="w-12 h-12 text-[#ff8c42] mx-auto mb-4" />
              <h2 className="text-2xl">Team Members</h2>
              <p className="text-muted-foreground">Add your team to collaborate</p>
            </div>

            <div className="space-y-4">
              {brandData.teamMembers.map((member) => (
                <Card key={member.id}>
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label>Name</Label>
                        <Input
                          value={member.name}
                          onChange={(e) => updateTeamMember(member.id, { name: e.target.value })}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={member.email}
                          onChange={(e) => updateTeamMember(member.id, { email: e.target.value })}
                          placeholder="john@company.com"
                        />
                      </div>
                      <div className="flex gap-2 items-end">
                        <div className="flex-1">
                          <Label>Role</Label>
                          <Select
                            value={member.role}
                            onValueChange={(value) => updateTeamMember(member.id, { role: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {roleTemplates.map((template) => (
                                <SelectItem key={template.id} value={template.name}>
                                  <div className="flex items-center gap-2">
                                    <Badge className={`${template.badgeColor} scale-75`}>
                                      {template.badgeText}
                                    </Badge>
                                    <span>{template.name}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeTeamMember(member.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                variant="outline"
                className="w-full"
                onClick={addTeamMember}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Team Member
              </Button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center mb-8">
              {activePermissionsTab === 'roles' ? (
                <>
                  <Award className="w-12 h-12 text-[#7cb342] mx-auto mb-4" />
                  <h2 className="text-2xl">Role Templates</h2>
                  <p className="text-muted-foreground">Create and manage permission templates for your team</p>
                </>
              ) : (
                <>
                  <Users className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                  <h2 className="text-2xl">Team Access</h2>
                  <p className="text-muted-foreground">Configure individual team member permissions</p>
                </>
              )}
            </div>

            <Tabs value={activePermissionsTab} onValueChange={(value) => setActivePermissionsTab(value as 'roles' | 'team')} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="roles">Role Templates</TabsTrigger>
                <TabsTrigger value="team">Team Access</TabsTrigger>
              </TabsList>

              <TabsContent value="roles" className="space-y-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-muted-foreground">
                    Manage role templates for your team members
                  </p>
                  <Button
                    onClick={handleCreateTemplate}
                    size="sm"
                    className="bg-gradient-to-r from-[#7cb342] to-[#ff8c42] hover:opacity-90"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Custom Role
                  </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {roleTemplates.map((template) => (
                    <Card 
                      key={template.id} 
                      className={`border-${template.badgeColor.replace('bg-', '')}/30 relative group`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <Badge className={template.badgeColor}>{template.badgeText}</Badge>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0"
                              onClick={() => handleEditTemplate(template)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            {!template.isBuiltIn && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                                onClick={() => handleDeleteTemplate(template.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                        <CardTitle className="text-base mt-2">{template.name}</CardTitle>
                        <CardDescription>{template.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-xs">
                          {template.permissions.map((permission, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              {permission.toLowerCase().includes('no ') || permission.toLowerCase().includes('limited') ? (
                                <AlertCircle className="h-3 w-3 text-muted-foreground" />
                              ) : (
                                <CheckCircle className={`h-3 w-3 ${template.badgeColor.replace('bg-', 'text-')}`} />
                              )}
                              <span className={permission.toLowerCase().includes('no ') || permission.toLowerCase().includes('limited') ? 'text-muted-foreground' : ''}>
                                {permission}
                              </span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="team" className="space-y-4 mt-4">
                {brandData.teamMembers.length > 0 ? (
                  <div className="space-y-3">
                    {brandData.teamMembers.map((member) => (
                      <Card key={member.id}>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7cb342] to-[#ff8c42] flex items-center justify-center text-white">
                                {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <p className="text-xs text-muted-foreground">{member.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <Badge className="bg-[#7cb342]">{member.role}</Badge>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {member.permissions?.length || 0} permissions
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0"
                                onClick={() => setEditingMemberPermissions(member)}
                              >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                  <circle cx="8" cy="2" r="1.5" fill="currentColor"/>
                                  <circle cx="8" cy="8" r="1.5" fill="currentColor"/>
                                  <circle cx="8" cy="14" r="1.5" fill="currentColor"/>
                                </svg>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <Users className="h-4 w-4" />
                    <AlertDescription>
                      No team members added yet. Add team members in the previous step to configure their permissions.
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
            </Tabs>
          </div>
        );

      case 5:
        return (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <Globe className="w-12 h-12 text-[#7cb342] mx-auto mb-4" />
              <h2 className="text-2xl">Your Eligible Markets</h2>

            </div>

            <MarketplaceCountryGrid
              marketplacesByCountry={brandData.marketplacesByCountry}
              onUpdate={(updatedMarketplaces) => {
                setBrandData(prev => ({
                  ...prev,
                  marketplacesByCountry: updatedMarketplaces
                }));
              }}
              readOnly={true}
            />
          </div>
        );

      case 6:
        // Mock product data for UI demonstration
        const mockProducts = [
          {
            id: '1',
            name: 'Premium Wireless Headphones',
            sku: 'WH-1000XM4',
            price: 349.99,
            status: 'active' as const,
            imageCount: 7,
            docCount: 3,
            markets: ['Amazon US', 'Amazon UK', 'Walmart'],
            countries: ['United States', 'United Kingdom']
          },
          {
            id: '2',
            name: 'Smart Watch Pro',
            sku: 'SW-PRO-2024',
            price: 299.99,
            status: 'pending' as const,
            imageCount: 5,
            docCount: 2,
            markets: ['Amazon US', 'eBay'],
            countries: ['United States']
          },
          {
            id: '3',
            name: 'Bluetooth Speaker XL',
            sku: 'BS-XL-001',
            price: 199.99,
            status: 'draft' as const,
            imageCount: 4,
            docCount: 1,
            markets: ['Amazon US'],
            countries: ['United States']
          }
        ];

        return (
          <div className="space-y-6">
            {/* Tabs for Manual Entry and CSV Upload */}
            <Tabs value={activeProductTab} onValueChange={(value) => setActiveProductTab(value as 'manual' | 'csv')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">Manual Entry</TabsTrigger>
                <TabsTrigger value="csv">CSV Upload</TabsTrigger>
              </TabsList>

              <TabsContent value="manual" className="space-y-4">
                {/* Action Bar */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button className="bg-[#7cb342] hover:bg-[#7cb342]/90">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Product
                    </Button>
                    <Button variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Bulk Import
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Search products..."
                      className="w-64"
                    />
                  </div>
                </div>

                {/* Product Table */}
                {mockProducts.filter(p => !softDeletedProducts.has(p.id)).length === 0 ? (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center space-y-4">
                        <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                          <Package className="w-8 h-8 text-gray-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1">No Products</h3>
                          <p className="text-sm text-muted-foreground">
                            Add your first product to get started
                          </p>
                        </div>
                        <Button className="bg-[#7cb342] hover:bg-[#7cb342]/90">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Product
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">
                            <Checkbox />
                          </TableHead>
                          <TableHead>Product Name</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-center">Images</TableHead>
                          <TableHead className="text-center">Docs</TableHead>
                          <TableHead>Markets</TableHead>
                          <TableHead>Countries</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockProducts.filter(p => !softDeletedProducts.has(p.id)).map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <Checkbox />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-10 h-10 rounded bg-gray-100 flex items-center justify-center">
                                <Image className="w-5 h-5 text-gray-400" />
                              </div>
                              <span>{product.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                          <TableCell>${product.price.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge 
                              className={
                                product.status === 'active' 
                                  ? 'bg-[#7cb342]' 
                                  : product.status === 'pending'
                                  ? 'bg-[#ff8c42]'
                                  : 'bg-gray-400'
                              }
                            >
                              {product.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Image className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">{product.imageCount}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              <FileText className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm">{product.docCount}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {product.markets.slice(0, 2).map((market, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {market.replace('Amazon ', '').replace('US', '🇺🇸').replace('UK', '🇬🇧')}
                                </Badge>
                              ))}
                              {product.markets.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{product.markets.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {product.countries.slice(0, 1).map((country, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {country === 'United States' ? '🇺🇸 US' : country === 'United Kingdom' ? '🇬🇧 UK' : country}
                                </Badge>
                              ))}
                              {product.countries.length > 1 && (
                                <Badge variant="outline" className="text-xs">
                                  +{product.countries.length - 1}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-8 w-8 p-0"
                                onClick={() => setDeleteConfirmDialog({
                                  open: true,
                                  productId: product.id,
                                  productName: product.name
                                })}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {/* Pagination */}
                {mockProducts.filter(p => !softDeletedProducts.has(p.id)).length > 0 && (
                  <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {mockProducts.filter(p => !softDeletedProducts.has(p.id)).length} of {mockProducts.filter(p => !softDeletedProducts.has(p.id)).length} products
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" disabled>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">1</Button>
                    <Button variant="outline" size="sm" disabled>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="csv" className="space-y-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center space-y-4">
                      <div className="mx-auto w-16 h-16 rounded-full bg-[#7cb342]/10 flex items-center justify-center">
                        <Upload className="w-8 h-8 text-[#7cb342]" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Upload CSV File</h3>
                        <p className="text-sm text-muted-foreground">
                          Drag and drop your CSV file here, or click to browse
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Button className="bg-[#7cb342] hover:bg-[#7cb342]/90">
                          <Upload className="w-4 h-4 mr-2" />
                          Choose File
                        </Button>
                        <div className="text-xs text-muted-foreground">
                          Supported format: .csv (Max 10MB)
                        </div>
                      </div>
                      <Separator />
                      <div className="text-left space-y-2">
                        <p className="text-sm">CSV Template Requirements:</p>
                        <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                          <li>• Required columns: Product Name, SKU, Price</li>
                          <li>• Optional columns: Status, Images, Documents, Markets, Countries</li>
                          <li>• First row must be column headers</li>
                        </ul>
                        <Button variant="link" className="text-[#7cb342] p-0 h-auto">
                          Download CSV Template
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        );

      case 7:
        return (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <Shield className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <h2 className="text-2xl">Brand Registry</h2>
              <p className="text-muted-foreground">Optional but recommended</p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label>Trademark Number</Label>
                  <Input
                    value={brandData.brandRegistry.tmNumber}
                    onChange={(e) => updateBrandData({
                      brandRegistry: { ...brandData.brandRegistry, tmNumber: e.target.value }
                    })}
                    placeholder="TM-123456"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    If you have a registered trademark
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="transparency"
                    checked={brandData.brandRegistry.transparency}
                    onCheckedChange={(checked) => updateBrandData({
                      brandRegistry: { ...brandData.brandRegistry, transparency: !!checked }
                    })}
                  />
                  <label htmlFor="transparency" className="text-sm">
                    I'm enrolled in Transparency Program
                  </label>
                </div>

                <Alert className="border-blue-500/30 bg-blue-500/5">
                  <AlertCircle className="w-4 h-4 text-blue-500" />
                  <AlertDescription className="text-sm">
                    Brand Registry helps protect your brand and unlock enhanced marketing features on Amazon
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        );

      case 8:
        const getBrandStatusBadge = () => {
          // This would come from brandData.status in a real implementation
          const status = brandData.status || 'draft';
          
          switch (status) {
            case 'draft':
              return <Badge variant="secondary" className="text-base px-4 py-2"><Edit className="w-4 h-4 mr-2" />Draft</Badge>;
            case 'in_review':
            case 'pending':
              return <Badge className="text-base px-4 py-2 bg-blue-500"><Clock className="w-4 h-4 mr-2" />In Review</Badge>;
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
                <Rocket className="w-12 h-12 text-white" />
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
                    <p className="font-semibold">{brandData.companyName}</p>
                  </div>
                  {getBrandStatusBadge()}
                </div>

                <Separator />

                {/* Progress Overview */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Onboarding Progress</span>
                    <span className="text-sm text-muted-foreground">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                {/* Submit Button Section */}
                {progress >= 80 && (
                  <>
                    <Alert className="border-[#7cb342]/30 bg-[#7cb342]/5">
                      <CheckCircle className="w-4 h-4 text-[#7cb342]" />
                      <AlertDescription>
                        Your brand is ready for review! Click submit below to send your application.
                      </AlertDescription>
                    </Alert>

                    <Button 
                      className="w-full bg-gradient-to-r from-[#7cb342] to-[#ff8c42] hover:opacity-90 text-lg py-6"
                      onClick={() => {
                        toast.success("Brand submitted for review!");
                        // In real implementation: update status to 'in_review' and submit to backend
                      }}
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Submit Brand for Review
                    </Button>

                    <p className="text-xs text-center text-muted-foreground">
                      Your brand will be reviewed within 1-2 business days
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7cb342] mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const getStepStatus = (stepId: number) => {
    if (stepId < currentStep) return "completed";
    if (stepId === currentStep) return "current";
    return "pending";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Full-Width Animated Progress Bar */}
      <div className="sticky top-0 z-20 bg-background">
        {/* Progress Bar */}
        <div className="relative h-2 bg-muted overflow-hidden">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#7cb342] via-[#ff8c42] to-blue-500 transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          >
            {/* Animated shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" 
                 style={{ 
                   backgroundSize: '200% 100%',
                   animation: 'shimmer 2s infinite'
                 }} 
            />
          </div>
          {/* Glow effect */}
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#7cb342]/50 via-[#ff8c42]/50 to-blue-500/50 blur-sm transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Header */}
        <div className="border-b bg-background">
          <div className="flex items-center justify-between p-4">
            <Button variant="ghost" onClick={() => onBack(brandId)} size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Progress</p>
                <p className="font-semibold bg-gradient-to-r from-[#7cb342] to-[#ff8c42] bg-clip-text text-transparent">
                  {progress}%
                </p>
              </div>
              <div className="flex items-center gap-1">
                {ONBOARDING_STEPS.map((step, index) => (
                  <div
                    key={step.id}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index < currentStep - 1
                        ? 'w-3 bg-[#7cb342]'
                        : index === currentStep - 1
                        ? 'w-4 bg-gradient-to-r from-[#7cb342] to-[#ff8c42]'
                        : 'w-2 bg-muted'
                    }`}
                    title={step.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>

      {/* Main Content */}
      <div className="p-6">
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
          <div className="col-span-9 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>
                      Step {currentStep}: {ONBOARDING_STEPS.find(s => s.id === currentStep)?.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Complete this step to continue the onboarding process
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto max-h-[calc(100vh-380px)]">
                {renderStepContent()}
              </CardContent>
            </Card>

            {/* Navigation Buttons - Fixed at bottom */}
            <div className="flex justify-between mt-8 pt-6 pb-2 border-t bg-background sticky bottom-0 z-10">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
              >
                Previous Step
              </Button>
              
              {currentStep === 8 ? (
                <Button
                  onClick={handleSubmit}
                  disabled={progress < 80 || loading}
                  className="bg-gradient-to-r from-[#7cb342] to-[#ff8c42] text-white"
                >
                  {loading ? 'Submitting...' : 'Submit for Review'}
                  <CheckCircle className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    saveBrandData();
                    if (currentStep < ONBOARDING_STEPS.length) {
                      setCurrentStep(currentStep + 1);
                      toast.success("Progress saved");
                    }
                  }}
                  disabled={currentStep === ONBOARDING_STEPS.length}
                >
                  Save & Continue
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Role Template Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Edit Role Template' : 'Create Custom Role Template'}
            </DialogTitle>
            <DialogDescription>
              {editingTemplate 
                ? 'Modify the role template details and permissions below.'
                : 'Create a new custom role template for your team members.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Role Name *</Label>
                <Input
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Product Manager"
                />
              </div>
              <div>
                <Label>Badge Text *</Label>
                <Input
                  value={editForm.badgeText}
                  onChange={(e) => setEditForm(prev => ({ ...prev, badgeText: e.target.value }))}
                  placeholder="e.g., Products"
                />
              </div>
            </div>

            <div>
              <Label>Description *</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe this role's responsibilities..."
                rows={2}
              />
            </div>

            <div>
              <Label>Badge Color</Label>
              <Select
                value={editForm.badgeColor}
                onValueChange={(value) => setEditForm(prev => ({ ...prev, badgeColor: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="bg-[#7cb342]">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-[#7cb342]"></div>
                      Epic Green (Admin)
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-[#ff8c42]">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-[#ff8c42]"></div>
                      Epic Orange (Marketing)
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-blue-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-blue-500"></div>
                      Blue (Operations)
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-emerald-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-emerald-500"></div>
                      Emerald
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-teal-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-teal-500"></div>
                      Teal
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-cyan-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-cyan-500"></div>
                      Cyan
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-sky-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-sky-500"></div>
                      Sky
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-indigo-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-indigo-500"></div>
                      Indigo
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-violet-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-violet-500"></div>
                      Violet
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-purple-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-purple-500"></div>
                      Purple
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-fuchsia-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-fuchsia-500"></div>
                      Fuchsia
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-pink-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-pink-500"></div>
                      Pink
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-rose-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-rose-500"></div>
                      Rose
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-red-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-red-500"></div>
                      Red
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-orange-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-orange-500"></div>
                      Orange
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-amber-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-amber-500"></div>
                      Amber
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-yellow-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-yellow-500"></div>
                      Yellow
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-lime-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-lime-500"></div>
                      Lime
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-green-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-green-500"></div>
                      Green
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-slate-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-slate-500"></div>
                      Slate
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-gray-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-gray-500"></div>
                      Gray (Viewer)
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-zinc-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-zinc-500"></div>
                      Zinc
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-stone-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-stone-500"></div>
                      Stone
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-neutral-500">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-neutral-500"></div>
                      Neutral
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div>
              <Label>Permissions</Label>
              <p className="text-xs text-muted-foreground mb-3">
                Select the permissions that this role will have access to
              </p>

              {(() => {
                const AVAILABLE_PERMISSIONS = [
                  { category: 'Product Management', permissions: [
                    'Product Management',
                    'Product Creation',
                    'Product Editing',
                    'Product Deletion',
                    'Listing Management',
                    'A+ Content Management',
                    'Product Translation',
                  ]},
                  { category: 'Inventory & Operations', permissions: [
                    'Inventory Management',
                    'Warehouse Operations',
                    'Stock Transfers',
                    'Virtual Inventory',
                    'Inventory Allocation',
                  ]},
                  { category: 'Financial & Purchasing', permissions: [
                    'Financial Data Access',
                    'Full Financial Access',
                    'Limited Financial Access',
                    'Purchase Orders',
                    'PO Creation',
                    'PO Approval',
                    'Cost Management',
                  ]},
                  { category: 'Marketing & Advertising', permissions: [
                    'Advertising Campaigns',
                    'Advertising Management',
                    'Marketplace Performance',
                    'Analytics Access',
                    'Reporting Access',
                  ]},
                  { category: 'Team & Administration', permissions: [
                    'Team Management',
                    'User Management',
                    'Brand Settings',
                    'Marketplace Connections',
                    'API Key Management',
                  ]},
                  { category: 'Limited Access', permissions: [
                    'View Products',
                    'View Analytics',
                    'View Inventory',
                    'No Editing Access',
                    'No Financial Data',
                    'No Inventory Access',
                    'Read-Only Access',
                  ]},
                ];

                return (
                  <ScrollArea className="h-[300px] border rounded-lg p-4">
                    <div className="space-y-4">
                      {AVAILABLE_PERMISSIONS.map((category) => (
                        <div key={category.category}>
                          <h4 className="font-medium text-sm mb-2 text-[#7cb342]">
                            {category.category}
                          </h4>
                          <div className="space-y-2 ml-2">
                            {category.permissions.map((permission) => (
                              <div key={permission} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`permission-${permission}`}
                                  checked={editForm.permissions.includes(permission)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      handleAddPermission(permission);
                                    } else {
                                      handleRemovePermission(permission);
                                    }
                                  }}
                                />
                                <Label
                                  htmlFor={`permission-${permission}`}
                                  className="text-sm cursor-pointer"
                                >
                                  {permission}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                );
              })()}

              {editForm.permissions.length > 0 && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs font-medium mb-2">Selected Permissions ({editForm.permissions.length}):</p>
                  <div className="flex flex-wrap gap-2">
                    {editForm.permissions.map((permission, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {permission}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {editForm.permissions.length === 0 && (
                <Alert className="mt-3">
                  <AlertDescription className="text-xs">
                    No permissions selected yet. Check the boxes above to add permissions.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-900">
                <strong>Quick Suggestions:</strong> Product Management, Inventory Access, Financial Reports, 
                Team Management, Advertising Campaigns, Listing Management, Analytics Access, Limited Access
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveTemplate}
              className="bg-gradient-to-r from-[#7cb342] to-[#ff8c42]"
            >
              {editingTemplate ? 'Update Template' : 'Create Template'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Member Permissions Editor Dialog */}
      <Dialog 
        open={editingMemberPermissions !== null} 
        onOpenChange={(open) => {
          if (!open) {
            setEditingMemberPermissions(null);
            setMemberPermissionsForm([]);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7cb342] to-[#ff8c42] flex items-center justify-center text-white">
                {editingMemberPermissions?.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <div>Edit Permissions: {editingMemberPermissions?.name}</div>
                <div className="text-sm text-muted-foreground font-normal">{editingMemberPermissions?.email}</div>
              </div>
            </DialogTitle>
            <DialogDescription>
              Customize the specific permissions for this team member. These permissions will override their role's default permissions.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Current Role Information */}
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium mb-1">Current Role</p>
                  <Badge className="bg-[#7cb342]">{editingMemberPermissions?.role}</Badge>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium mb-1">Assigned Permissions</p>
                  <p className="text-2xl font-bold text-[#7cb342]">
                    {editingMemberPermissions?.permissions?.length || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Permissions Selection */}
            <div>
              <Label className="text-base">Custom Permissions</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Select individual permissions for this team member. You can grant additional access beyond their role or restrict specific permissions.
              </p>

              {(() => {
                const AVAILABLE_PERMISSIONS = [
                  { category: 'Product Management', permissions: [
                    'Product Management',
                    'Product Creation',
                    'Product Editing',
                    'Product Deletion',
                    'Listing Management',
                    'A+ Content Management',
                    'Product Translation',
                  ]},
                  { category: 'Inventory & Operations', permissions: [
                    'Inventory Management',
                    'Warehouse Operations',
                    'Stock Transfers',
                    'Virtual Inventory',
                    'Inventory Allocation',
                  ]},
                  { category: 'Financial & Purchasing', permissions: [
                    'Financial Data Access',
                    'Full Financial Access',
                    'Limited Financial Access',
                    'Purchase Orders',
                    'PO Creation',
                    'PO Approval',
                    'Cost Management',
                  ]},
                  { category: 'Marketing & Advertising', permissions: [
                    'Advertising Campaigns',
                    'Advertising Management',
                    'Marketplace Performance',
                    'Analytics Access',
                    'Reporting Access',
                  ]},
                  { category: 'Team & Administration', permissions: [
                    'Team Management',
                    'User Management',
                    'Brand Settings',
                    'Marketplace Connections',
                    'API Key Management',
                  ]},
                  { category: 'Limited Access', permissions: [
                    'View Products',
                    'View Analytics',
                    'View Inventory',
                    'No Editing Access',
                    'No Financial Data',
                    'No Inventory Access',
                    'Read-Only Access',
                  ]},
                ];

                const currentPermissions = memberPermissionsForm.length > 0 
                  ? memberPermissionsForm 
                  : editingMemberPermissions?.permissions || [];

                return (
                  <div className="grid grid-cols-2 gap-6">
                    {AVAILABLE_PERMISSIONS.map((category) => (
                      <div key={category.category} className="border rounded-lg p-4">
                        <h4 className="font-medium text-sm mb-3 text-[#7cb342] flex items-center gap-2">
                          <Shield className="w-4 h-4" />
                          {category.category}
                        </h4>
                        <div className="space-y-2">
                          {category.permissions.map((permission) => {
                            const isChecked = currentPermissions.includes(permission);
                            return (
                              <div key={permission} className="flex items-center space-x-2">
                                <Checkbox
                                  id={`member-permission-${permission}`}
                                  checked={isChecked}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setMemberPermissionsForm(prev => {
                                        const base = prev.length > 0 ? prev : editingMemberPermissions?.permissions || [];
                                        return [...base, permission];
                                      });
                                    } else {
                                      setMemberPermissionsForm(prev => {
                                        const base = prev.length > 0 ? prev : editingMemberPermissions?.permissions || [];
                                        return base.filter(p => p !== permission);
                                      });
                                    }
                                  }}
                                />
                                <Label
                                  htmlFor={`member-permission-${permission}`}
                                  className="text-sm cursor-pointer flex-1"
                                >
                                  {permission}
                                </Label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900 mb-1">Permission Summary</p>
                  <p className="text-xs text-blue-800">
                    {(() => {
                      const currentPermissions = memberPermissionsForm.length > 0 
                        ? memberPermissionsForm 
                        : editingMemberPermissions?.permissions || [];
                      return currentPermissions.length === 0
                        ? 'No permissions selected. This user will have no access to any features.'
                        : `Selected ${currentPermissions.length} permission${currentPermissions.length !== 1 ? 's' : ''}. This user will have access to the features associated with these permissions.`;
                    })()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setEditingMemberPermissions(null);
                setMemberPermissionsForm([]);
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (editingMemberPermissions) {
                  const updatedPermissions = memberPermissionsForm.length > 0 
                    ? memberPermissionsForm 
                    : editingMemberPermissions.permissions;
                  
                  updateTeamMember(editingMemberPermissions.id, { 
                    permissions: updatedPermissions 
                  });
                  
                  toast.success(`Permissions updated for ${editingMemberPermissions.name}`);
                  setEditingMemberPermissions(null);
                  setMemberPermissionsForm([]);
                }
              }}
              className="bg-gradient-to-r from-[#7cb342] to-[#ff8c42]"
            >
              <Check className="w-4 h-4 mr-2" />
              Save Permissions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Product Deletion Confirmation Dialog */}
      <Dialog open={deleteConfirmDialog.open} onOpenChange={(open) => setDeleteConfirmDialog({ open, productId: '', productName: '' })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Product Deletion</DialogTitle>
            <DialogDescription>
              This will remove "{deleteConfirmDialog.productName}" from your view and send a deletion request to Epic Global for review.
            </DialogDescription>
          </DialogHeader>
          
          <Alert className="border-orange-500/30 bg-orange-500/5">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <AlertDescription>
              <p className="mb-2">
                The product will be hidden from your catalog but will remain visible to Epic Global (highlighted in red) until they approve the deletion.
              </p>
              <p>
                Epic Global can reinstate the product if this was requested by mistake.
              </p>
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmDialog({ open: false, productId: '', productName: '' })}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                // Add product to soft-deleted set
                setSoftDeletedProducts(prev => new Set([...prev, deleteConfirmDialog.productId]));
                
                toast.success(
                  `Deletion request sent for "${deleteConfirmDialog.productName}". Epic Global will review your request.`,
                  { duration: 5000 }
                );
                
                setDeleteConfirmDialog({ open: false, productId: '', productName: '' });
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Request Deletion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
