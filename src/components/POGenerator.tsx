import { useState, useEffect, useMemo } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { ArrowLeft, Package, Calendar, TrendingUp, Download, Plus, AlertTriangle } from "lucide-react";

interface POGeneratorProps {
  onBack: () => void;
}

interface ProductPOData {
  id: string;
  title: string;
  sku: string;
  currentStock: number;
  avgWeeklySales: number;
  weeksOfStock: number;
  recommendedOrder: number;
  leadTimeWeeks: number;
  supplier: string;
  unitCost: number;
  selected: boolean;
}

interface Supplier {
  id: string;
  name: string;
  leadTimeWeeks: number;
  shippingCost: number;
  minOrderValue: number;
  contact: string;
}

const mockSuppliers: Supplier[] = [
  { id: '1', name: 'Tech Solutions Inc', leadTimeWeeks: 9, shippingCost: 250, minOrderValue: 5000, contact: 'orders@techsolutions.com' },
  { id: '2', name: 'Global Electronics', leadTimeWeeks: 12, shippingCost: 400, minOrderValue: 10000, contact: 'procurement@globalelec.com' },
  { id: '3', name: 'Premium Products Co', leadTimeWeeks: 14, shippingCost: 300, minOrderValue: 7500, contact: 'sales@premiumproducts.com' },
  { id: '4', name: 'Fast Supply Chain', leadTimeWeeks: 10, shippingCost: 200, minOrderValue: 3000, contact: 'orders@fastsupply.com' }
];

const mockPOData: ProductPOData[] = [
  {
    id: '1',
    title: '65" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
    sku: 'SAMSQ65-4K',
    currentStock: 5,
    avgWeeklySales: 3,
    weeksOfStock: 1.7,
    recommendedOrder: 45,
    leadTimeWeeks: 12,
    supplier: 'Global Electronics',
    unitCost: 425.00,
    selected: true
  },
  {
    id: '2',
    title: 'Wireless Bluetooth Headphones Premium Sound Quality',
    sku: 'WBH-PREM-001',
    currentStock: 12,
    avgWeeklySales: 8,
    weeksOfStock: 1.5,
    recommendedOrder: 120,
    leadTimeWeeks: 9,
    supplier: 'Tech Solutions Inc',
    unitCost: 85.50,
    selected: true
  },
  {
    id: '3',
    title: 'Smartphone Case Protective Clear Cover iPhone 15 Pro',
    sku: 'SPC-IP15P-001',
    currentStock: 250,
    avgWeeklySales: 35,
    weeksOfStock: 7.1,
    recommendedOrder: 350,
    leadTimeWeeks: 10,
    supplier: 'Fast Supply Chain',
    unitCost: 4.25,
    selected: false
  },
  {
    id: '4',
    title: 'Gaming Mechanical Keyboard RGB Backlit Wireless',
    sku: 'GMK-RGB-W001',
    currentStock: 45,
    avgWeeklySales: 12,
    weeksOfStock: 3.8,
    recommendedOrder: 180,
    leadTimeWeeks: 14,
    supplier: 'Premium Products Co',
    unitCost: 58.75,
    selected: true
  },
  {
    id: '5',
    title: 'Fitness Tracker Smart Watch Health Monitor',
    sku: 'FTW-HM-001',
    currentStock: 0,
    avgWeeklySales: 15,
    weeksOfStock: 0,
    recommendedOrder: 200,
    leadTimeWeeks: 9,
    supplier: 'Tech Solutions Inc',
    unitCost: 42.30,
    selected: true
  }
];

export function POGenerator({ onBack }: POGeneratorProps) {
  const [products, setProducts] = useState<ProductPOData[]>(mockPOData);
  const [selectedSupplier, setSelectedSupplier] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [generatedPOs, setGeneratedPOs] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Calculate urgency levels
  const productsWithUrgency = products.map(product => ({
    ...product,
    urgency: product.weeksOfStock <= 2 ? 'critical' : 
             product.weeksOfStock <= 4 ? 'high' : 
             product.weeksOfStock <= 8 ? 'medium' : 'low'
  }));

  const filteredProducts = useMemo(() => 
    productsWithUrgency.filter(product => {
      const supplierMatch = selectedSupplier === 'all' || product.supplier === selectedSupplier;
      const urgencyMatch = urgencyFilter === 'all' || product.urgency === urgencyFilter;
      return supplierMatch && urgencyMatch;
    }),
    [productsWithUrgency, selectedSupplier, urgencyFilter]
  );

  const urgencyStats = useMemo(() => ({
    critical: filteredProducts.filter(p => p.urgency === 'critical').length,
    high: filteredProducts.filter(p => p.urgency === 'high').length,
    medium: filteredProducts.filter(p => p.urgency === 'medium').length,
    low: filteredProducts.filter(p => p.urgency === 'low').length,
  }), [filteredProducts]);

  const toggleProductSelection = (productId: string) => {
    setProducts(prev => prev.map(product => 
      product.id === productId ? { ...product, selected: !product.selected } : product
    ));
  };

  const updateRecommendedOrder = (productId: string, newQuantity: number) => {
    setProducts(prev => prev.map(product => 
      product.id === productId ? { ...product, recommendedOrder: newQuantity } : product
    ));
  };

  const generatePOs = () => {
    const selectedProducts = products.filter(p => p.selected);
    const posBySupplier = selectedProducts.reduce((acc, product) => {
      if (!acc[product.supplier]) {
        acc[product.supplier] = [];
      }
      acc[product.supplier].push(product);
      return acc;
    }, {} as Record<string, ProductPOData[]>);

    const pos = Object.entries(posBySupplier).map(([supplierName, products]) => {
      const supplier = mockSuppliers.find(s => s.name === supplierName);
      const totalValue = products.reduce((sum, p) => sum + (p.recommendedOrder * p.unitCost), 0);
      
      return {
        id: `PO-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        supplier: supplierName,
        supplierDetails: supplier,
        products,
        totalValue,
        estimatedDelivery: new Date(Date.now() + (supplier?.leadTimeWeeks || 12) * 7 * 24 * 60 * 60 * 1000),
        status: 'Draft'
      };
    });

    setGeneratedPOs(pos);
    setShowPreview(true);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    }
  };

  const exportPO = (po: any) => {
    const csvContent = [
      ['Purchase Order #', po.id],
      ['Supplier', po.supplier],
      ['Generated Date', new Date().toLocaleDateString()],
      ['Estimated Delivery', po.estimatedDelivery.toLocaleDateString()],
      [''],
      ['SKU', 'Product', 'Quantity', 'Unit Cost', 'Total'],
      ...po.products.map((p: ProductPOData) => [
        p.sku, p.title, p.recommendedOrder, `$${p.unitCost.toFixed(2)}`, `$${(p.recommendedOrder * p.unitCost).toFixed(2)}`
      ]),
      [''],
      ['Total Order Value', '', '', '', `$${po.totalValue.toFixed(2)}`]
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = products.filter(p => p.selected).length;
  const totalOrderValue = products.filter(p => p.selected).reduce((sum, p) => sum + (p.recommendedOrder * p.unitCost), 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Inventory
            </Button>
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Automated PO Generator</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline"
              disabled={selectedCount === 0}
              onClick={generatePOs}
            >
              <Plus className="mr-2 h-4 w-4" />
              Generate POs ({selectedCount} products)
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Filters and Summary */}
          <div className="col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Supplier</Label>
                  <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Suppliers</SelectItem>
                      {mockSuppliers.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.name}>
                          {supplier.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Urgency Level</Label>
                  <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="critical">Critical (≤2 weeks)</SelectItem>
                      <SelectItem value="high">High (2-4 weeks)</SelectItem>
                      <SelectItem value="medium">Medium (4-8 weeks)</SelectItem>
                      <SelectItem value="low">Low (&gt;8 weeks)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Selected Products:</span>
                  <span className="font-medium">{selectedCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Order Value:</span>
                  <span className="font-medium">${totalOrderValue.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">Critical:</span>
                    <span>{urgencyStats.critical}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-orange-600">High:</span>
                    <span>{urgencyStats.high}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-yellow-600">Medium:</span>
                    <span>{urgencyStats.medium}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Low:</span>
                    <span>{urgencyStats.low}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Product List */}
          <div className="col-span-9">
            <Card>
              <CardHeader>
                <CardTitle>Products Requiring Reorder</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Based on 9-14 week lead times and current sales velocity
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {filteredProducts.map((product) => (
                      <div key={product.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={product.selected}
                              onCheckedChange={() => toggleProductSelection(product.id)}
                            />
                            <div className="space-y-1">
                              <h4 className="font-medium">{product.title}</h4>
                              <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                              <p className="text-sm text-muted-foreground">Supplier: {product.supplier}</p>
                            </div>
                          </div>
                          <Badge className={getUrgencyColor(product.urgency)}>
                            {product.urgency}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-5 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Current Stock:</span>
                            <p className="font-medium">{product.currentStock}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Weekly Sales:</span>
                            <p className="font-medium">{product.avgWeeklySales}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Weeks of Stock:</span>
                            <p className="font-medium">{product.weeksOfStock}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Lead Time:</span>
                            <p className="font-medium">{product.leadTimeWeeks} weeks</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Unit Cost:</span>
                            <p className="font-medium">${product.unitCost.toFixed(2)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Label htmlFor={`qty-${product.id}`} className="text-sm">Recommended Order:</Label>
                            <Input
                              id={`qty-${product.id}`}
                              type="number"
                              value={product.recommendedOrder}
                              onChange={(e) => updateRecommendedOrder(product.id, parseInt(e.target.value) || 0)}
                              className="w-24 h-8"
                              min="0"
                            />
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Total: ${(product.recommendedOrder * product.unitCost).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* PO Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Generated Purchase Orders</DialogTitle>
            <DialogDescription>
              Review and download your generated purchase orders
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-6">
              {generatedPOs.map((po, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{po.id}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {po.supplier} • Delivery: {po.estimatedDelivery.toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => exportPO(po)}>
                        <Download className="mr-2 h-3 w-3" />
                        Export CSV
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {po.products.map((product: ProductPOData) => (
                        <div key={product.id} className="flex justify-between items-center py-2 border-b last:border-0">
                          <div>
                            <p className="font-medium">{product.title}</p>
                            <p className="text-sm text-muted-foreground">{product.sku}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">Qty: {product.recommendedOrder}</p>
                            <p className="text-sm text-muted-foreground">
                              ${(product.recommendedOrder * product.unitCost).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                      <div className="pt-3 flex justify-between items-center font-semibold">
                        <span>Total Order Value:</span>
                        <span>${po.totalValue.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}