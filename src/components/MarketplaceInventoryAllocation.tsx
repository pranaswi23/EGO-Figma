import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from './ui/select';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import { 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Package,
  ShoppingCart,
  Target,
  Zap,
  Lock,
  Unlock,
  Plus,
  Minus,
  RefreshCw,
  BarChart3,
  Percent,
  Shield,
  Link2,
  Database,
  Truck,
  Clock,
  DollarSign
} from 'lucide-react';
import { toast } from 'sonner';

interface AllocationRule {
  id: string;
  sku: string;
  productName: string;
  marketplace: string;
  allocationType: 'fixed' | 'percentage' | 'source-based';
  sourceMarketplace?: string; // For FBA MCF
  fixedQuantity?: number;
  percentage?: number;
  bufferType: 'fixed' | 'percentage';
  bufferAmount: number;
  minQuantity: number;
  maxQuantity?: number;
  priority: number; // 1 = highest
  enableMCF: boolean;
  mcfBlankBox: boolean; // Use blank/unbranded packaging
  mcfNonAmazonCarrier: boolean; // Use non-Amazon carrier (required for Walmart)
  autoSync: boolean;
  status: 'active' | 'paused' | 'insufficient-stock';
  createdAt: string;
  lastSync?: string;
}

interface MarketplaceStock {
  marketplace: string;
  totalStock: number;
  allocated: number;
  available: number;
  buffer: number;
  displayed: number;
  soldLast7Days: number;
  daysOfStock: number;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  totalStock: number;
  fbaStock: number;
  warehouseStock: number;
  allocated: number;
  available: number;
  marketplaceStocks: MarketplaceStock[];
}

export default function MarketplaceInventoryAllocation() {
  // Mock products with marketplace stock
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      sku: 'TG-LAPTOP-001',
      name: 'TechGadgets Pro Laptop 15"',
      totalStock: 500,
      fbaStock: 300,
      warehouseStock: 200,
      allocated: 350,
      available: 150,
      marketplaceStocks: [
        {
          marketplace: 'Amazon',
          totalStock: 300,
          allocated: 300,
          available: 300,
          buffer: 30,
          displayed: 270,
          soldLast7Days: 42,
          daysOfStock: 51
        },
        {
          marketplace: 'eBay',
          totalStock: 0,
          allocated: 150,
          available: 150,
          buffer: 15,
          displayed: 135,
          soldLast7Days: 28,
          daysOfStock: 38
        },
        {
          marketplace: 'Walmart',
          totalStock: 0,
          allocated: 100,
          available: 100,
          buffer: 10,
          displayed: 90,
          soldLast7Days: 15,
          daysOfStock: 47
        }
      ]
    },
    {
      id: '2',
      sku: 'TG-MOUSE-001',
      name: 'Wireless Gaming Mouse Pro',
      totalStock: 1200,
      fbaStock: 800,
      warehouseStock: 400,
      allocated: 1000,
      available: 200,
      marketplaceStocks: [
        {
          marketplace: 'Amazon',
          totalStock: 800,
          allocated: 800,
          available: 800,
          buffer: 80,
          displayed: 720,
          soldLast7Days: 156,
          daysOfStock: 36
        },
        {
          marketplace: 'eBay',
          totalStock: 0,
          allocated: 400,
          available: 400,
          buffer: 40,
          displayed: 360,
          soldLast7Days: 89,
          daysOfStock: 32
        },
        {
          marketplace: 'Walmart',
          totalStock: 0,
          allocated: 200,
          available: 200,
          buffer: 20,
          displayed: 180,
          soldLast7Days: 45,
          daysOfStock: 31
        }
      ]
    }
  ]);

  const [allocationRules, setAllocationRules] = useState<AllocationRule[]>([
    {
      id: '1',
      sku: 'TG-LAPTOP-001',
      productName: 'TechGadgets Pro Laptop 15"',
      marketplace: 'eBay',
      allocationType: 'percentage',
      sourceMarketplace: 'Amazon',
      percentage: 50,
      bufferType: 'percentage',
      bufferAmount: 10,
      minQuantity: 10,
      priority: 1,
      enableMCF: true,
      autoSync: true,
      status: 'active',
      createdAt: '2025-10-01'
    },
    {
      id: '2',
      sku: 'TG-LAPTOP-001',
      productName: 'TechGadgets Pro Laptop 15"',
      marketplace: 'Walmart',
      allocationType: 'percentage',
      sourceMarketplace: 'Amazon',
      percentage: 33,
      bufferType: 'fixed',
      bufferAmount: 10,
      minQuantity: 5,
      priority: 2,
      enableMCF: true,
      mcfBlankBox: true, // Walmart requires blank box
      mcfNonAmazonCarrier: true, // Walmart requires non-Amazon carrier
      autoSync: true,
      status: 'active',
      createdAt: '2025-10-02'
    },
    {
      id: '3',
      sku: 'TG-MOUSE-001',
      productName: 'Wireless Gaming Mouse Pro',
      marketplace: 'eBay',
      allocationType: 'percentage',
      sourceMarketplace: 'Amazon',
      percentage: 50,
      bufferType: 'percentage',
      bufferAmount: 10,
      minQuantity: 50,
      priority: 1,
      enableMCF: true,
      mcfBlankBox: true,
      mcfNonAmazonCarrier: false,
      autoSync: true,
      status: 'active',
      createdAt: '2025-10-01'
    }
  ]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAddRuleDialog, setShowAddRuleDialog] = useState(false);
  const [showEditRuleDialog, setShowEditRuleDialog] = useState(false);
  const [selectedRule, setSelectedRule] = useState<AllocationRule | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [filterMarketplace, setFilterMarketplace] = useState<string>('all');

  const marketplaces = ['Amazon', 'eBay', 'Walmart', 'Shopify', 'Etsy', 'TikTok'];

  const [newRule, setNewRule] = useState<Partial<AllocationRule>>({
    allocationType: 'percentage',
    bufferType: 'percentage',
    bufferAmount: 10,
    minQuantity: 0,
    priority: 1,
    enableMCF: true,
    mcfBlankBox: true,
    mcfNonAmazonCarrier: false,
    autoSync: true
  });

  const calculateAllocatedQuantity = (rule: AllocationRule, product: Product) => {
    if (rule.allocationType === 'fixed') {
      return rule.fixedQuantity || 0;
    } else if (rule.allocationType === 'percentage' && rule.sourceMarketplace) {
      const sourceStock = product.marketplaceStocks.find(m => m.marketplace === rule.sourceMarketplace);
      if (sourceStock) {
        const baseQty = Math.floor(sourceStock.displayed * (rule.percentage || 0) / 100);
        return Math.max(baseQty, rule.minQuantity);
      }
    }
    return 0;
  };

  const calculateBuffer = (rule: AllocationRule, allocatedQty: number) => {
    if (rule.bufferType === 'fixed') {
      return rule.bufferAmount;
    } else {
      return Math.floor(allocatedQty * rule.bufferAmount / 100);
    }
  };

  const calculateDisplayedQuantity = (allocatedQty: number, buffer: number) => {
    return Math.max(0, allocatedQty - buffer);
  };

  const handleAddRule = () => {
    if (!newRule.sku || !newRule.marketplace || !newRule.allocationType) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Walmart-specific validation
    if (newRule.marketplace === 'Walmart' && newRule.enableMCF) {
      if (!newRule.mcfBlankBox || !newRule.mcfNonAmazonCarrier) {
        toast.error('Walmart MCF requires both Blank Box and Non-Amazon Carrier options');
        return;
      }
    }

    const product = products.find(p => p.sku === newRule.sku);
    if (!product) {
      toast.error('Product not found');
      return;
    }

    const rule: AllocationRule = {
      id: Date.now().toString(),
      sku: newRule.sku,
      productName: product.name,
      marketplace: newRule.marketplace!,
      allocationType: newRule.allocationType!,
      sourceMarketplace: newRule.sourceMarketplace,
      fixedQuantity: newRule.fixedQuantity,
      percentage: newRule.percentage,
      bufferType: newRule.bufferType!,
      bufferAmount: newRule.bufferAmount!,
      minQuantity: newRule.minQuantity!,
      maxQuantity: newRule.maxQuantity,
      priority: newRule.priority!,
      enableMCF: newRule.enableMCF!,
      mcfBlankBox: newRule.mcfBlankBox ?? true,
      mcfNonAmazonCarrier: newRule.mcfNonAmazonCarrier ?? false,
      autoSync: newRule.autoSync!,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setAllocationRules([...allocationRules, rule]);
    setShowAddRuleDialog(false);
    toast.success(`Allocation rule created for ${newRule.marketplace}`);
  };

  const handleSyncAll = () => {
    toast.loading('Syncing inventory across all marketplaces...', { id: 'sync' });
    setTimeout(() => {
      toast.success('All marketplaces synced successfully!', { id: 'sync' });
    }, 2000);
  };

  const getStatusBadge = (status: string) => {
    const config = {
      'active': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', icon: CheckCircle2, label: 'Active' },
      'paused': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', icon: Clock, label: 'Paused' },
      'insufficient-stock': { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300', icon: AlertTriangle, label: 'Insufficient Stock' }
    }[status] || { color: 'bg-gray-100 text-gray-800', icon: Info, label: status };

    const Icon = config.icon;
    return (
      <Badge variant="outline" className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getStockHealthBadge = (daysOfStock: number) => {
    if (daysOfStock < 14) {
      return <Badge variant="outline" className="bg-red-100 text-red-800"><AlertTriangle className="h-3 w-3 mr-1" />Low Stock</Badge>;
    } else if (daysOfStock < 30) {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Medium</Badge>;
    } else {
      return <Badge variant="outline" className="bg-green-100 text-green-800"><CheckCircle2 className="h-3 w-3 mr-1" />Healthy</Badge>;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2">
            <Target className="h-8 w-8" />
            Marketplace Inventory Allocation
          </h1>
          <p className="text-muted-foreground">
            Virtual allocation, FBA MCF, percentage-based distribution, and cross-marketplace sync
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSyncAll}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync All
          </Button>
          <Button onClick={() => setShowAddRuleDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Allocation Rule
          </Button>
        </div>
      </div>

      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Smart Virtual Allocation</AlertTitle>
        <AlertDescription>
          Allocate inventory to marketplaces using fixed quantities, percentages of source stock (e.g., 50% of Amazon FBA), or source-based allocation. 
          Set buffers for safety stock, enable MCF for automatic fulfillment, and sync inventory in real-time across all channels.
        </AlertDescription>
      </Alert>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="h-4 w-4" />
              Total Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="font-bold">
                {products.reduce((sum, p) => sum + p.totalStock, 0).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                {products.reduce((sum, p) => sum + p.fbaStock, 0).toLocaleString()} FBA • {' '}
                {products.reduce((sum, p) => sum + p.warehouseStock, 0).toLocaleString()} Warehouse
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="h-4 w-4" />
              Allocated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="font-bold">
                {products.reduce((sum, p) => sum + p.allocated, 0).toLocaleString()}
              </p>
              <Progress 
                value={(products.reduce((sum, p) => sum + p.allocated, 0) / products.reduce((sum, p) => sum + p.totalStock, 0)) * 100} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Available
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="font-bold">
                {products.reduce((sum, p) => sum + p.available, 0).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                Unallocated inventory
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Active Rules
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="font-bold">
                {allocationRules.filter(r => r.status === 'active').length}
              </p>
              <p className="text-xs text-muted-foreground">
                {allocationRules.filter(r => r.enableMCF).length} with MCF enabled
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Products & Allocation</CardTitle>
            <Select value={filterMarketplace} onValueChange={setFilterMarketplace}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Marketplaces</SelectItem>
                {marketplaces.map(mp => (
                  <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {products.map(product => {
            const productRules = allocationRules.filter(r => r.sku === product.sku);
            
            return (
              <Card key={product.id} className="border-2">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{product.name}</CardTitle>
                      <CardDescription>SKU: {product.sku}</CardDescription>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        setNewRule({ ...newRule, sku: product.sku });
                        setShowAddRuleDialog(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Rule
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Stock Overview */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 bg-muted rounded-lg">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Stock</p>
                      <p className="font-bold">{product.totalStock.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">FBA Stock</p>
                      <p className="font-bold text-blue-600">{product.fbaStock.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Warehouse</p>
                      <p className="font-bold">{product.warehouseStock.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Allocated</p>
                      <p className="font-bold text-green-600">{product.allocated.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Available</p>
                      <p className="font-bold text-orange-600">{product.available.toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Marketplace Allocation */}
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Marketplace Allocation
                    </h4>
                    
                    {product.marketplaceStocks.map(mpStock => {
                      const rule = productRules.find(r => r.marketplace === mpStock.marketplace);
                      
                      return (
                        <div key={mpStock.marketplace} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <h5 className="font-medium">{mpStock.marketplace}</h5>
                              {rule && getStatusBadge(rule.status)}
                              {rule?.enableMCF && (
                                <Badge variant="outline" className="bg-blue-100 text-blue-800">
                                  <Truck className="h-3 w-3 mr-1" />
                                  MCF
                                </Badge>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {rule && (
                                <>
                                  <Button size="sm" variant="ghost" onClick={() => {
                                    setSelectedRule(rule);
                                    setShowEditRuleDialog(true);
                                  }}>
                                    <Settings className="h-4 w-4" />
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="ghost"
                                    onClick={() => {
                                      setAllocationRules(allocationRules.filter(r => r.id !== rule.id));
                                      toast.success('Rule deleted');
                                    }}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-sm">
                            <div>
                              <p className="text-xs text-muted-foreground">Allocated</p>
                              <p className="font-medium">{mpStock.allocated.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Buffer</p>
                              <p className="font-medium text-orange-600">{mpStock.buffer.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Displayed</p>
                              <p className="font-medium text-green-600">{mpStock.displayed.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Sold (7d)</p>
                              <p className="font-medium">{mpStock.soldLast7Days.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Days of Stock</p>
                              <p className="font-medium">{mpStock.daysOfStock.toFixed(0)} days</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Health</p>
                              {getStockHealthBadge(mpStock.daysOfStock)}
                            </div>
                          </div>

                          {rule && (
                            <div className="mt-3 pt-3 border-t">
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Target className="h-3 w-3" />
                                  {rule.allocationType === 'percentage' 
                                    ? `${rule.percentage}% of ${rule.sourceMarketplace}`
                                    : `Fixed: ${rule.fixedQuantity}`
                                  }
                                </span>
                                <span className="flex items-center gap-1">
                                  <Shield className="h-3 w-3" />
                                  Buffer: {rule.bufferType === 'percentage' ? `${rule.bufferAmount}%` : rule.bufferAmount}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Lock className="h-3 w-3" />
                                  Min: {rule.minQuantity}
                                </span>
                                {rule.autoSync && (
                                  <span className="flex items-center gap-1">
                                    <RefreshCw className="h-3 w-3" />
                                    Auto-sync
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {!rule && (
                            <div className="mt-3 pt-3 border-t">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="w-full"
                                onClick={() => {
                                  setNewRule({ 
                                    ...newRule, 
                                    sku: product.sku,
                                    marketplace: mpStock.marketplace 
                                  });
                                  setShowAddRuleDialog(true);
                                }}
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Allocation Rule for {mpStock.marketplace}
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </CardContent>
      </Card>

      {/* Add Rule Dialog */}
      <Dialog open={showAddRuleDialog} onOpenChange={setShowAddRuleDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Allocation Rule</DialogTitle>
            <DialogDescription>
              Set up virtual inventory allocation for a marketplace with percentage-based distribution and buffer settings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Example:</strong> Show 50% of Amazon FBA stock on eBay with 10% buffer. 
                If Amazon shows 100 units, eBay will display 45 units (50% - 10% buffer).
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Product SKU *</Label>
                <Select 
                  value={newRule.sku} 
                  onValueChange={(value) => setNewRule({ ...newRule, sku: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={p.sku}>
                        {p.sku} - {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Target Marketplace *</Label>
                <Select 
                  value={newRule.marketplace} 
                  onValueChange={(value) => {
                    // Auto-enable MCF options for Walmart
                    if (value === 'Walmart') {
                      setNewRule({ 
                        ...newRule, 
                        marketplace: value,
                        mcfBlankBox: true,
                        mcfNonAmazonCarrier: true
                      });
                    } else {
                      setNewRule({ ...newRule, marketplace: value });
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select marketplace" />
                  </SelectTrigger>
                  <SelectContent>
                    {marketplaces.map(mp => (
                      <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div>
              <Label>Allocation Type *</Label>
              <Select 
                value={newRule.allocationType} 
                onValueChange={(value: any) => setNewRule({ ...newRule, allocationType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">
                    <div className="flex items-center gap-2">
                      <Percent className="h-4 w-4" />
                      <div>
                        <p>Percentage of Source</p>
                        <p className="text-xs text-muted-foreground">e.g., 50% of Amazon FBA</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="fixed">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      <div>
                        <p>Fixed Quantity</p>
                        <p className="text-xs text-muted-foreground">Show exact number</p>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newRule.allocationType === 'percentage' && (
              <>
                <div>
                  <Label>Source Marketplace *</Label>
                  <Select 
                    value={newRule.sourceMarketplace} 
                    onValueChange={(value) => setNewRule({ ...newRule, sourceMarketplace: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {marketplaces.map(mp => (
                        <SelectItem key={mp} value={mp}>{mp}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Calculate allocation as percentage of this marketplace's stock
                  </p>
                </div>

                <div>
                  <Label>Percentage *</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      min="1"
                      max="100"
                      value={newRule.percentage || ''} 
                      onChange={(e) => setNewRule({ ...newRule, percentage: parseInt(e.target.value) })}
                      placeholder="50"
                    />
                    <span>%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Show this percentage of source marketplace stock
                  </p>
                </div>
              </>
            )}

            {newRule.allocationType === 'fixed' && (
              <div>
                <Label>Fixed Quantity *</Label>
                <Input 
                  type="number" 
                  min="0"
                  value={newRule.fixedQuantity || ''} 
                  onChange={(e) => setNewRule({ ...newRule, fixedQuantity: parseInt(e.target.value) })}
                  placeholder="100"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Show this exact quantity on the marketplace
                </p>
              </div>
            )}

            <Separator />

            <div>
              <Label>Buffer Type *</Label>
              <Select 
                value={newRule.bufferType} 
                onValueChange={(value: any) => setNewRule({ ...newRule, bufferType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage Buffer</SelectItem>
                  <SelectItem value="fixed">Fixed Buffer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Buffer Amount *</Label>
              <div className="flex items-center gap-2">
                <Input 
                  type="number" 
                  min="0"
                  value={newRule.bufferAmount || ''} 
                  onChange={(e) => setNewRule({ ...newRule, bufferAmount: parseInt(e.target.value) })}
                  placeholder={newRule.bufferType === 'percentage' ? '10' : '20'}
                />
                {newRule.bufferType === 'percentage' && <span>%</span>}
                {newRule.bufferType === 'fixed' && <span>units</span>}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Safety stock reserved from displayed quantity
              </p>
            </div>

            <div>
              <Label>Minimum Quantity</Label>
              <Input 
                type="number" 
                min="0"
                value={newRule.minQuantity || ''} 
                onChange={(e) => setNewRule({ ...newRule, minQuantity: parseInt(e.target.value) })}
                placeholder="0"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Never show less than this quantity
              </p>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable Multi-Channel Fulfillment (MCF)</Label>
                  <p className="text-xs text-muted-foreground">
                    Use Amazon FBA to fulfill orders from this marketplace
                  </p>
                </div>
                <Switch 
                  checked={newRule.enableMCF}
                  onCheckedChange={(checked) => setNewRule({ ...newRule, enableMCF: checked })}
                />
              </div>

              {newRule.enableMCF && (
                <>
                  <Alert>
                    <Truck className="h-4 w-4" />
                    <AlertTitle>MCF Shipping Options</AlertTitle>
                    <AlertDescription>
                      Configure how Amazon fulfills orders from this marketplace
                    </AlertDescription>
                  </Alert>

                  <div className="flex items-center justify-between pl-4 py-2 bg-muted/50 rounded">
                    <div>
                      <Label>Blank Box (Unbranded Packaging)</Label>
                      <p className="text-xs text-muted-foreground">
                        Ship in blank box without Amazon branding (+$0.00)
                      </p>
                    </div>
                    <Switch 
                      checked={newRule.mcfBlankBox}
                      onCheckedChange={(checked) => {
                        setNewRule({ ...newRule, mcfBlankBox: checked });
                        // Auto-enable for Walmart
                        if (newRule.marketplace === 'Walmart' && !checked) {
                          toast.warning('Walmart requires blank box packaging for MCF');
                        }
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between pl-4 py-2 bg-muted/50 rounded">
                    <div>
                      <Label>Non-Amazon Carrier</Label>
                      <p className="text-xs text-muted-foreground">
                        Use FedEx/UPS instead of Amazon Logistics (+$0.00)
                      </p>
                    </div>
                    <Switch 
                      checked={newRule.mcfNonAmazonCarrier}
                      onCheckedChange={(checked) => {
                        setNewRule({ ...newRule, mcfNonAmazonCarrier: checked });
                        // Auto-enable for Walmart
                        if (newRule.marketplace === 'Walmart' && !checked) {
                          toast.warning('Walmart requires non-Amazon carrier for MCF');
                        }
                      }}
                    />
                  </div>

                  {newRule.marketplace === 'Walmart' && (
                    <Alert className="border-orange-500 bg-orange-50">
                      <AlertTriangle className="h-4 w-4 text-orange-600" />
                      <AlertTitle className="text-orange-600">Walmart Requirements</AlertTitle>
                      <AlertDescription className="text-orange-600">
                        <strong>Both Blank Box and Non-Amazon Carrier must be enabled for Walmart MCF orders.</strong> 
                        Walmart prohibits Amazon branding and packaging.
                      </AlertDescription>
                    </Alert>
                  )}
                </>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Sync Inventory</Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically sync quantity when source changes
                  </p>
                </div>
                <Switch 
                  checked={newRule.autoSync}
                  onCheckedChange={(checked) => setNewRule({ ...newRule, autoSync: checked })}
                />
              </div>
            </div>

            <div>
              <Label>Priority</Label>
              <Select 
                value={newRule.priority?.toString()} 
                onValueChange={(value) => setNewRule({ ...newRule, priority: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 - Highest</SelectItem>
                  <SelectItem value="2">2 - High</SelectItem>
                  <SelectItem value="3">3 - Medium</SelectItem>
                  <SelectItem value="4">4 - Low</SelectItem>
                  <SelectItem value="5">5 - Lowest</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                When allocating limited stock, higher priority rules get stock first
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddRuleDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddRule}>
              <Plus className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
