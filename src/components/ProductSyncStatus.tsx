import { useEffect, useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { RefreshCw, CheckCircle, AlertTriangle, Database, HardDrive } from 'lucide-react';
import { centralProductService } from '../utils/centralProductService';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function ProductSyncStatus() {
  const [cacheCount, setCacheCount] = useState(0);
  const [backendCount, setBackendCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkStatus = async () => {
    setLoading(true);
    try {
      // Get cache count
      const products = centralProductService.getAllProducts();
      setCacheCount(products.length);

      // Get backend count via debug endpoint
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/debug/kv-products`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBackendCount(data.debug?.correctPrefixCount || 0);
      } else {
        setBackendCount(null);
      }

      setLastChecked(new Date());
    } catch (error) {
      console.error('Failed to check sync status:', error);
      setBackendCount(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
    
    // Subscribe to product changes
    const unsubscribe = centralProductService.subscribe(() => {
      checkStatus();
    });

    return () => unsubscribe();
  }, []);

  const getSyncStatus = () => {
    if (backendCount === null) {
      return { status: 'unknown', color: 'gray', icon: AlertTriangle };
    }
    if (cacheCount === backendCount) {
      return { status: 'synced', color: 'green', icon: CheckCircle };
    }
    if (cacheCount > backendCount) {
      return { status: 'cache-ahead', color: 'amber', icon: AlertTriangle };
    }
    return { status: 'backend-ahead', color: 'blue', icon: Database };
  };

  const sync = getSyncStatus();
  const StatusIcon = sync.icon;

  return (
    <Card className="border-l-4" style={{ borderLeftColor: `var(--${sync.color}-500)` }}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIcon className={`h-5 w-5 text-${sync.color}-500`} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Product Sync Status</span>
                <Badge 
                  variant={sync.status === 'synced' ? 'default' : 'outline'}
                  className={sync.status === 'synced' ? 'bg-green-500' : ''}
                >
                  {sync.status === 'synced' && '✓ Synced'}
                  {sync.status === 'cache-ahead' && '⚠ Cache Ahead'}
                  {sync.status === 'backend-ahead' && '↓ Backend Ahead'}
                  {sync.status === 'unknown' && '? Unknown'}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <HardDrive className="h-3 w-3" />
                  <span>Cache: {cacheCount}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Database className="h-3 w-3" />
                  <span>Backend: {backendCount ?? '?'}</span>
                </div>
                {lastChecked && (
                  <span className="text-xs">
                    Last checked: {lastChecked.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Button
            onClick={checkStatus}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
        
        {sync.status === 'cache-ahead' && (
          <div className="mt-3 p-2 bg-amber-50 dark:bg-amber-950/20 rounded text-sm text-amber-700 dark:text-amber-300">
            ⚠️ Warning: You have {cacheCount - (backendCount || 0)} product(s) in cache that aren't in the backend. 
            They will disappear on refresh. Check the diagnostic tool.
          </div>
        )}
        
        {sync.status === 'backend-ahead' && (
          <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-950/20 rounded text-sm text-blue-700 dark:text-blue-300">
            ℹ️ Info: Backend has more products than cache. Refresh to sync.
          </div>
        )}
        
        {sync.status === 'unknown' && (
          <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-950/20 rounded text-sm text-gray-700 dark:text-gray-300">
            Unable to check backend status. Check your connection.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
