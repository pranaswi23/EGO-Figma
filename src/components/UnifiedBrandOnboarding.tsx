import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import { toast } from 'sonner@2.0.3';
import {
  ArrowLeft,
  Building,
  Users,
  Globe,
  Package,
  Shield,
  Target,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Clock,
  Edit,
  Upload,
  Trash2,
  Plus,
  Check,
  Save,
  Eye,
  Link as LinkIcon,
  TrendingUp
} from 'lucide-react';
import { OnboardingBrandFull } from '../utils/productDataTypes';
import ProductStagingArea from './ProductStagingArea';
import BrandProductDialog from './BrandProductDialog';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ImageWithFallback } from './figma/ImageWithFallback';
import MarketplaceCountryGrid from './MarketplaceCountryGrid';

interface UnifiedBrandOnboardingProps {
  brandId?: string;
  onBack: () => void;
  userRole: 'admin' | 'brand'; // Admin can review/approve, Brand can edit
  userEmail: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
}

export default function UnifiedBrandOnboarding({ 
  brandId, 
  onBack, 
  userRole,
  userEmail 
}: UnifiedBrandOnboardingProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [brand, setBrand] = useState<OnboardingBrandFull | null>(null);
  
  // Editable fields
  const [companyName, setCompanyName] = useState('');
  const [ein, setEin] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  
  // Team members
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('staff');
  
  // Marketplaces & Countries
  const [marketplacesByCountry, setMarketplacesByCountry] = useState<Record<string, string[]>>({});
  
  // Products
  const [products, setProducts] = useState<any[]>([]);
  const [showProductDialog, setShowProductDialog] = useState(false);
  
  // Brand Registry
  const [tmNumber, setTmNumber] = useState('');
  const [brandRegistryStatus, setBrandRegistryStatus] = useState('not_started');
  const [transparencyEnabled, setTransparencyEnabled] = useState(false);
  
  // Goals
  const [salesTarget, setSalesTarget] = useState('');
  const [expansionMarkets, setExpansionMarkets] = useState<string[]>([]);
  const [timeline, setTimeline] = useState('');
  
  // Admin review
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | 'request_changes'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [activeTab, setActiveTab] = useState('company');
  const [currentBrandId, setCurrentBrandId] = useState(brandId || '');
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    initializeBrand();
    
    // Auto-refresh every 10 seconds to sync changes between Epic and Brand views
    const refreshInterval = setInterval(() => {
      if (currentBrandId || brandId) {
        loadBrandData(currentBrandId || brandId || '');
      }
    }, 10000);
    
    return () => clearInterval(refreshInterval);
  }, [brandId, currentBrandId]);
  
  const initializeBrand = async () => {
    if (brandId) {
      await loadBrandData(brandId);
    } else {
      // Create new brand for brand user
      await createNewBrand();
    }
  };
  
  const loadBrandData = async (brandIdToLoad: string) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brandIdToLoad}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const loadedBrand = data.brand;
        setBrand(loadedBrand);
        
        // Populate all fields
        setCompanyName(loadedBrand.companyName || '');
        setEin(loadedBrand.ein || '');
        setBusinessType(loadedBrand.businessType || '');
        setContactEmail(loadedBrand.contactEmail || '');
        setContactPhone(loadedBrand.contactPhone || '');
        setAddress(loadedBrand.address || '');
        setWebsite(loadedBrand.website || '');
        setDescription(loadedBrand.description || '');
        setLogoPreview(loadedBrand.logo || '');
        setTeamMembers(loadedBrand.teamMembers || []);
        setMarketplacesByCountry(loadedBrand.marketplacesByCountry || {});
        setTmNumber(loadedBrand.tmNumber || '');
        setBrandRegistryStatus(loadedBrand.brandRegistryStatus || 'not_started');
        setTransparencyEnabled(loadedBrand.transparencyEnabled || false);
        setSalesTarget(loadedBrand.salesTarget || '');
        setExpansionMarkets(loadedBrand.expansionMarkets || []);
        setTimeline(loadedBrand.timeline || '');
        setProducts(loadedBrand.products || []);
        
        console.log('✅ Loaded brand data:', loadedBrand.companyName);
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
  
  const createNewBrand = async () => {
    console.log('🆕 [CREATE BRAND] Starting brand creation for:', userEmail);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/create`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userEmail })
        }
      );
      
      console.log('🆕 [CREATE BRAND] Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ [CREATE BRAND] Response data:', data);
        console.log('✅ [CREATE BRAND] Brand ID:', data.brand.id);
        setCurrentBrandId(data.brand.id);
        setBrand(data.brand);
        toast.success('Brand created successfully');
      } else {
        const errorText = await response.text();
        console.error('❌ [CREATE BRAND] HTTP Error:', response.status, errorText);
        toast.error(`Failed to create brand: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ [CREATE BRAND] Network Error:', error);
      toast.error('Network error creating brand');
    } finally {
      setLoading(false);
    }
  };
  
  const saveBrandData = async () => {
    if (!currentBrandId && !brandId) {
      toast.error('No brand ID available');
      return;
    }
    
    const targetBrandId = currentBrandId || brandId;
    setSaving(true);
    
    const brandData = {
      companyName,
      ein,
      businessType,
      contactEmail,
      contactPhone,
      address,
      website,
      description,
      logo: logoPreview,
      teamMembers,
      marketplacesByCountry,
      productIds: products.map(p => p.id),
      productCount: products.length,
      tmNumber,
      brandRegistryStatus,
      transparencyEnabled,
      salesTarget,
      timeline,
      expansionMarkets,
      progress: calculateProgress()
    };
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${targetBrandId}/update`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(brandData)
        }
      );
      
      if (response.ok) {
        toast.success('Brand data saved successfully');
        console.log('✅ Saved brand data');
        
        // Reload to get latest
        if (targetBrandId) {
          await loadBrandData(targetBrandId);
        }
      } else {
        const error = await response.text();
        toast.error(`Failed to save: ${error}`);
      }
    } catch (error) {
      console.error('Error saving brand:', error);
      toast.error('Failed to save brand data');
    } finally {
      setSaving(false);
    }
  };
  
  const handleSubmitForReview = async () => {
    if (!currentBrandId && !brandId) {
      toast.error('No brand ID available');
      return;
    }
    
    const targetBrandId = currentBrandId || brandId;
    setIsSubmitting(true);
    
    try {
      // Save first
      await saveBrandData();
      
      // Then submit
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${targetBrandId}/submit`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        toast.success('Brand onboarding submitted for review!');
        setTimeout(() => onBack(), 1500);
      } else {
        const error = await response.text();
        toast.error(`Failed to submit: ${error}`);
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit brand onboarding');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleReview = async () => {
    if (!reviewNotes && reviewAction !== 'approve') {
      toast.error('Please provide review notes');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brand?.id}/review`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: reviewAction,
            notes: reviewNotes,
            reviewedBy: userEmail
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        toast.success(`Brand ${reviewAction}ed successfully`);
        setReviewDialogOpen(false);
        
        // Reload brand data
        if (brand?.id) {
          await loadBrandData(brand.id);
        }
      } else {
        const error = await response.text();
        toast.error(`Review failed: ${error}`);
      }
    } catch (error) {
      console.error('Review error:', error);
      toast.error('Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const calculateProgress = () => {
    let completed = 0;
    let total = 6;
    
    if (companyName && ein && contactEmail) completed++;
    if (teamMembers.length > 0) completed++;
    if (selectedMarketplaces.length > 0) completed++;
    if (products.length > 0) completed++;
    if (tmNumber) completed++;
    if (salesTarget) completed++;
    
    return Math.round((completed / total) * 100);
  };
  
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleAddTeamMember = () => {
    if (!newMemberName || !newMemberEmail) {
      toast.error('Please fill out all fields');
      return;
    }
    
    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      name: newMemberName,
      email: newMemberEmail,
      role: newMemberRole,
      permissions: []
    };
    
    setTeamMembers([...teamMembers, newMember]);
    setNewMemberName('');
    setNewMemberEmail('');
    setNewMemberRole('staff');
    
    toast.success(`Invited ${newMemberName}`);
  };
  
  const handleRemoveTeamMember = (id: string) => {
    setTeamMembers(teamMembers.filter(m => m.id !== id));
    toast.success('Team member removed');
  };
  
  const handleProductCreated = (product: any) => {
    setProducts([...products, product]);
    toast.success('Product added successfully');
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': 
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'submitted':
      case 'under_review': 
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'rejected': 
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'changes_requested':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'draft': 
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
      default: 
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'under_review': return 'Under Review';
      case 'changes_requested': return 'Changes Requested';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Clock className="h-12 w-12 animate-spin mx-auto mb-4 text-[#7cb342]" />
          <p className="text-muted-foreground">Loading brand data...</p>
        </div>
      </div>
    );
  }
  
  const progress = calculateProgress();
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-semibold">{companyName || 'Brand Onboarding'}</h1>
                <p className="text-sm text-muted-foreground">
                  {userRole === 'admin' ? 'Review and manage brand' : 'Complete your brand profile'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {brand?.status && (
                <Badge className={getStatusColor(brand.status)}>
                  {getStatusLabel(brand.status)}
                </Badge>
              )}
              
              <div className="flex items-center gap-2">
                <Progress value={progress} className="w-32 h-2" />
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              
              <Button
                onClick={saveBrandData}
                disabled={saving}
                variant="outline"
                size="sm"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save'}
              </Button>
              
              {userRole === 'brand' && (
                <Button
                  onClick={handleSubmitForReview}
                  disabled={isSubmitting || progress < 80}
                  className="bg-[#7cb342] hover:bg-[#6a9c38]"
                  size="sm"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                </Button>
              )}
              
              {userRole === 'admin' && brand?.status === 'submitted' && (
                <Button
                  onClick={() => setReviewDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                  size="sm"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Review Brand
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="company">
              <Building className="h-4 w-4 mr-2" />
              Company
            </TabsTrigger>
            <TabsTrigger value="team">
              <Users className="h-4 w-4 mr-2" />
              Team ({teamMembers.length})
            </TabsTrigger>
            <TabsTrigger value="marketplaces">
              <Globe className="h-4 w-4 mr-2" />
              Markets
            </TabsTrigger>
            <TabsTrigger value="products">
              <Package className="h-4 w-4 mr-2" />
              Products ({products.length})
            </TabsTrigger>
            <TabsTrigger value="registry">
              <Shield className="h-4 w-4 mr-2" />
              Registry
            </TabsTrigger>
            <TabsTrigger value="goals">
              <Target className="h-4 w-4 mr-2" />
              Goals
            </TabsTrigger>
          </TabsList>

          {/* Company Tab */}
          <TabsContent value="company" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>Tell us about your business</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Logo Upload */}
                <div>
                  <Label>Company Logo</Label>
                  <div className="mt-2 flex items-center gap-4">
                    <div className="w-24 h-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center overflow-hidden bg-muted/10">
                      {logoPreview ? (
                        <ImageWithFallback 
                          src={logoPreview} 
                          alt="Logo" 
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Building className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => logoInputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4 mr-2" />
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
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your Company Inc."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ein">EIN / Tax ID *</Label>
                    <Input
                      id="ein"
                      value={ein}
                      onChange={(e) => setEin(e.target.value)}
                      placeholder="12-3456789"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="businessType">Business Type</Label>
                    <Select value={businessType} onValueChange={setBusinessType}>
                      <SelectTrigger id="businessType">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="llc">LLC</SelectItem>
                        <SelectItem value="corporation">Corporation</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                        <SelectItem value="sole_proprietorship">Sole Proprietorship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="contact@company.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcompany.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Main St, Suite 100, City, State, ZIP"
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Company Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell us about your company, products, and what makes you unique..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Invite your team to collaborate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberName">Full Name</Label>
                    <Input
                      id="memberName"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="John Smith"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="memberEmail">Email</Label>
                    <Input
                      id="memberEmail"
                      type="email"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="john@company.com"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="memberRole">Role</Label>
                    <Select value={newMemberRole} onValueChange={setNewMemberRole}>
                      <SelectTrigger id="memberRole">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button
                  onClick={handleAddTeamMember}
                  className="bg-[#7cb342] hover:bg-[#6a9c38]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team Member
                </Button>

                <Separator />

                {teamMembers.length > 0 ? (
                  <div className="space-y-3">
                    {teamMembers.map((member) => (
                      <Card key={member.id}>
                        <CardContent className="flex items-center justify-between py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-[#7cb342]/10 flex items-center justify-center">
                              <Users className="w-5 h-5 text-[#7cb342]" />
                            </div>
                            <div>
                              <p className="font-medium">{member.name}</p>
                              <p className="text-sm text-muted-foreground">{member.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{member.role}</Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveTeamMember(member.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      No team members added yet. Add your first team member above.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marketplaces Tab */}
          <TabsContent value="marketplaces" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Marketplace & Country Configuration</CardTitle>
                <CardDescription>Configure which marketplaces are available in each country</CardDescription>
              </CardHeader>
              <CardContent>
                <MarketplaceCountryGrid
                  marketplacesByCountry={marketplacesByCountry}
                  onUpdate={setMarketplacesByCountry}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Product Catalog</CardTitle>
                    <CardDescription>Upload and manage your products</CardDescription>
                  </div>
                  <Button
                    onClick={() => setShowProductDialog(true)}
                    className="bg-[#7cb342] hover:bg-[#6a9c38]"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ProductStagingArea 
                  brandId={currentBrandId || brandId}
                  userRole={userRole}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Brand Registry Tab */}
          <TabsContent value="registry" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Brand Registry & Protection</CardTitle>
                <CardDescription>Protect your brand on marketplaces</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="tmNumber">Trademark Number</Label>
                  <Input
                    id="tmNumber"
                    value={tmNumber}
                    onChange={(e) => setTmNumber(e.target.value)}
                    placeholder="USPTO Registration Number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registryStatus">Registry Status</Label>
                  <Select value={brandRegistryStatus} onValueChange={setBrandRegistryStatus}>
                    <SelectTrigger id="registryStatus">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not_started">Not Started</SelectItem>
                      <SelectItem value="pending">Pending Approval</SelectItem>
                      <SelectItem value="registered">Registered</SelectItem>
                      <SelectItem value="denied">Denied</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="transparency"
                    checked={transparencyEnabled}
                    onChange={(e) => setTransparencyEnabled(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <Label htmlFor="transparency" className="cursor-pointer">
                    Enable Transparency (Product Serialization)
                  </Label>
                </div>

                {transparencyEnabled && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Transparency provides unique codes on each unit to prevent counterfeiting. Additional fees may apply.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Business Goals & Timeline</CardTitle>
                <CardDescription>Set your targets and expectations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="salesTarget">Annual Sales Target ($)</Label>
                  <Input
                    id="salesTarget"
                    type="number"
                    value={salesTarget}
                    onChange={(e) => setSalesTarget(e.target.value)}
                    placeholder="1000000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeline">Launch Timeline</Label>
                  <Select value={timeline} onValueChange={setTimeline}>
                    <SelectTrigger id="timeline">
                      <SelectValue placeholder="Select timeline" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate (1-2 weeks)</SelectItem>
                      <SelectItem value="1_month">1 Month</SelectItem>
                      <SelectItem value="3_months">3 Months</SelectItem>
                      <SelectItem value="6_months">6 Months</SelectItem>
                      <SelectItem value="1_year">1 Year+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Expansion Markets (Future)</Label>
                  <div className="grid md:grid-cols-3 gap-2">
                    {COUNTRIES.map((country) => {
                      const isSelected = expansionMarkets.includes(country);
                      return (
                        <Button
                          key={country}
                          variant={isSelected ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => {
                            if (isSelected) {
                              setExpansionMarkets(expansionMarkets.filter(m => m !== country));
                            } else {
                              setExpansionMarkets([...expansionMarkets, country]);
                            }
                          }}
                          className={isSelected ? 'bg-[#ff8c42] hover:bg-[#e67a32]' : ''}
                        >
                          {country}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Product Dialog */}
      <BrandProductDialog
        open={showProductDialog}
        onOpenChange={setShowProductDialog}
        onProductCreated={handleProductCreated}
        brandName={companyName}
        brandId={currentBrandId || brandId}
        allowDirectCreate={userRole === 'admin'}
      />

      {/* Admin Review Dialog */}
      {userRole === 'admin' && (
        <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Review Brand Onboarding</DialogTitle>
              <DialogDescription>
                Approve, reject, or request changes to {brand?.companyName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reviewAction">Action</Label>
                <Select value={reviewAction} onValueChange={(v: any) => setReviewAction(v)}>
                  <SelectTrigger id="reviewAction">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approve">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Approve Brand
                      </div>
                    </SelectItem>
                    <SelectItem value="request_changes">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                        Request Changes
                      </div>
                    </SelectItem>
                    <SelectItem value="reject">
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        Reject Brand
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reviewNotes">Notes {reviewAction !== 'approve' && '*'}</Label>
                <Textarea
                  id="reviewNotes"
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={
                    reviewAction === 'approve'
                      ? 'Optional: Add any notes for internal records...'
                      : 'Required: Explain what needs to be changed or why you\'re rejecting...'
                  }
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleReview}
                disabled={isSubmitting || (!reviewNotes && reviewAction !== 'approve')}
                className={
                  reviewAction === 'approve'
                    ? 'bg-green-600 hover:bg-green-700'
                    : reviewAction === 'request_changes'
                    ? 'bg-orange-600 hover:bg-orange-700'
                    : 'bg-red-600 hover:bg-red-700'
                }
              >
                {isSubmitting ? 'Processing...' : `Confirm ${reviewAction === 'request_changes' ? 'Request' : reviewAction.charAt(0).toUpperCase() + reviewAction.slice(1)}`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
