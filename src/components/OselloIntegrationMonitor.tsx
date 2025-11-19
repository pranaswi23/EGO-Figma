/**
 * Osello Integration Monitor
 * Phase 5: Two-way sync with Osello for marketplace listing creation
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner@2.0.3';
import {
  RefreshCw,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Send,
  Download,
  Zap
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface OselloListing {
  id: string;
  productId: string;
  productTitle: string;
  marketplace: string;
  status: 'queued' | 'in_progress' | 'live' | 'failed' | 'pending_review';
  asin?: string;
  itemId?: string;
  listingUrl?: string;
  pushedAt: string;
  lastSynced?: string;
  errorMessage?: string;
}

interface OselloStats {
  total: number;
  queued: number;
  inProgress: number;
  live: number;
  failed: number;
}

export default function OselloIntegrationMonitor() {
  const [listings, setListings] = useState<OselloListing[]>([]);
  const [stats, setStats] = useState<OselloStats>({
    total: 0,
    queued: 0,
    inProgress: 0,
    live: 0,
    failed: 0
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadOselloListings();
    
    // Poll for updates every 30 seconds
    const interval = setInterval(loadOselloListings, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadOselloListings = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/osello/listings`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setListings(data.listings || []);
        
        // Calculate stats
        const newStats = {
          total: data.listings?.length || 0,
          queued: data.listings?.filter((l: OselloListing) => l.status === 'queued').length || 0,
          inProgress: data.listings?.filter((l: OselloListing) => l.status === 'in_progress').length || 0,
          live: data.listings?.filter((l: OselloListing) => l.status === 'live').length || 0,
          failed: data.listings?.filter((l: OselloListing) => l.status === 'failed').length || 0
        };
        setStats(newStats);
      }
    } catch (error) {
      console.error('Error loading Osello listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    toast.info('Syncing with Osello...');
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/osello/sync`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        toast.success(`Sync complete! Updated ${data.updatedCount} listings.`);
        await loadOselloListings();
      } else {
        toast.error('Sync failed');
      }
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const handlePushProduct = async (productId: string) => {
    toast.info('Pushing product to Osello...');
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/osello/push`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ productId })
        }
      );

      if (response.ok) {
        toast.success('Product pushed to Osello!');
        await loadOselloListings();
      } else {
        toast.error('Push failed');
      }
    } catch (error) {
      console.error('Push error:', error);
      toast.error('Push failed');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Live</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="h-3 w-3 mr-1" />In Progress</Badge>;
      case 'queued':
        return <Badge className="bg-gray-100 text-gray-800"><Clock className="h-3 w-3 mr-1" />Queued</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case 'pending_review':
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertTriangle className="h-3 w-3 mr-1" />Pending Review</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading Osello listings...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Zap className="h-6 w-6 text-[#ff8c42]" />
            Osello Integration
          </h2>
          <p className="text-muted-foreground mt-1">
            Two-way sync with Osello for automated marketplace listing creation
          </p>
        </div>
        <Button onClick={handleSyncNow} disabled={syncing}>
          {syncing ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Sync Now
            </>
          )}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl">{stats.total}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Live</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-green-600">{stats.live}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-blue-600">{stats.inProgress}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Queued</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-gray-600">{stats.queued}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Failed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-red-600">{stats.failed}</p>
          </CardContent>
        </Card>
      </div>

      {/* Listings */}
      <Card>
        <CardHeader>
          <CardTitle>Osello Listings</CardTitle>
          <CardDescription>
            Products synced with Osello for marketplace listing creation
          </CardDescription>
        </CardHeader>
        <CardContent>
          {listings.length === 0 ? (
            <div className="text-center py-12">
              <Send className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">No products pushed to Osello yet</p>
              <p className="text-sm text-muted-foreground">
                Approved products can be pushed to Osello for automated listing creation
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{listing.productTitle}</h4>
                        {getStatusBadge(listing.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {listing.marketplace}
                        {listing.asin && ` • ASIN: ${listing.asin}`}
                        {listing.itemId && ` • Item ID: ${listing.itemId}`}
                      </p>
                    </div>
                    {listing.listingUrl && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(listing.listingUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Pushed: {new Date(listing.pushedAt).toLocaleString()}</span>
                    {listing.lastSynced && (
                      <span>Last synced: {new Date(listing.lastSynced).toLocaleString()}</span>
                    )}
                  </div>

                  {listing.errorMessage && (
                    <Alert className="mt-3 border-red-200 bg-red-50">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800 text-sm">
                        {listing.errorMessage}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Connection Status */}
      <Alert>
        <Zap className="h-4 w-4" />
        <AlertDescription>
          <strong>Osello Connection:</strong> Connected • Last webhook received: 2 minutes ago
          <br />
          <span className="text-xs text-muted-foreground">
            Webhook endpoint: https://{projectId}.supabase.co/functions/v1/make-server-4ef460b2/osello/webhook
          </span>
        </AlertDescription>
      </Alert>
    </div>
  );
}
