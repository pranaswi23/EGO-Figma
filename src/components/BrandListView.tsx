import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { 
  Search, 
  Building, 
  Plus,
  RefreshCw
} from 'lucide-react';
import { OnboardingBrandFull } from '../utils/productDataTypes';
import { useState } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import BrandCard from './BrandCard';

interface BrandListViewProps {
  brands: OnboardingBrandFull[];
  onSelectBrand: (brand: OnboardingBrandFull) => void;
  onCreateNew: () => void;
  onBrandUpdated?: () => void;
}

export default function BrandListView({ brands, onSelectBrand, onCreateNew, onBrandUpdated }: BrandListViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<OnboardingBrandFull | null>(null);
  const [deleteAllData, setDeleteAllData] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleArchive = async () => {
    if (!selectedBrand) return;
    
    setIsProcessing(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${selectedBrand.id}/archive`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        toast.success('Brand archived successfully');
        onBrandUpdated?.();
      } else {
        toast.error(data.error || 'Failed to archive brand');
      }
    } catch (error) {
      console.error('Archive error:', error);
      toast.error('Failed to archive brand');
    } finally {
      setIsProcessing(false);
      setArchiveDialogOpen(false);
      setSelectedBrand(null);
    }
  };
  
  const handleRestore = async (brand: OnboardingBrandFull) => {
    setIsProcessing(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${brand.id}/restore`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        toast.success('Brand restored successfully');
        onBrandUpdated?.();
      } else {
        toast.error(data.error || 'Failed to restore brand');
      }
    } catch (error) {
      console.error('Restore error:', error);
      toast.error('Failed to restore brand');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleDelete = async () => {
    if (!selectedBrand) return;
    
    setIsProcessing(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/onboarding/brand/${selectedBrand.id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ deleteAllData })
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(deleteAllData ? 'Brand and all related data deleted' : 'Brand deleted');
        onBrandUpdated?.();
      } else {
        toast.error(data.error || 'Failed to delete brand');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete brand');
    } finally {
      setIsProcessing(false);
      setDeleteDialogOpen(false);
      setSelectedBrand(null);
      setDeleteAllData(false);
    }
  };

  // Filter brands
  const filteredBrands = brands.filter(brand => {
    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const matchesSearch = (
        brand.companyName?.toLowerCase().includes(search) ||
        brand.ein?.toLowerCase().includes(search) ||
        brand.contactEmail?.toLowerCase().includes(search)
      );
      if (!matchesSearch) return false;
    }
    
    // Filter by archive status
    if (!showArchived && brand.status === 'archived') return false;
    
    return true;
  });

  // Statistics
  const activeBrands = brands.filter(b => b.status !== 'archived');
  const stats = {
    total: activeBrands.length,
    draft: activeBrands.filter(b => b.status === 'draft').length,
    submitted: activeBrands.filter(b => b.status === 'submitted' || b.status === 'under_review').length,
    approved: activeBrands.filter(b => b.status === 'approved').length,
    needsAttention: activeBrands.filter(b => b.status === 'changes_requested' || b.status === 'rejected').length,
    archived: brands.filter(b => b.status === 'archived').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Building className="h-6 w-6" />
            Brand Onboarding
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage brand applications and onboarding process
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => {
              toast.success('Refreshing brands...');
              onBrandUpdated?.();
            }} 
            variant="outline"
            size="icon"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={onCreateNew} className="bg-[#7cb342] hover:bg-[#6a9c38]">
            <Plus className="mr-2 h-4 w-4" />
            Start New Onboarding
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Brands</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl">{stats.total}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Drafts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-gray-600">{stats.draft}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Under Review</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-blue-600">{stats.submitted}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-green-600">{stats.approved}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Needs Attention</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-orange-600">{stats.needsAttention}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by brand name, EIN, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="show-archived"
                checked={showArchived}
                onCheckedChange={setShowArchived}
              />
              <Label htmlFor="show-archived" className="cursor-pointer">
                Show Archived ({stats.archived})
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brands List */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Applications ({filteredBrands.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredBrands.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                {searchTerm ? 'No brands match your search' : 'No brand onboardings yet'}
              </p>
              {!searchTerm && (
                <Button onClick={onCreateNew} variant="outline" className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Start First Onboarding
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBrands.map((brand) => (
                <BrandCard
                  key={brand.id}
                  brand={brand}
                  onView={onSelectBrand}
                  onArchive={(b) => {
                    setSelectedBrand(b);
                    setArchiveDialogOpen(true);
                  }}
                  onRestore={handleRestore}
                  onDelete={(b) => {
                    setSelectedBrand(b);
                    setDeleteDialogOpen(true);
                  }}
                  isProcessing={isProcessing}
                  showActions={true}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Archive Confirmation Dialog */}
      <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive Brand</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to archive "{selectedBrand?.companyName}"? 
              The brand will be hidden from the main list but all data will be preserved. 
              You can restore it later if needed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleArchive} 
              disabled={isProcessing}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isProcessing ? 'Archiving...' : 'Archive Brand'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Brand</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>
                Are you sure you want to permanently delete "{selectedBrand?.companyName}"? 
                This action cannot be undone.
              </p>
              <div className="flex items-start space-x-2 p-3 bg-muted rounded">
                <Checkbox
                  id="deleteAllData"
                  checked={deleteAllData}
                  onCheckedChange={setDeleteAllData}
                  className="mt-1"
                />
                <label htmlFor="deleteAllData" className="text-sm cursor-pointer">
                  <strong>Also delete all related data</strong> (staged products, DAM library, and live brand record)
                </label>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              disabled={isProcessing}
              className="bg-red-600 hover:bg-red-700"
            >
              {isProcessing ? 'Deleting...' : 'Delete Brand'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
