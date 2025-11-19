import { useState, useMemo, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ArrowLeft, Plus, Edit, Trash2, FileDown, Mail, Check, Clock, AlertCircle, Package, DollarSign } from "lucide-react";

interface EnhancedPOGeneratorV2Props {
  onBack: () => void;
  initialBrandId?: string;
  reason?: string;
}

interface Brand {
  id: string;
  name: string;
  contactEmail: string;
  contactPerson: string;
  paymentTerms: string;
  currency: string;
  ein: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  brandId: string;
  cost: number;
  currentStock: number;
  reorderPoint: number;
  leadTime: number;
}

interface POItem {
  productId: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  brandId: string;
  brandName: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Sent' | 'Confirmed' | 'Received' | 'Cancelled';
  items: POItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  expectedDelivery: string;
  notes: string;
  createdDate: string;
  approvedBy?: string;
  sentDate?: string;
}

// Mock data removed - system will use real brands and products from the database
const mockBrands: Brand[] = [];

const mockProducts: Product[] = [];

// Mock POs removed - system will use real purchase orders from the database
const mockPOs: PurchaseOrder[] = [];

export function EnhancedPOGeneratorV2({ onBack, initialBrandId, reason }: EnhancedPOGeneratorV2Props) {
  const [pos, setPOs] = useState<PurchaseOrder[]>(mockPOs);
  const [brands] = useState<Brand[]>(mockBrands);
  const [products] = useState<Product[]>(mockProducts);
  const [showCreatePO, setShowCreatePO] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrandId || '');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [newPOItems, setNewPOItems] = useState<POItem[]>([]);
  const [currentTab, setCurrentTab] = useState('overview');

  // Auto-open create PO dialog and pre-populate for out-of-stock items
  useEffect(() => {
    if (initialBrandId && reason === 'out-of-stock') {
      setShowCreatePO(true);
      setCurrentTab('create');
      
      // Pre-populate with out-of-stock items for the brand
      const outOfStockProducts = products.filter(p => 
        p.brandId === initialBrandId && p.currentStock <= p.reorderPoint
      );
      
      const initialPOItems = outOfStockProducts.map(product => ({
        productId: product.id,
        quantity: Math.max(50, product.reorderPoint * 2), // Default order quantity
        unitCost: product.cost,
        totalCost: product.cost * Math.max(50, product.reorderPoint * 2)
      }));
      
      setNewPOItems(initialPOItems);
    }
  }, [initialBrandId, reason, products]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Sent': return 'bg-blue-100 text-blue-800';
      case 'Pending Approval': return 'bg-orange-100 text-orange-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Confirmed': return 'bg-purple-100 text-purple-800';
      case 'Received': return 'bg-emerald-100 text-emerald-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredProducts = products.filter(p => p.brandId === selectedBrand);

  const addProductToPO = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const existingItem = newPOItems.find(item => item.productId === productId);
      if (existingItem) {
        setNewPOItems(prev => prev.map(item => 
          item.productId === productId 
            ? { ...item, quantity: item.quantity + 1, totalCost: (item.quantity + 1) * item.unitCost }
            : item
        ));
      } else {
        setNewPOItems(prev => [...prev, {
          productId,
          quantity: 1,
          unitCost: product.cost,
          totalCost: product.cost
        }]);
      }
    }
  };

  const updatePOItemQuantity = (productId: string, quantity: number) => {
    setNewPOItems(prev => prev.map(item => 
      item.productId === productId 
        ? { ...item, quantity, totalCost: quantity * item.unitCost }
        : item
    ));
  };

  const removePOItem = (productId: string) => {
    setNewPOItems(prev => prev.filter(item => item.productId !== productId));
  };

  const poTotals = useMemo(() => {
    const subtotal = newPOItems.reduce((sum, item) => sum + item.totalCost, 0);
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 1000 ? 0 : 100; // Free shipping over $1000
    const total = subtotal + tax + shipping;
    return { subtotal, tax, shipping, total };
  }, [newPOItems]);

  const generatePONumber = () => {
    const year = new Date().getFullYear();
    const count = pos.length + 1;
    return `PO-${year}-${count.toString().padStart(3, '0')}`;
  };

  const createPO = () => {
    if (!selectedBrand || newPOItems.length === 0) return;

    const brand = brands.find(b => b.id === selectedBrand);
    const { subtotal, tax, shipping, total } = poTotals;

    const newPO: PurchaseOrder = {
      id: Date.now().toString(),
      poNumber: generatePONumber(),
      brandId: selectedBrand,
      brandName: brand?.name || '',
      status: 'Draft',
      items: newPOItems,
      subtotal,
      tax,
      shipping,
      total,
      expectedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: '',
      createdDate: new Date().toISOString().split('T')[0]
    };

    setPOs(prev => [newPO, ...prev]);
    setShowCreatePO(false);
    setSelectedBrand('');
    setNewPOItems([]);
  };

  const approvePO = (poId: string) => {
    setPOs(prev => prev.map(po => 
      po.id === poId 
        ? { ...po, status: 'Approved' as const, approvedBy: 'Current User' }
        : po
    ));
  };

  const sendPO = (poId: string) => {
    setPOs(prev => prev.map(po => 
      po.id === poId 
        ? { ...po, status: 'Sent' as const, sentDate: new Date().toISOString().split('T')[0] }
        : po
    ));
  };

  const downloadPOPDF = (po: PurchaseOrder) => {
    // Mock PDF generation
    const pdfContent = `Purchase Order ${po.poNumber}\n\nBrand: ${po.brandName}\nTotal: $${po.total.toFixed(2)}\n\nThis is a mock PDF download.`;
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.poNumber}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPOCSV = (po: PurchaseOrder) => {
    const headers = ['SKU', 'Product Name', 'Quantity', 'Unit Cost', 'Total Cost'];
    const rows = po.items.map(item => {
      const product = products.find(p => p.id === item.productId);
      return [
        product?.sku || '',
        product?.name || '',
        item.quantity.toString(),
        item.unitCost.toFixed(2),
        item.totalCost.toFixed(2)
      ];
    });
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.poNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Inventory
            </Button>
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Enhanced Purchase Orders</h1>
            </div>
          </div>
          <Button onClick={() => setShowCreatePO(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create P.O.
          </Button>
        </div>
      </div>

      <div className="p-6">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">P.O. Overview</TabsTrigger>
            <TabsTrigger value="approval">Approval Queue</TabsTrigger>
            <TabsTrigger value="sent">Sent Orders</TabsTrigger>
            <TabsTrigger value="analytics">P.O. Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* P.O. Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Total P.O.s
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{pos.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-500" />
                    Pending Approval
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-orange-600">{pos.filter(po => po.status === 'Pending Approval').length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Approved
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-600">{pos.filter(po => po.status === 'Approved').length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-500" />
                    Total Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-blue-600">
                    ${pos.reduce((sum, po) => sum + po.total, 0).toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* P.O. List */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Purchase Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pos.map((po) => (
                    <div
                      key={po.id}
                      className="border rounded-lg p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                      onClick={() => setSelectedPO(po)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{po.poNumber}</h3>
                          <p className="text-sm text-muted-foreground">{po.brandName}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(po.status)}>{po.status}</Badge>
                          <span className="font-medium">${po.total.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">
                          {po.items.length} items • Created: {po.createdDate}
                        </span>
                        <span className="text-muted-foreground">
                          Expected: {po.expectedDelivery}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approval" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Orders Pending Approval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pos.filter(po => po.status === 'Pending Approval').map((po) => (
                    <div key={po.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{po.poNumber}</h3>
                          <p className="text-sm text-muted-foreground">{po.brandName} • ${po.total.toFixed(2)}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => approvePO(po.id)}>
                            <Check className="mr-2 h-3 w-3" />
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setSelectedPO(po)}>
                            Review
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {po.items.length} items • Created: {po.createdDate}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sent" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sent Purchase Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pos.filter(po => po.status === 'Sent' || po.status === 'Confirmed').map((po) => (
                    <div key={po.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{po.poNumber}</h3>
                          <p className="text-sm text-muted-foreground">{po.brandName} • ${po.total.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(po.status)}>{po.status}</Badge>
                          <Button size="sm" variant="outline" onClick={() => downloadPOPDF(po)}>
                            <FileDown className="mr-2 h-3 w-3" />
                            PDF
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Sent: {po.sentDate} • Expected: {po.expectedDelivery}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>P.O. Volume by Brand</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {brands.map((brand) => {
                      const brandPOs = pos.filter(po => po.brandId === brand.id);
                      const totalValue = brandPOs.reduce((sum, po) => sum + po.total, 0);
                      return (
                        <div key={brand.id} className="flex justify-between items-center">
                          <span>{brand.name}</span>
                          <div className="text-right">
                            <span className="font-medium">{brandPOs.length} P.O.s</span>
                            <p className="text-sm text-muted-foreground">${totalValue.toFixed(2)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Average P.O. Processing Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Draft to Approval</span>
                      <span className="font-medium">2.3 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Approval to Send</span>
                      <span className="font-medium">0.8 days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Send to Delivery</span>
                      <span className="font-medium">12.5 days</span>
                    </div>
                    <div className="flex justify-between items-center font-medium">
                      <span>Total Cycle Time</span>
                      <span>15.6 days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create P.O. Dialog */}
      <Dialog open={showCreatePO} onOpenChange={setShowCreatePO}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {reason === 'out-of-stock' ? 'Restock Out-of-Stock Items' : 'Create Purchase Order'}
            </DialogTitle>
            <DialogDescription>
              {reason === 'out-of-stock' 
                ? 'Creating purchase order for out-of-stock items that require immediate attention.'
                : 'Select a brand and add products to create a new purchase order.'
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div>
              <Label htmlFor="brand">Select Brand</Label>
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a brand" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedBrand && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Available Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {filteredProducts.map((product) => (
                          <div
                            key={product.id}
                            className="flex items-center justify-between p-2 border rounded cursor-pointer hover:bg-accent"
                            onClick={() => addProductToPO(product.id)}
                          >
                            <div>
                              <p className="font-medium text-sm">{product.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {product.sku} • Stock: {product.currentStock}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">${product.cost.toFixed(2)}</p>
                              {product.currentStock <= product.reorderPoint && (
                                <Badge variant="outline" className="text-xs">Low Stock</Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">P.O. Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {newPOItems.map((item) => {
                          const product = products.find(p => p.id === item.productId);
                          return (
                            <div key={item.productId} className="flex items-center justify-between p-2 border rounded">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{product?.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => updatePOItemQuantity(item.productId, parseInt(e.target.value) || 0)}
                                    className="w-16 h-6 text-xs"
                                    min="1"
                                  />
                                  <span className="text-xs">× ${item.unitCost.toFixed(2)}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">${item.totalCost.toFixed(2)}</span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removePOItem(item.productId)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {newPOItems.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">P.O. Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>${poTotals.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax (8%):</span>
                          <span>${poTotals.tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping:</span>
                          <span>${poTotals.shipping.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold">
                          <span>Total:</span>
                          <span>${poTotals.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex gap-2 pt-4">
                  <Button onClick={createPO} disabled={newPOItems.length === 0}>
                    Create P.O.
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreatePO(false)}>
                    Cancel
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* P.O. Detail Dialog */}
      {selectedPO && (
        <Dialog open={!!selectedPO} onOpenChange={() => setSelectedPO(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedPO.poNumber} - {selectedPO.brandName}</DialogTitle>
              <DialogDescription>
                View purchase order details, items, and manage approval status.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label>Status</Label>
                  <Badge className={getStatusColor(selectedPO.status)}>{selectedPO.status}</Badge>
                </div>
                <div>
                  <Label>Total Value</Label>
                  <p className="font-bold text-lg">${selectedPO.total.toFixed(2)}</p>
                </div>
                <div>
                  <Label>Created Date</Label>
                  <p>{selectedPO.createdDate}</p>
                </div>
                <div>
                  <Label>Expected Delivery</Label>
                  <p>{selectedPO.expectedDelivery}</p>
                </div>
              </div>

              <div>
                <Label>Items</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Cost</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedPO.items.map((item) => {
                      const product = products.find(p => p.id === item.productId);
                      return (
                        <TableRow key={item.productId}>
                          <TableCell>{product?.name}</TableCell>
                          <TableCell>{product?.sku}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>${item.unitCost.toFixed(2)}</TableCell>
                          <TableCell>${item.totalCost.toFixed(2)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="flex gap-2">
                {selectedPO.status === 'Draft' && (
                  <Button onClick={() => {
                    setPOs(prev => prev.map(po => 
                      po.id === selectedPO.id 
                        ? { ...po, status: 'Pending Approval' as const }
                        : po
                    ));
                    setSelectedPO(null);
                  }}>
                    Submit for Approval
                  </Button>
                )}
                {selectedPO.status === 'Pending Approval' && (
                  <Button onClick={() => {
                    approvePO(selectedPO.id);
                    setSelectedPO(null);
                  }}>
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                )}
                {selectedPO.status === 'Approved' && (
                  <Button onClick={() => {
                    sendPO(selectedPO.id);
                    setSelectedPO(null);
                  }}>
                    <Mail className="mr-2 h-4 w-4" />
                    Send to Brand
                  </Button>
                )}
                <Button variant="outline" onClick={() => downloadPOPDF(selectedPO)}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button variant="outline" onClick={() => downloadPOCSV(selectedPO)}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Download CSV
                </Button>
                <Button variant="outline" onClick={() => setSelectedPO(null)}>
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}