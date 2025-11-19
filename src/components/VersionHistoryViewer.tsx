/**
 * Version History Viewer
 * Phase 6: Track all changes with audit trail and rollback capability
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import {
  History,
  User,
  Calendar,
  RotateCcw,
  Eye,
  Download,
  FileText,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface VersionEntry {
  id: string;
  entityId: string; // Product ID, Brand ID, etc.
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account';
  version: number;
  timestamp: string;
  user: string;
  userEmail: string;
  action: 'created' | 'updated' | 'deleted' | 'approved' | 'rejected';
  changes: ChangeDetail[];
  snapshot: any; // Full data snapshot
}

interface ChangeDetail {
  field: string;
  oldValue: any;
  newValue: any;
  fieldLabel: string;
}

interface VersionHistoryViewerProps {
  entityId: string;
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account';
}

export default function VersionHistoryViewer({ entityId, entityType }: VersionHistoryViewerProps) {
  const [versions, setVersions] = useState<VersionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersion, setSelectedVersion] = useState<VersionEntry | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [showRollbackDialog, setShowRollbackDialog] = useState(false);
  const [rollbackVersion, setRollbackVersion] = useState<VersionEntry | null>(null);

  useEffect(() => {
    loadVersionHistory();
  }, [entityId]);

  const loadVersionHistory = async () => {
    setLoading(true);
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/version-history/${entityType}/${entityId}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setVersions(data.versions || []);
      }
    } catch (error) {
      console.error('Error loading version history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDiff = (version: VersionEntry) => {
    setSelectedVersion(version);
    setShowDiff(true);
  };

  const handleRollback = async () => {
    if (!rollbackVersion) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/version-history/rollback`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            entityId,
            entityType,
            versionId: rollbackVersion.id
          })
        }
      );

      if (response.ok) {
        toast.success(`Rolled back to version ${rollbackVersion.version}`);
        setShowRollbackDialog(false);
        loadVersionHistory();
      } else {
        toast.error('Rollback failed');
      }
    } catch (error) {
      console.error('Rollback error:', error);
      toast.error('Rollback failed');
    }
  };

  const exportHistory = async () => {
    const dataStr = JSON.stringify(versions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `version-history-${entityId}-${Date.now()}.json`;
    link.click();
    
    toast.success('Version history exported');
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'updated': return <FileText className="h-4 w-4 text-blue-600" />;
      case 'deleted': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getActionBadge = (action: string) => {
    const colors = {
      created: 'bg-green-100 text-green-800',
      updated: 'bg-blue-100 text-blue-800',
      deleted: 'bg-red-100 text-red-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    
    return (
      <Badge className={colors[action as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {action.charAt(0).toUpperCase() + action.slice(1)}
      </Badge>
    );
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <History className="h-8 w-8 animate-pulse text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Loading version history...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Version History
              </CardTitle>
              <CardDescription>
                Complete audit trail of all changes
              </CardDescription>
            </div>
            <Button onClick={exportHistory} variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {versions.length === 0 ? (
            <div className="text-center py-8">
              <History className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No version history available</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px]">
              <div className="space-y-4 pr-4">
                {versions.map((version, index) => (
                  <div key={version.id}>
                    <div className="flex items-start gap-4">
                      {/* Timeline dot */}
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {getActionIcon(version.action)}
                        </div>
                        {index < versions.length - 1 && (
                          <div className="w-0.5 h-full bg-border mt-2" style={{ minHeight: '3rem' }} />
                        )}
                      </div>

                      {/* Version info */}
                      <div className="flex-1 pb-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">Version {version.version}</span>
                              {getActionBadge(version.action)}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {version.user}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(version.timestamp).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleViewDiff(version)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            {version.action !== 'created' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setRollbackVersion(version);
                                  setShowRollbackDialog(true);
                                }}
                              >
                                <RotateCcw className="h-4 w-4 mr-1" />
                                Rollback
                              </Button>
                            )}
                          </div>
                        </div>

                        {version.changes.length > 0 && (
                          <div className="bg-muted rounded p-3 text-sm">
                            <p className="font-medium mb-2">Changes ({version.changes.length}):</p>
                            <ul className="space-y-1">
                              {version.changes.slice(0, 3).map((change, i) => (
                                <li key={i} className="text-muted-foreground">
                                  • {change.fieldLabel}
                                </li>
                              ))}
                              {version.changes.length > 3 && (
                                <li className="text-muted-foreground">
                                  • and {version.changes.length - 3} more...
                                </li>
                              )}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Diff View Dialog */}
      <Dialog open={showDiff} onOpenChange={setShowDiff}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Version {selectedVersion?.version} Changes</DialogTitle>
            <DialogDescription>
              {selectedVersion?.user} • {selectedVersion && new Date(selectedVersion.timestamp).toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          {selectedVersion && (
            <div className="space-y-4">
              {selectedVersion.changes.length > 0 ? (
                <div className="space-y-3">
                  {selectedVersion.changes.map((change, i) => (
                    <Card key={i}>
                      <CardContent className="pt-4">
                        <div className="font-medium mb-2">{change.fieldLabel}</div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground mb-1">Before:</p>
                            <div className="bg-red-50 border border-red-200 rounded p-2">
                              {formatValue(change.oldValue)}
                            </div>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">After:</p>
                            <div className="bg-green-50 border border-green-200 rounded p-2">
                              {formatValue(change.newValue)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Alert>
                  <FileText className="h-4 w-4" />
                  <AlertDescription>
                    This version was a {selectedVersion.action} action with no field changes tracked.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDiff(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rollback Confirmation Dialog */}
      <Dialog open={showRollbackDialog} onOpenChange={setShowRollbackDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Rollback</DialogTitle>
            <DialogDescription>
              Are you sure you want to rollback to version {rollbackVersion?.version}?
            </DialogDescription>
          </DialogHeader>

          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              This will create a new version with the data from version {rollbackVersion?.version}.
              The current version will be preserved in history.
            </AlertDescription>
          </Alert>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRollbackDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleRollback} className="bg-[#ff8c42] hover:bg-[#e67d3a]">
              <RotateCcw className="mr-2 h-4 w-4" />
              Confirm Rollback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
