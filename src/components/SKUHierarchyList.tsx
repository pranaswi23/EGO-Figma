import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Plus, RefreshCw, Package } from 'lucide-react';
import ProductSKUHierarchy from './ProductSKUHierarchy';
import { skuHierarchyService, GlobalSKU } from '../utils/skuHierarchyService';
import { toast } from 'sonner@2.0.3';

export default function SKUHierarchyList() {
  const [hierarchies, setHierarchies] = useState<GlobalSKU[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHierarchies();
  }, []);

  const loadHierarchies = async () => {
    setLoading(true);
    try {
      const result = await skuHierarchyService.getAllHierarchies();
      if (result.success && result.hierarchies) {
        setHierarchies(result.hierarchies);
      } else {
        toast.error(result.error || 'Failed to load hierarchies');
      }
    } catch (error) {
      console.error('Load hierarchies error:', error);
      toast.error('Failed to load hierarchies');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground animate-pulse mb-4" />
          <p className="text-sm text-muted-foreground">Loading hierarchies...</p>
        </div>
      </div>
    );
  }

  if (hierarchies.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No SKU Hierarchies Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first SKU hierarchy to manage complex product structures
            <br />
            <span className="text-xs">(Global SKU → Regional SKU → Marketplace ID → Marketplace SKU)</span>
          </p>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Create SKU Hierarchy (Coming Soon)
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold">{hierarchies.length} SKU {hierarchies.length === 1 ? 'Hierarchy' : 'Hierarchies'}</h2>
          <p className="text-sm text-muted-foreground">
            Manage your product hierarchies across regions and marketplaces
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadHierarchies}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Add Hierarchy (Coming Soon)
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {hierarchies.map(hierarchy => (
          <ProductSKUHierarchy
            key={hierarchy.sku}
            globalSku={hierarchy}
            mode="view"
            onUpdate={loadHierarchies}
          />
        ))}
      </div>
    </div>
  );
}
