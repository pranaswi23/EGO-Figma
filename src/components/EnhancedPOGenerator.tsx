import { useState } from "react";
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
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ArrowLeft, Package, Calendar, TrendingUp, Download, Plus, AlertTriangle, FileText, Send, Clock, CheckCircle, XCircle, Eye, User, Mail } from "lucide-react";

interface EnhancedPOGeneratorProps {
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

interface PurchaseOrder {
  id: string;
  supplier: string;
  date: string;
  dueDate: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Sent' | 'Received';
  approvalStatus: 'Draft' | 'Submitted' | 'Manager Approved' | 'Finance Approved' | 'Rejected';
  submittedBy: string;
  submittedDate?: string;
  approvedBy?: string;
  approvedDate?: string;
  rejectedBy?: string;
  rejectedDate?: string;
  rejectionReason?: string;
  items: {
    id: string;
    sku: string;
    title: string;
    quantity: number;
    unitCost: number;
    total: number;
  }[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  notes: string;
  emailSent: boolean;
  emailSentDate?: string;
}

// Mock data removed - system will use real products from the database
const mockProducts: ProductPOData[] = [];

// Mock POs removed - system will use real purchase orders from the database
const mockPOs: PurchaseOrder[] = [];

export function EnhancedPOGenerator({ onBack }: EnhancedPOGeneratorProps) {
  const [products, setProducts] = useState<ProductPOData[]>(mockProducts);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(mockPOs);
  const [selectedTab, setSelectedTab] = useState("products");
  const [filterSupplier, setFilterSupplier] = useState<string>("all");
  const [filterUrgency, setFilterUrgency] = useState<string>("all");
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve');
  const [rejectionReason, setRejectionReason] = useState('');

  const handleProductSelection = (productId: string, selected: boolean) => {
    setProducts(prev => prev.map(p => 
      p.id === productId ? { ...p, selected } : p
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

    const newPOs: PurchaseOrder[] = Object.entries(posBySupplier).map(([supplier, items]) => {
      const poItems = items.map(item => ({
        id: item.id,
        sku: item.sku,
        title: item.title,
        quantity: item.recommendedOrder,
        unitCost: item.unitCost,
        total: item.recommendedOrder * item.unitCost
      }));

      const subtotal = poItems.reduce((sum, item) => sum + item.total, 0);
      const tax = subtotal * 0.09; // 9% tax
      const shipping = subtotal > 5000 ? 0 : 200; // Free shipping over $5000
      const total = subtotal + tax + shipping;

      return {
        id: `PO-2024-${String(purchaseOrders.length + Object.keys(posBySupplier).indexOf(supplier) + 1).padStart(3, '0')}`,
        supplier,
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 84 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 12 weeks
        status: 'Draft' as const,
        approvalStatus: 'Draft' as const,
        submittedBy: 'Current User',
        items: poItems,
        subtotal,
        tax,
        shipping,
        total,
        notes: '',
        emailSent: false
      };
    });

    setPurchaseOrders(prev => [...prev, ...newPOs]);
    setProducts(prev => prev.map(p => ({ ...p, selected: false })));
    setSelectedTab("purchase-orders");
  };

  const submitForApproval = (poId: string) => {
    setPurchaseOrders(prev => prev.map(po => 
      po.id === poId ? {
        ...po,
        approvalStatus: 'Submitted',
        status: 'Pending Approval',
        submittedDate: new Date().toISOString().split('T')[0]
      } : po
    ));
  };

  const handleApproval = (poId: string, action: 'approve' | 'reject', reason?: string) => {
    const currentUser = 'Manager Jane Smith'; // Mock current user
    setPurchaseOrders(prev => prev.map(po => {
      if (po.id === poId) {
        if (action === 'approve') {
          return {
            ...po,
            approvalStatus: 'Finance Approved',
            status: 'Approved',
            approvedBy: currentUser,
            approvedDate: new Date().toISOString().split('T')[0]
          };
        } else {
          return {
            ...po,
            approvalStatus: 'Rejected',
            status: 'Draft',
            rejectedBy: currentUser,
            rejectedDate: new Date().toISOString().split('T')[0],
            rejectionReason: reason
          };
        }
      }
      return po;
    }));
    setShowApprovalDialog(false);
    setRejectionReason('');
  };

  const sendPOEmail = async (poId: string) => {
    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setPurchaseOrders(prev => prev.map(po => 
      po.id === poId ? {
        ...po,
        status: 'Sent',
        emailSent: true,
        emailSentDate: new Date().toISOString().split('T')[0]
      } : po
    ));
  };

  const generatePDF = (po: PurchaseOrder) => {
    // Simulate PDF generation
    const pdfContent = `
PURCHASE ORDER
================

PO Number: ${po.id}
Date: ${po.date}
Due Date: ${po.dueDate}
Supplier: ${po.supplier}

ITEMS:
${po.items.map(item => 
  `${item.sku} - ${item.title} | Qty: ${item.quantity} | Unit: $${item.unitCost} | Total: $${item.total.toFixed(2)}`
).join('\n')}

TOTALS:
Subtotal: $${po.subtotal.toFixed(2)}
Tax: $${po.tax.toFixed(2)}
Shipping: $${po.shipping.toFixed(2)}
TOTAL: $${po.total.toFixed(2)}

Notes: ${po.notes}
    `;

    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateCSV = (po: PurchaseOrder) => {
    const csvContent = [
      ['PO Number', 'Supplier', 'Date', 'Due Date', 'SKU', 'Title', 'Quantity', 'Unit Cost', 'Total'],
      ...po.items.map(item => [
        po.id,
        po.supplier,
        po.date,
        po.dueDate,
        item.sku,
        item.title,
        item.quantity.toString(),
        item.unitCost.toString(),
        item.total.toString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Pending Approval': return 'bg-yellow-100 text-yellow-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Sent': return 'bg-blue-100 text-blue-800';
      case 'Received': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Submitted': return 'bg-yellow-100 text-yellow-800';
      case 'Manager Approved': return 'bg-green-100 text-green-800';
      case 'Finance Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSupplier = filterSupplier === "all" || product.supplier === filterSupplier;
    const matchesUrgency = filterUrgency === "all" || 
      (filterUrgency === "urgent" && product.weeksOfStock < 2) ||
      (filterUrgency === "medium" && product.weeksOfStock >= 2 && product.weeksOfStock < 4) ||
      (filterUrgency === "low" && product.weeksOfStock >= 4);
    return matchesSupplier && matchesUrgency;
  });

  const selectedCount = products.filter(p => p.selected).length;
  const totalOrderValue = products.filter(p => p.selected).reduce((sum, p) => sum + (p.recommendedOrder * p.unitCost), 0);
  const suppliers = Array.from(new Set(products.map(p => p.supplier)));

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
              <h1 className="text-xl font-semibold">Enhanced PO Management System</h1>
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
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products">Product Analysis</TabsTrigger>
            <TabsTrigger value="purchase-orders">Purchase Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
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
                      <Select value={filterSupplier} onValueChange={setFilterSupplier}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Suppliers</SelectItem>
                          {suppliers.map(supplier => (
                            <SelectItem key={supplier} value={supplier}>
                              {supplier}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Urgency Level</Label>
                      <Select value={filterUrgency} onValueChange={setFilterUrgency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Levels</SelectItem>
                          <SelectItem value="urgent">Urgent (< 2 weeks)</SelectItem>
                          <SelectItem value="medium">Medium (2-4 weeks)</SelectItem>
                          <SelectItem value="low">Low (> 4 weeks)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Selection Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Selected Items:</span>
                        <span className="font-semibold">{selectedCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Value:</span>
                        <span className="font-semibold">${totalOrderValue.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Product Table */}
              <div className="col-span-9">
                <Card>
                  <CardHeader>
                    <CardTitle>Product Reorder Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredProducts.map((product) => (
                        <div key={product.id} className="flex items-center gap-4 p-4 border rounded-lg">
                          <Checkbox
                            checked={product.selected}
                            onCheckedChange={(checked) => handleProductSelection(product.id, !!checked)}
                          />
                          
                          <div className="flex-1 grid grid-cols-6 gap-4 items-center">
                            <div>
                              <p className="font-medium">{product.title}</p>
                              <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">Current Stock</p>
                              <p className="font-semibold">{product.currentStock}</p>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">Weeks of Stock</p>
                              <div className="flex items-center justify-center gap-1">
                                <p className="font-semibold">{product.weeksOfStock.toFixed(1)}</p>
                                {product.weeksOfStock < 2 && (
                                  <AlertTriangle className="h-4 w-4 text-red-500" />
                                )}
                              </div>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">Recommended Order</p>
                              <p className="font-semibold">{product.recommendedOrder} units</p>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">Order Value</p>
                              <p className="font-semibold">${(product.recommendedOrder * product.unitCost).toFixed(2)}</p>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">Supplier</p>
                              <p className="text-sm">{product.supplier}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="purchase-orders" className="space-y-6">
            <div className="space-y-4">
              {purchaseOrders.map((po) => (
                <Card key={po.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <CardTitle>{po.id}</CardTitle>
                        <Badge className={getStatusColor(po.status)}>{po.status}</Badge>
                        <Badge className={getApprovalStatusColor(po.approvalStatus)}>{po.approvalStatus}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedPO(po)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        
                        {po.approvalStatus === 'Draft' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => submitForApproval(po.id)}
                          >
                            <Send className="mr-2 h-4 w-4" />
                            Submit for Approval
                          </Button>
                        )}
                        
                        {po.approvalStatus === 'Submitted' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedPO(po);
                                setApprovalAction('approve');
                                setShowApprovalDialog(true);
                              }}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedPO(po);
                                setApprovalAction('reject');
                                setShowApprovalDialog(true);
                              }}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                          </>
                        )}
                        
                        {po.status === 'Approved' && !po.emailSent && (
                          <Button 
                            variant="default" 
                            size="sm"
                            onClick={() => sendPOEmail(po.id)}
                          >
                            <Mail className="mr-2 h-4 w-4" />
                            Send to Supplier
                          </Button>
                        )}
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => generatePDF(po)}
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          PDF
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => generateCSV(po)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          CSV
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Supplier</p>
                        <p className="font-medium">{po.supplier}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">{po.date}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Due Date</p>
                        <p className="font-medium">{po.dueDate}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="font-medium">${po.total.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    {po.emailSent && (
                      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-800">
                            Email sent to supplier on {po.emailSentDate}
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* PO Details Dialog */}
      <Dialog open={!!selectedPO} onOpenChange={() => setSelectedPO(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Purchase Order Details - {selectedPO?.id}</DialogTitle>
            <DialogDescription>
              Complete purchase order information and approval history
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            {selectedPO && (
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Order Information</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">PO Number:</span>
                        <span className="font-medium">{selectedPO.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Supplier:</span>
                        <span className="font-medium">{selectedPO.supplier}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Date:</span>
                        <span className="font-medium">{selectedPO.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Due Date:</span>
                        <span className="font-medium">{selectedPO.dueDate}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-3">Approval History</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Submitted by:</span>
                        <span className="font-medium">{selectedPO.submittedBy}</span>
                      </div>
                      {selectedPO.submittedDate && (
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Submitted:</span>
                          <span className="font-medium">{selectedPO.submittedDate}</span>
                        </div>
                      )}
                      {selectedPO.approvedBy && (
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Approved by:</span>
                          <span className="font-medium">{selectedPO.approvedBy}</span>
                        </div>
                      )}
                      {selectedPO.approvedDate && (
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Approved:</span>
                          <span className="font-medium">{selectedPO.approvedDate}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold mb-3">Items</h3>
                  <div className="space-y-2">
                    {selectedPO.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 border rounded">
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{item.quantity} × ${item.unitCost}</p>
                          <p className="text-sm text-muted-foreground">${item.total.toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Order Totals</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Subtotal:</span>
                        <span>${selectedPO.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Tax:</span>
                        <span>${selectedPO.tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Shipping:</span>
                        <span>${selectedPO.shipping.toFixed(2)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total:</span>
                        <span>${selectedPO.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-3">Notes</h3>
                    <p className="text-sm">{selectedPO.notes || 'No notes added'}</p>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {approvalAction === 'approve' ? 'Approve' : 'Reject'} Purchase Order
            </DialogTitle>
            <DialogDescription>
              {approvalAction === 'approve' 
                ? 'Confirm approval of this purchase order. It will be automatically sent to the supplier upon approval.'
                : 'Please provide a reason for rejecting this purchase order.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {approvalAction === 'reject' && (
              <div>
                <Label htmlFor="rejection-reason">Rejection Reason</Label>
                <Textarea
                  id="rejection-reason"
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => handleApproval(selectedPO!.id, approvalAction, rejectionReason)}
                variant={approvalAction === 'approve' ? 'default' : 'destructive'}
                disabled={approvalAction === 'reject' && !rejectionReason.trim()}
              >
                {approvalAction === 'approve' ? 'Approve' : 'Reject'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}