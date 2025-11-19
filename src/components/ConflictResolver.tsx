/**
 * Conflict Resolution System
 * Phase 7: Handle duplicates, mapping failures, and Osello errors
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Copy,
  Link as LinkIcon,
  Unlink,
  RefreshCw,
  Trash2,
  Merge
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Conflict {
  id: string;
  type: 'duplicate_sku' | 'duplicate_product' | 'mapping_failure' | 'osello_error' | 'data_mismatch';
  severity: 'low' | 'medium' | 'high' | 'critical';
  entity: any;
  relatedEntity?: any;
  description: string;
  suggestedResolution: string;
  timestamp: string;
}

export default function ConflictResolver() {
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConflict, setSelectedConflict] = useState<Conflict | null>(null);
  const [showResolutionDialog, setShowResolutionDialog] = useState(false);
  const [resolutionAction, setResolutionAction] = useState<string>('');

  useEffect(() => {
    loadConflicts();
    
    // Poll for new conflicts every minute
    const interval = setInterval(loadConflicts, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadConflicts = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/conflicts/all`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setConflicts(data.conflicts || []);
      }
    } catch (error) {
      console.error('Error loading conflicts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (conflictId: string, action: string, params?: any) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/conflicts/resolve`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            conflictId,
            action,
            params
          })
        }
      );

      if (response.ok) {
        toast.success('Conflict resolved!');
        setShowResolutionDialog(false);
        loadConflicts();
      } else {
        toast.error('Failed to resolve conflict');
      }
    } catch (error) {
      console.error('Resolution error:', error);
      toast.error('Failed to resolve conflict');
    }
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const getConflictIcon = (type: string) => {
    switch (type) {
      case 'duplicate_sku':
      case 'duplicate_product':
        return <Copy className="h-5 w-5 text-yellow-600" />;
      case 'mapping_failure':
        return <Unlink className="h-5 w-5 text-red-600" />;
      case 'osello_error':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'data_mismatch':
        return <XCircle className="h-5 w-5 text-purple-600" />;
      default:
        return <AlertTriangle className="h-5 w-5" />;
    }
  };

  const renderResolutionOptions = (conflict: Conflict) => {
    switch (conflict.type) {
      case 'duplicate_sku':
        return (
          <div className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This SKU already exists in the system. How would you like to proceed?
              </AlertDescription>
            </Alert>
            
            <div className="space-y-3">
              <Button
                onClick={() => handleResolve(conflict.id, 'merge')}
                className="w-full justify-start"
                variant="outline"
              >
                <Merge className="mr-2 h-4 w-4" />
                Merge with existing SKU
              </Button>
              
              <Button
                onClick={() => handleResolve(conflict.id, 'create_variant')}
                className="w-full justify-start"
                variant="outline"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create as variant
              </Button>
              
              <Button
                onClick={() => handleResolve(conflict.id, 'rename')}
                className="w-full justify-start"
                variant="outline"
              >
                <Edit className="mr-2 h-4 w-4" />
                Rename new SKU
              </Button>
              
              <Button
                onClick={() => handleResolve(conflict.id, 'reject')}
                className="w-full justify-start"
                variant="outline"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Reject duplicate
              </Button>
            </div>
          </div>
        );
        
      case 'mapping_failure':
        return (
          <div className="space-y-4">
            <Alert>
              <Unlink className="h-4 w-4" />
              <AlertDescription>
                AI couldn't confidently map this MFR SKU to a Global SKU.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-2">
              <Label>Select Global SKU</Label>
              <Select onValueChange={(value) => setResolutionAction(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose existing Global SKU" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="create_new">Create New Global SKU</SelectItem>
                  {/* Would list actual Global SKUs here */}
                  <SelectItem value="gsku_001">GSKU-001 - Example Product</SelectItem>
                  <SelectItem value="gsku_002">GSKU-002 - Another Product</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button
              onClick={() => handleResolve(conflict.id, 'manual_map', { globalSku: resolutionAction })}
              className="w-full"
              disabled={!resolutionAction}
            >
              <LinkIcon className="mr-2 h-4 w-4" />
              Confirm Mapping
            </Button>
          </div>
        );
        
      case 'osello_error':
        return (
          <div className="space-y-4">
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                Osello failed to create listing: {conflict.entity?.errorMessage}
              </AlertDescription>
            </Alert>
            
            <div className="space-y-3">
              <Button
                onClick={() => handleResolve(conflict.id, 'retry')}
                className="w-full justify-start"
                variant="outline"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Retry listing creation
              </Button>
              
              <Button
                onClick={() => handleResolve(conflict.id, 'manual_create')}
                className="w-full justify-start"
                variant="outline"
              >
                <Edit className="mr-2 h-4 w-4" />
                Create manually
              </Button>
              
              <Button
                onClick={() => handleResolve(conflict.id, 'skip')}
                className="w-full justify-start"
                variant="outline"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Skip for now
              </Button>
            </div>
          </div>
        );
        
      default:
        return (
          <div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {conflict.suggestedResolution}
              </AlertDescription>
            </Alert>
            
            <Button
              onClick={() => handleResolve(conflict.id, 'acknowledge')}
              className="w-full mt-4"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Acknowledge & Resolve
            </Button>
          </div>
        );
    }
  };

  const stats = {
    total: conflicts.length,
    critical: conflicts.filter(c => c.severity === 'critical').length,
    high: conflicts.filter(c => c.severity === 'high').length,
    medium: conflicts.filter(c => c.severity === 'medium').length,
    low: conflicts.filter(c => c.severity === 'low').length
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading conflicts...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <AlertTriangle className="h-6 w-6 text-orange-600" />
          Conflict Resolution Center
        </h2>
        <p className="text-muted-foreground mt-1">
          Review and resolve data conflicts, duplicates, and errors
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Conflicts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl">{stats.total}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-red-600">{stats.critical}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">High</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-orange-600">{stats.high}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Medium</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-yellow-600">{stats.medium}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Low</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl text-blue-600">{stats.low}</p>
          </CardContent>
        </Card>
      </div>

      {/* Conflicts List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Conflicts</CardTitle>
          <CardDescription>
            Conflicts that need resolution
          </CardDescription>
        </CardHeader>
        <CardContent>
          {conflicts.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <p className="font-medium text-green-600">No conflicts!</p>
              <p className="text-sm text-muted-foreground mt-1">
                All systems running smoothly
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {conflicts.map((conflict) => (
                <div
                  key={conflict.id}
                  className="border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedConflict(conflict);
                    setShowResolutionDialog(true);
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-3 flex-1">
                      {getConflictIcon(conflict.type)}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium capitalize">
                            {conflict.type.replace(/_/g, ' ')}
                          </span>
                          {getSeverityBadge(conflict.severity)}
                        </div>
                        <p className="text-sm text-muted-foreground">{conflict.description}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground mt-3">
                    <span>{new Date(conflict.timestamp).toLocaleString()}</span>
                    <Button size="sm" variant="ghost">
                      Resolve →
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resolution Dialog */}
      <Dialog open={showResolutionDialog} onOpenChange={setShowResolutionDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedConflict && getConflictIcon(selectedConflict.type)}
              Resolve Conflict
            </DialogTitle>
            <DialogDescription>
              {selectedConflict?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedConflict && renderResolutionOptions(selectedConflict)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
