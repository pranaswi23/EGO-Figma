import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { 
  Eye, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  MoreVertical,
  Archive,
  Trash2,
  ArchiveRestore
} from 'lucide-react';
import { OnboardingBrandFull } from '../utils/productDataTypes';

interface BrandCardProps {
  brand: OnboardingBrandFull;
  onView?: (brand: OnboardingBrandFull) => void;
  onArchive?: (brand: OnboardingBrandFull) => void;
  onRestore?: (brand: OnboardingBrandFull) => void;
  onDelete?: (brand: OnboardingBrandFull) => void;
  isProcessing?: boolean;
  showActions?: boolean;
  className?: string;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'draft': return <Clock className="h-3 w-3" />;
    case 'submitted': 
    case 'under_review': return <AlertCircle className="h-3 w-3" />;
    case 'approved': return <CheckCircle className="h-3 w-3" />;
    case 'rejected': 
    case 'changes_requested': return <XCircle className="h-3 w-3" />;
    case 'archived': return <Archive className="h-3 w-3" />;
    default: return null;
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'draft': return 'Draft';
    case 'submitted': return 'Submitted';
    case 'under_review': return 'Under Review';
    case 'approved': return 'Approved';
    case 'rejected': return 'Rejected';
    case 'changes_requested': return 'Changes Requested';
    case 'archived': return 'Archived';
    default: return status;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'draft': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    case 'submitted': 
    case 'under_review': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
    case 'approved': return 'bg-green-100 text-green-800 hover:bg-green-100';
    case 'rejected': return 'bg-red-100 text-red-800 hover:bg-red-100';
    case 'changes_requested': return 'bg-orange-100 text-orange-800 hover:bg-orange-100';
    case 'archived': return 'bg-gray-100 text-gray-600 hover:bg-gray-100';
    default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
  }
};

export default function BrandCard({ 
  brand, 
  onView, 
  onArchive, 
  onRestore, 
  onDelete,
  isProcessing = false,
  showActions = true,
  className = ''
}: BrandCardProps) {
  return (
    <div
      className={`border rounded-lg p-4 hover:bg-accent/50 transition-colors ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div 
          className="flex-1 cursor-pointer"
          onClick={() => onView?.(brand)}
        >
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-semibold text-lg">
              {brand.companyName || 'Unnamed Brand'}
            </h3>
            <Badge className={getStatusColor(brand.status)}>
              <span className="flex items-center gap-1">
                {getStatusIcon(brand.status)}
                {getStatusLabel(brand.status)}
              </span>
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{brand.contactEmail || 'No email'}</span>
            {brand.ein && <span>• EIN: {brand.ein}</span>}
            {brand.submittedAt && (
              <span>
                • Submitted: {new Date(brand.submittedAt).toLocaleDateString()}
              </span>
            )}
            <span>
              • Updated: {new Date(brand.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        {showActions && (
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onView?.(brand)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {brand.status === 'archived' ? (
                  <DropdownMenuItem 
                    onClick={() => onRestore?.(brand)}
                    disabled={isProcessing}
                  >
                    <ArchiveRestore className="h-4 w-4 mr-2" />
                    Restore Brand
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem 
                    onClick={() => onArchive?.(brand)}
                    disabled={isProcessing}
                  >
                    <Archive className="h-4 w-4 mr-2" />
                    Archive Brand
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete?.(brand)}
                  disabled={isProcessing}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Brand
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="text-muted-foreground">
            Onboarding Progress - Step {brand.currentStep} of 8
          </span>
          <span className="font-medium">{brand.progress}%</span>
        </div>
        <Progress value={brand.progress} className="h-2" />
      </div>

      {/* Key Info */}
      <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t text-sm">
        <div>
          <span className="text-muted-foreground">Products: </span>
          <span className="font-medium">{brand.productCount || 0}</span>
        </div>
        <div>
          <span className="text-muted-foreground">Team: </span>
          <span className="font-medium">{brand.teamMembers?.length || 0} members</span>
        </div>
        <div>
          <span className="text-muted-foreground">Markets: </span>
          <span className="font-medium">
            {Object.values(brand.marketplacesByCountry || {}).flat().length || 0}
          </span>
        </div>
      </div>

      {/* Review Notes if any */}
      {brand.reviewNotes && (
        <div className="mt-3 p-2 bg-muted rounded text-sm">
          <span className="font-medium">Review Notes: </span>
          {brand.reviewNotes}
        </div>
      )}
    </div>
  );
}
