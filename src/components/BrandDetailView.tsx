import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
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
  Edit
} from 'lucide-react';
import { OnboardingBrandFull } from '../utils/productDataTypes';
import ProductStagingArea from './ProductStagingArea';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BrandDetailViewProps {
  brand: OnboardingBrandFull;
  onBack: () => void;
  onBrandUpdated: (updatedBrand: OnboardingBrandFull) => void;
  userEmail: string;
}

export default function BrandDetailView({ 
  brand, 
  onBack, 
  onBrandUpdated,
  userEmail
}: BrandDetailViewProps) {
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject' | 'request_changes'>('approve');
  const [reviewNotes, setReviewNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleReview = async () => {
    if (!reviewNotes && reviewAction !== 'approve') {
      toast.error('Please provide review notes');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brand.id}/review`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: reviewAction,
            notes: reviewNotes
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        toast.success(`Brand ${reviewAction === 'approve' ? 'approved' : reviewAction === 'reject' ? 'rejected' : 'sent back for changes'}`);
        onBrandUpdated(data.brand);
        setReviewDialogOpen(false);
        setReviewNotes('');
      } else {
        const error = await response.text();
        toast.error(`Failed to review brand: ${error}`);
      }
    } catch (error) {
      console.error('Review error:', error);
      toast.error('Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to List
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-2xl font-semibold flex items-center gap-3">
              {brand.companyName || 'Unnamed Brand'}
              <Badge className={getStatusColor(brand.status)}>
                {getStatusLabel(brand.status)}
              </Badge>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Last updated: {new Date(brand.updatedAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          {(brand.status === 'submitted' || brand.status === 'under_review') && (
            <>
              <Button
                onClick={() => {
                  setReviewAction('approve');
                  setReviewDialogOpen(true);
                }}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve
              </Button>
              <Button
                onClick={() => {
                  setReviewAction('request_changes');
                  setReviewDialogOpen(true);
                }}
                variant="outline"
              >
                <Edit className="mr-2 h-4 w-4" />
                Request Changes
              </Button>
              <Button
                onClick={() => {
                  setReviewAction('reject');
                  setReviewDialogOpen(true);
                }}
                variant="destructive"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Reject
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Review Notes Alert */}
      {brand.reviewNotes && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Review Notes:</strong> {brand.reviewNotes}
            {brand.reviewedAt && (
              <span className="text-xs text-muted-foreground ml-2">
                — {new Date(brand.reviewedAt).toLocaleString()}
              </span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs defaultValue="company" className="space-y-4">
        <TabsList>
          <TabsTrigger value="company">
            <Building className="h-4 w-4 mr-2" />
            Company Profile
          </TabsTrigger>
          <TabsTrigger value="team">
            <Users className="h-4 w-4 mr-2" />
            Team ({brand.teamMembers?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="marketplaces">
            <Globe className="h-4 w-4 mr-2" />
            Marketplaces
          </TabsTrigger>
          <TabsTrigger value="products">
            <Package className="h-4 w-4 mr-2" />
            Products ({brand.productCount || 0})
          </TabsTrigger>
          <TabsTrigger value="registry">
            <Shield className="h-4 w-4 mr-2" />
            Brand Registry
          </TabsTrigger>
          <TabsTrigger value="goals">
            <Target className="h-4 w-4 mr-2" />
            Business Goals
          </TabsTrigger>
        </TabsList>

        {/* Company Profile Tab */}
        <TabsContent value="company" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>Business details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo */}
              {brand.logo && (
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                    {brand.logo.startsWith('http') || brand.logo.startsWith('data:') ? (
                      <img src={brand.logo} alt="Company Logo" className="w-full h-full object-contain" />
                    ) : (
                      <Building className="h-12 w-12 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">Company Logo</p>
                    <p className="text-sm text-muted-foreground">Brand identity</p>
                  </div>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Company Name</label>
                  <p className="text-base">{brand.companyName || '—'}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">EIN / Tax ID</label>
                  <p className="text-base font-mono">{brand.ein || '—'}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Business Type</label>
                  <p className="text-base">{brand.businessType || '—'}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Contact Email</label>
                  <p className="text-base flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    {brand.contactEmail || '—'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Contact Phone</label>
                  <p className="text-base flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    {brand.contactPhone || '—'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Website</label>
                  {brand.website ? (
                    <a 
                      href={brand.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-base text-blue-600 hover:underline flex items-center gap-2"
                    >
                      {brand.website}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <p className="text-base">—</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Business Address</label>
                <p className="text-base flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  {brand.address || '—'}
                </p>
              </div>

              {brand.description && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Company Description</label>
                  <p className="text-base text-muted-foreground">{brand.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Members Tab */}
        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>
                {brand.teamMembers?.length || 0} team member(s) invited
              </CardDescription>
            </CardHeader>
            <CardContent>
              {brand.teamMembers && brand.teamMembers.length > 0 ? (
                <div className="space-y-3">
                  {brand.teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#7cb342]/10 flex items-center justify-center">
                          <Users className="h-5 w-5 text-[#7cb342]" />
                        </div>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {member.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No team members added</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Marketplaces Tab */}
        <TabsContent value="marketplaces" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Selected Marketplaces</CardTitle>
                <CardDescription>
                  {brand.selectedMarketplaces?.length || 0} marketplace(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {brand.selectedMarketplaces && brand.selectedMarketplaces.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {brand.selectedMarketplaces.map((marketplace) => (
                      <Badge key={marketplace} variant="secondary">
                        {marketplace}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No marketplaces selected</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Target Countries</CardTitle>
                <CardDescription>
                  {brand.selectedCountries?.length || 0} country(ies)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {brand.selectedCountries && brand.selectedCountries.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {brand.selectedCountries.map((country) => (
                      <Badge key={country} variant="outline">
                        {country}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No countries selected</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Submissions</CardTitle>
              <CardDescription>
                Products submitted by this brand for review
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProductStagingArea
                brandId={brand.id}
                isAdmin={true}
                userEmail={userEmail}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Brand Registry Tab */}
        <TabsContent value="registry" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Brand Registry Information</CardTitle>
              <CardDescription>Amazon Brand Registry and Transparency Program</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Trademark Number</label>
                  <p className="text-base font-mono">{brand.tmNumber || '—'}</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Registry Status</label>
                  <Badge variant="outline" className="capitalize">
                    {brand.brandRegistryStatus?.replace('_', ' ') || 'Not Started'}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Transparency Program</label>
                  <p className="text-base">
                    {brand.transparencyEnabled ? (
                      <span className="text-green-600 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Enabled
                      </span>
                    ) : (
                      <span className="text-muted-foreground flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        Not Enabled
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Business Goals & Targets</CardTitle>
              <CardDescription>Growth objectives and expansion plans</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Annual Sales Target</label>
                  <p className="text-2xl font-semibold">
                    {brand.salesTarget ? `$${parseInt(brand.salesTarget).toLocaleString()}` : '—'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Timeline to First Sale</label>
                  <p className="text-base flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    {brand.timeline || '—'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Expansion Markets</label>
                {brand.expansionMarkets && brand.expansionMarkets.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {brand.expansionMarkets.map((market) => (
                      <Badge key={market} variant="secondary">
                        {market}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No expansion markets specified</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewAction === 'approve' && 'Approve Brand'}
              {reviewAction === 'reject' && 'Reject Brand'}
              {reviewAction === 'request_changes' && 'Request Changes'}
            </DialogTitle>
            <DialogDescription>
              {reviewAction === 'approve' && 'This brand will be approved and granted access to the platform.'}
              {reviewAction === 'reject' && 'This brand application will be rejected.'}
              {reviewAction === 'request_changes' && 'The brand will be notified to make changes to their application.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {reviewAction === 'approve' ? 'Approval Notes (Optional)' : 'Review Notes *'}
              </label>
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder={
                  reviewAction === 'approve' 
                    ? 'Add any notes for the brand...'
                    : 'Explain what needs to be changed or why this is being rejected...'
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
              disabled={isSubmitting}
              className={
                reviewAction === 'approve' 
                  ? 'bg-green-600 hover:bg-green-700'
                  : reviewAction === 'reject'
                  ? 'bg-red-600 hover:bg-red-700'
                  : ''
              }
            >
              {isSubmitting ? 'Processing...' : `Confirm ${reviewAction === 'request_changes' ? 'Request' : reviewAction.charAt(0).toUpperCase() + reviewAction.slice(1)}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
