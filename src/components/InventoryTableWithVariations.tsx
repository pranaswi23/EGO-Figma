import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ChevronRight, ChevronDown, Edit, Trash2, Package } from "lucide-react";
import { productService, Product, ProductVariation } from "../utils/productService";
import { toast } from "sonner@2.0.3";

interface InventoryTableWithVariationsProps {
  onEditProduct?: (product: Product) => void;
  onDeleteProduct?: (sku: string) => void;
  refreshTrigger?: number;
  brandFilter?: string;
}

export default function InventoryTableWithVariations({
  onEditProduct,
  onDeleteProduct,
  refreshTrigger = 0,
  brandFilter
}: InventoryTableWithVariationsProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  const [variationsMap, setVariationsMap] = useState<Map<string, ProductVariation[]>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, [refreshTrigger, brandFilter]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const result = await productService.getProducts(brandFilter);
      
      if (result.success && result.products) {
        setProducts(result.products);
        
        // Auto-load variations for parent products
        const parentProducts = result.products.filter(p => p.isParent);
        for (const parent of parentProducts) {
          await loadVariations(parent.sku);
        }
      } else {
        toast.error(result.error || 'Failed to load products');
      }
    } catch (error) {
      console.error('Load products error:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const loadVariations = async (parentSku: string) => {
    try {
      const result = await productService.getVariations(parentSku);
      
      if (result.success && result.variations) {
        setVariationsMap(prev => new Map(prev).set(parentSku, result.variations!));
      }
    } catch (error) {
      console.error('Load variations error:', error);
    }
  };

  const toggleExpand = (sku: string) => {
    setExpandedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sku)) {
        newSet.delete(sku);
      } else {
        newSet.add(sku);
      }
      return newSet;
    });
  };

  const handleDelete = async (sku: string) => {
    if (!confirm(`Are you sure you want to delete product ${sku}?`)) return;
    
    try {
      const result = await productService.deleteProduct(sku);
      
      if (result.success) {
        toast.success(`Product ${sku} deleted`);
        loadProducts();
        if (onDeleteProduct) onDeleteProduct(sku);
      } else {
        toast.error(result.error || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete product');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground animate-pulse mb-4" />
          <p className="text-sm text-muted-foreground">Loading products...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground">No products found</p>
          <p className="text-xs text-muted-foreground mt-2">
            Use bulk upload or add products manually to get started
          </p>
        </div>
      </div>
    );
  }

  // Filter out child variations from main list (they'll show under parents)
  const mainProducts = products.filter(p => !p.isVariation);

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12"></TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Brand</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mainProducts.map((product) => {
            const isExpanded = expandedProducts.has(product.sku);
            const variations = variationsMap.get(product.sku) || [];
            const hasVariations = product.isParent && variations.length > 0;

            return (
              <>
                {/* Parent Product Row */}
                <TableRow key={product.sku} className={hasVariations ? "bg-muted/30" : ""}>
                  <TableCell>
                    {hasVariations && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => toggleExpand(product.sku)}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-2">
                      {product.sku}
                      {product.isParent && (
                        <Badge variant="secondary" className="text-xs">
                          Parent ({variations.length})
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{product.title}</div>
                      {product.description && (
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {product.description}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.brandName || product.brand}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    ${product.price?.toFixed(2) || '0.00'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge 
                      variant={product.quantity > 0 ? "default" : "secondary"}
                    >
                      {product.quantity || 0}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {product.quantity > (product.reorderPoint || 0) ? (
                      <Badge variant="default" className="bg-green-500">In Stock</Badge>
                    ) : product.quantity > 0 ? (
                      <Badge variant="default" className="bg-orange-500">Low Stock</Badge>
                    ) : (
                      <Badge variant="secondary">Out of Stock</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditProduct && onEditProduct(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(product.sku)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>

                {/* Child Variation Rows */}
                {hasVariations && isExpanded && variations.map((variation, index) => (
                  <TableRow 
                    key={variation.sku} 
                    className="bg-muted/50 border-l-4 border-l-primary/30"
                  >
                    <TableCell></TableCell>
                    <TableCell className="font-mono text-sm pl-8">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">└─</span>
                        {variation.sku}
                        <Badge variant="outline" className="text-xs">
                          {variation.variationType}: {variation.variationValue}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground pl-4">
                        Variant of: {product.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.brandName || product.brand}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      ${variation.price?.toFixed(2) || product.price?.toFixed(2) || '0.00'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge 
                        variant={variation.quantity && variation.quantity > 0 ? "default" : "secondary"}
                      >
                        {variation.quantity || 0}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {variation.quantity && variation.quantity > 0 ? (
                        <Badge variant="default" className="bg-green-500">In Stock</Badge>
                      ) : (
                        <Badge variant="secondary">Out of Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditProduct && onEditProduct(variation as any)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(variation.sku)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
