import React, { useState, useEffect } from 'react';
import { 
  findDuplicates, 
  mergeDuplicates, 
  previewMerge,
  DuplicateGroup,
  MergeStrategy
} from '../utils/productDuplicateMerger';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  AlertTriangle, 
  CheckCircle, 
  Trash2, 
  Merge, 
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Package,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './ui/collapsible';
import { Checkbox } from './ui/checkbox';

export function DuplicateProductMerger() {
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [selectedGroups, setSelectedGroups] = useState<Set<string>>(new Set());
  const [merging, setMerging] = useState(false);

  useEffect(() => {
    scanForDuplicates();
  }, []);

  const scanForDuplicates = async () => {
    setLoading(true);
    try {
      const groups = await findDuplicates();
      setDuplicateGroups(groups);
      
      if (groups.length === 0) {
        toast.success('No duplicate products found!');
      } else {
        toast.info(`Found ${groups.length} duplicate groups`);
      }
    } catch (error) {
      console.error('Error scanning for duplicates:', error);
      toast.error('Failed to scan for duplicates');
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  const toggleSelectGroup = (groupId: string) => {
    const newSelected = new Set(selectedGroups);
    if (newSelected.has(groupId)) {
      newSelected.delete(groupId);
    } else {
      newSelected.add(groupId);
    }
    setSelectedGroups(newSelected);
  };

  const selectAll = () => {
    setSelectedGroups(new Set(duplicateGroups.map(g => g.id)));
  };

  const deselectAll = () => {
    setSelectedGroups(new Set());
  };

  const mergeSelectedGroups = async () => {
    if (selectedGroups.size === 0) {
      toast.error('Please select duplicate groups to merge');
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to merge ${selectedGroups.size} duplicate group(s)?\n\n` +
      `This will:\n` +
      `• Keep the product with the most complete data\n` +
      `• Fill in missing fields from duplicates\n` +
      `• Delete the duplicate products\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmed) return;

    setMerging(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const groupId of selectedGroups) {
        const group = duplicateGroups.find(g => g.id === groupId);
        if (!group) continue;

        const result = await mergeDuplicates(group);
        
        if (result.success) {
          successCount++;
        } else {
          errorCount++;
          console.error(`Failed to merge group ${groupId}:`, result.error);
        }
      }

      if (successCount > 0) {
        toast.success(`Successfully merged ${successCount} duplicate group(s)`);
      }
      if (errorCount > 0) {
        toast.error(`Failed to merge ${errorCount} group(s)`);
      }

      // Refresh the duplicate list
      await scanForDuplicates();
      setSelectedGroups(new Set());

    } catch (error) {
      console.error('Error merging duplicates:', error);
      toast.error('Failed to merge duplicates');
    } finally {
      setMerging(false);
    }
  };

  const mergeSingleGroup = async (group: DuplicateGroup) => {
    const preview = previewMerge(group);
    
    const confirmed = confirm(
      `Merge ${group.products.length} duplicate products?\n\n` +
      `Will keep: ${preview.willKeep.sku} (${preview.willKeep.title})\n` +
      `Will delete: ${preview.willDelete.map(p => p.sku).join(', ')}\n\n` +
      `Changes that will be made: ${preview.changes.length}\n\n` +
      `Continue?`
    );

    if (!confirmed) return;

    setMerging(true);
    try {
      const result = await mergeDuplicates(group);
      
      if (result.success) {
        toast.success('Products merged successfully');
        await scanForDuplicates();
      } else {
        toast.error(result.error || 'Failed to merge products');
      }
    } catch (error) {
      console.error('Error merging:', error);
      toast.error('Failed to merge products');
    } finally {
      setMerging(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Duplicate Product Merger
              </CardTitle>
              <CardDescription>
                Find and merge duplicate products to maintain clean data
              </CardDescription>
            </div>
            <Button
              onClick={scanForDuplicates}
              disabled={loading}
              variant="outline"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Rescan
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : duplicateGroups.length === 0 ? (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                No duplicate products found. Your product data is clean!
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-muted p-3 rounded-lg">
                <div className="flex items-center gap-4">
                  <Badge variant="destructive" className="text-sm">
                    {duplicateGroups.length} Duplicate {duplicateGroups.length === 1 ? 'Group' : 'Groups'}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {selectedGroups.size} selected
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={selectAll}
                  >
                    Select All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={deselectAll}
                  >
                    Deselect All
                  </Button>
                  <Button
                    onClick={mergeSelectedGroups}
                    disabled={selectedGroups.size === 0 || merging}
                    size="sm"
                  >
                    <Merge className="h-4 w-4 mr-2" />
                    Merge Selected ({selectedGroups.size})
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {duplicateGroups.map((group) => (
                  <Card key={group.id} className="border-orange-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <Checkbox
                            checked={selectedGroups.has(group.id)}
                            onCheckedChange={() => toggleSelectGroup(group.id)}
                          />
                          <div className="flex-1">
                            <Collapsible
                              open={expandedGroups.has(group.id)}
                              onOpenChange={() => toggleGroup(group.id)}
                            >
                              <CollapsibleTrigger className="flex items-center gap-2 hover:underline">
                                {expandedGroups.has(group.id) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                                <span className="font-medium">
                                  {group.products[0].title}
                                </span>
                              </CollapsibleTrigger>
                              
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <Badge variant="outline" className="text-xs">
                                  {group.products.length} duplicates
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  {group.matchReason}
                                </Badge>
                                {group.hasConflicts && (
                                  <Badge variant="destructive" className="text-xs">
                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                    {group.conflicts.length} conflicts
                                  </Badge>
                                )}
                              </div>

                              <CollapsibleContent className="mt-4">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>SKU</TableHead>
                                      <TableHead>Status</TableHead>
                                      <TableHead>MFSKU</TableHead>
                                      <TableHead>UPC</TableHead>
                                      <TableHead>Price</TableHead>
                                      <TableHead>Qty</TableHead>
                                      <TableHead>Quality Score</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {group.products.map((product) => {
                                      const isBest = product.sku === group.bestProduct.sku;
                                      return (
                                        <TableRow key={product.sku} className={isBest ? 'bg-green-50' : ''}>
                                          <TableCell className="font-mono text-xs">
                                            {product.sku}
                                            {isBest && (
                                              <Badge variant="outline" className="ml-2 text-xs bg-green-100 text-green-700">
                                                Best
                                              </Badge>
                                            )}
                                          </TableCell>
                                          <TableCell>
                                            <Badge 
                                              variant={
                                                product.productStatus === 'live' ? 'default' :
                                                product.productStatus === 'draft' ? 'secondary' :
                                                'outline'
                                              }
                                              className="text-xs"
                                            >
                                              {product.productStatus || 'unknown'}
                                            </Badge>
                                          </TableCell>
                                          <TableCell className="font-mono text-xs">
                                            {product.mfrSku || (
                                              <span className="text-muted-foreground italic">missing</span>
                                            )}
                                          </TableCell>
                                          <TableCell className="font-mono text-xs">
                                            {product.upc || (
                                              <span className="text-muted-foreground italic">missing</span>
                                            )}
                                          </TableCell>
                                          <TableCell>${product.price?.toFixed(2) || '0.00'}</TableCell>
                                          <TableCell>{product.quantity || 0}</TableCell>
                                          <TableCell>
                                            <div className="flex items-center gap-2">
                                              <div className="w-16 bg-muted rounded-full h-2">
                                                <div 
                                                  className="bg-blue-500 h-2 rounded-full"
                                                  style={{ 
                                                    width: `${Math.min(100, (product.upc ? 30 : 0) + (product.mfrSku ? 30 : 0) + (product.price ? 20 : 0) + (product.images?.length ? 20 : 0))}%` 
                                                  }}
                                                />
                                              </div>
                                            </div>
                                          </TableCell>
                                        </TableRow>
                                      );
                                    })}
                                  </TableBody>
                                </Table>

                                {group.hasConflicts && (
                                  <Alert className="mt-3">
                                    <Info className="h-4 w-4" />
                                    <AlertDescription>
                                      <strong>Conflicting fields:</strong> {group.conflicts.join(', ')}
                                      <br />
                                      <span className="text-xs text-muted-foreground">
                                        The merge will keep the most complete data for each field.
                                      </span>
                                    </AlertDescription>
                                  </Alert>
                                )}
                              </CollapsibleContent>
                            </Collapsible>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => mergeSingleGroup(group)}
                          disabled={merging}
                        >
                          <Merge className="h-4 w-4 mr-2" />
                          Merge
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
