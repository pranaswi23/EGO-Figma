import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner@2.0.3';
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Package,
  Trash2
} from 'lucide-react';
import { StagedProduct, StagingStatus } from '../utils/productDataTypes';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MySubmissionsViewProps {
  brandId: string;
  brandName: string;
  userEmail: string;
}

export default function MySubmissionsView({ brandId, brandName, userEmail }: MySubmissionsViewProps) {
  const [submissions, setSubmissions] = useState<StagedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StagingStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadSubmissions();
    // Poll for updates every 30 seconds
    const interval = setInterval(loadSubmissions, 30000);
    return () => clearInterval(interval);
  }, [brandId]);

  const loadSubmissions = async () => {
    try {
      console.log('📦 Loading submissions for brand:', brandId);
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/staging/brand/${brandId}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Submissions loaded:', data.stagedProducts?.length || 0);
        setSubmissions(data.stagedProducts || []);
      } else {
        console.error('❌ Failed to load submissions:', response.status);
      }
    } catch (error) {
      console.error('❌ Error loading submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (submissionId: string) => {
    if (!confirm('Are you sure you want to delete this submission?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/staging/${submissionId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        toast.success('Submission deleted');
        loadSubmissions();
      } else {
        toast.error('Failed to delete submission');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete submission');
    }
  };

  const getStatusBadge = (status: StagingStatus) => {
    const configs = {
      pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: Clock, label: 'Pending Review' },
      under_review: { color: 'bg-blue-100 text-blue-800 border-blue-300', icon: Clock, label: 'Under Review' },
      approved: { color: 'bg-green-100 text-green-800 border-green-300', icon: CheckCircle2, label: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800 border-red-300', icon: XCircle, label: 'Rejected' },
      changes_requested: { color: 'bg-orange-100 text-orange-800 border-orange-300', icon: AlertCircle, label: 'Changes Requested' }
    };

    const config = configs[status];
    const Icon = config.icon;

    return (
      <Badge variant="outline" className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = searchTerm === '' || 
      sub.productData.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.mfrSku.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || sub.stagingStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: submissions.length,
    pending: submissions.filter(s => s.stagingStatus === 'pending').length,
    under_review: submissions.filter(s => s.stagingStatus === 'under_review').length,
    approved: submissions.filter(s => s.stagingStatus === 'approved').length,
    changes_requested: submissions.filter(s => s.stagingStatus === 'changes_requested').length,
    rejected: submissions.filter(s => s.stagingStatus === 'rejected').length
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Submissions</CardTitle>
          <CardDescription>Loading your product submissions...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Total</CardDescription>
            <CardTitle className="text-2xl">{statusCounts.all}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Pending</CardDescription>
            <CardTitle className="text-2xl text-yellow-600">{statusCounts.pending}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Under Review</CardDescription>
            <CardTitle className="text-2xl text-blue-600">{statusCounts.under_review}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Approved</CardDescription>
            <CardTitle className="text-2xl text-green-600">{statusCounts.approved}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Changes Needed</CardDescription>
            <CardTitle className="text-2xl text-orange-600">{statusCounts.changes_requested}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">Rejected</CardDescription>
            <CardTitle className="text-2xl text-red-600">{statusCounts.rejected}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div>
              <CardTitle>Product Submissions</CardTitle>
              <CardDescription>Track your submitted products and their review status</CardDescription>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StagingStatus | 'all')}
                className="px-3 py-2 border rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="changes_requested">Changes Requested</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredSubmissions.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Submissions Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'No submissions match your filters'
                  : 'Submit your first product for review to get started'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className="border rounded-lg p-4 hover:bg-muted/30 transition-colors"
                >
                  {/* Header Row */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium truncate">{submission.productData.title}</h4>
                        {getStatusBadge(submission.stagingStatus)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>MFR SKU: <span className="font-mono">{submission.mfrSku}</span></span>
                        <span>•</span>
                        <span>Submitted: {new Date(submission.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExpandedId(expandedId === submission.id ? null : submission.id)}
                      >
                        {expandedId === submission.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                      {submission.stagingStatus === 'pending' || submission.stagingStatus === 'rejected' ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(submission.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === submission.id && (
                    <div className="mt-4 pt-4 border-t space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Category:</span>
                          <span className="ml-2">{submission.productData.category}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">MSRP:</span>
                          <span className="ml-2">${submission.productData.msrp?.toFixed(2) || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">COGS:</span>
                          <span className="ml-2">${submission.productData.costOfGoodsSold?.toFixed(2) || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Weight:</span>
                          <span className="ml-2">{submission.productData.weight || 0} kg</span>
                        </div>
                      </div>

                      {submission.productData.description && (
                        <div>
                          <span className="text-sm text-muted-foreground">Description:</span>
                          <p className="text-sm mt-1">{submission.productData.description}</p>
                        </div>
                      )}

                      {submission.productData.dimensions && (
                        <div>
                          <span className="text-sm text-muted-foreground">Dimensions (cm):</span>
                          <p className="text-sm mt-1">
                            {submission.productData.dimensions.length} × {submission.productData.dimensions.width} × {submission.productData.dimensions.height}
                          </p>
                        </div>
                      )}

                      {submission.productData.certifications && submission.productData.certifications.length > 0 && (
                        <div>
                          <span className="text-sm text-muted-foreground">Certifications:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {submission.productData.certifications.map((cert, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">{cert}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {submission.reviewNotes && (
                        <div className="bg-muted/50 p-3 rounded-md">
                          <span className="text-sm font-medium">Review Notes:</span>
                          <p className="text-sm mt-1">{submission.reviewNotes}</p>
                          {submission.reviewedBy && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Reviewed by {submission.reviewedBy} on {new Date(submission.reviewedAt!).toLocaleString()}
                            </p>
                          )}
                        </div>
                      )}

                      {submission.rejectionReason && (
                        <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded-md border border-red-200 dark:border-red-800">
                          <span className="text-sm font-medium text-red-900 dark:text-red-100">Rejection Reason:</span>
                          <p className="text-sm text-red-800 dark:text-red-200 mt-1">{submission.rejectionReason}</p>
                        </div>
                      )}

                      {submission.stagingStatus === 'approved' && (
                        <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded-md border border-green-200 dark:border-green-800">
                          <p className="text-sm text-green-900 dark:text-green-100">
                            ✅ This product has been approved and added to your live inventory!
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
