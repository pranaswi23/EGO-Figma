import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Separator } from './ui/separator';
import { Checkbox } from './ui/checkbox';
import { ArrowLeft, Plus, FileText, Send, Download, Eye, Edit, Trash2, Package, DollarSign, Calendar as CalendarIcon, Truck, AlertTriangle, CheckCircle, Clock, X } from 'lucide-react';
import { format } from 'date-fns';

interface EnhancedPOSystemV3Props {
  onBack: () => void;
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  brandId: string;
  brandName: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDelivery: string;
  actualDelivery?: string;
  status: 'Draft' | 'Sent' | 'Acknowledged' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: POItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  notes?: string;
  internalNotes?: string;
  approvals: POApproval[];
  stockMovements: StockMovement[];
  attachments: string[];
  terms: string;
  paymentTerms: string;
  shippingAddress: Address;
  billingAddress: Address;
}

interface POItem {
  id: string;
  sku: string;
  productName: string;
  description: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  cogs: number; // Cost of Goods Sold per unit
  expectedMargin: number;
  warehouseLocation?: string;
  qcRequired: boolean;
  received: number;
  damaged: number;
  lotNumber?: string;
  expiryDate?: string;
}

interface POApproval {
  id: string;
  approverName: string;
  approverRole: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  timestamp?: string;
  comments?: string;
}

interface StockMovement {
  id: string;
  sku: string;
  type: 'Inbound' | 'Outbound' | 'Adjustment' | 'Transfer';
  quantity: number;
  unitCost: number;
  totalValue: number;
  warehouse: string;
  location: string;
  reason: string;
  timestamp: string;
  reference: string;
  batchNumber?: string;
}

interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface COGSEntry {
  sku: string;
  productName: string;
  currentCOGS: number;
  averageCOGS: number;
  lastUpdated: string;
  totalInventoryValue: number;
  unitsInStock: number;
}

interface MarketplaceFee {
  marketplace: string;
  feeType: string;
  feeStructure: 'Percentage' | 'Fixed' | 'Tiered';
  value: number;
  minFee?: number;
  maxFee?: number;
  description: string;
}

// Mock data
const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'PO-001',
    poNumber: 'PO-2024-001',
    brandId: 'samsung',
    brandName: 'Samsung Electronics',
    supplierId: 'SUP-001',
    supplierName: 'Samsung Global Supply',
    orderDate: '2024-10-01',
    expectedDelivery: '2024-11-15',
    status: 'Delivered',
    items: [
      {
        id: 'item-1',
        sku: 'SAM-TV65-001',
        productName: 'Samsung 65" QLED Smart TV',
        description: '65-inch QLED 4K Smart TV with HDR',
        quantity: 50,
        unitCost: 750.00,
        totalCost: 37500.00,
        cogs: 750.00,
        expectedMargin: 45.2,
        warehouseLocation: 'A1-B2-C3',
        qcRequired: true,
        received: 50,
        damaged: 0
      }
    ],
    subtotal: 37500.00,
    tax: 3000.00,
    shipping: 500.00,
    total: 41000.00,
    currency: 'USD',
    terms: 'FOB Origin',
    paymentTerms: 'Net 60',
    approvals: [
      { id: 'app-1', approverName: 'John Manager', approverRole: 'Finance Manager', status: 'Approved', timestamp: '2024-10-02T10:00:00Z' }
    ],
    stockMovements: [
      {
        id: 'mov-1',
        sku: 'SAM-TV65-001',
        type: 'Inbound',
        quantity: 50,
        unitCost: 750.00,
        totalValue: 37500.00,
        warehouse: 'Main Warehouse',
        location: 'A1-B2-C3',
        reason: 'Purchase Order Receipt',
        timestamp: '2024-11-15T14:30:00Z',
        reference: 'PO-2024-001'
      }
    ],
    attachments: [],
    shippingAddress: {
      street: '123 Warehouse Ave',
      city: 'Distribution City',
      state: 'CA',
      zipCode: '90210',
      country: 'USA'
    },
    billingAddress: {
      street: '456 Corporate Blvd',
      city: 'Business City',
      state: 'CA',
      zipCode: '90211',
      country: 'USA'
    }
  }
];

const mockCOGSData: COGSEntry[] = [
  {
    sku: 'SAM-TV65-001',
    productName: 'Samsung 65" QLED Smart TV',
    currentCOGS: 750.00,
    averageCOGS: 735.50,
    lastUpdated: '2024-11-15',
    totalInventoryValue: 37500.00,
    unitsInStock: 50
  },
  {
    sku: 'SAM-PHONE-S24',
    productName: 'Samsung Galaxy S24 Ultra',
    currentCOGS: 680.00,
    averageCOGS: 695.25,
    lastUpdated: '2024-11-10',
    totalInventoryValue: 15640.00,
    unitsInStock: 23
  }
];

const mockMarketplaceFees: MarketplaceFee[] = [
  {
    marketplace: 'Amazon US',
    feeType: 'Referral Fee',
    feeStructure: 'Percentage',
    value: 12.0,
    description: 'Standard referral fee for electronics'
  },
  {
    marketplace: 'Amazon US',
    feeType: 'FBA Fee',
    feeStructure: 'Tiered',
    value: 3.50,
    description: 'Fulfillment fee for standard-size items'
  },
  {
    marketplace: 'eBay',
    feeType: 'Final Value Fee',
    feeStructure: 'Percentage',
    value: 10.0,
    maxFee: 750.00,
    description: 'Final value fee capped at $750'
  },
  {
    marketplace: 'Walmart',
    feeType: 'Referral Fee',
    feeStructure: 'Percentage',
    value: 8.0,
    description: 'Lower referral fee for electronics'
  }
];

export function EnhancedPOSystemV3({ onBack }: EnhancedPOSystemV3Props) {
  const [activeTab, setActiveTab] = useState('purchase-orders');
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [newPODialog, setNewPODialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const formatCurrency = (value: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Draft: 'bg-gray-100 text-gray-800',
      Sent: 'bg-blue-100 text-blue-800',
      Acknowledged: 'bg-yellow-100 text-yellow-800',
      Shipped: 'bg-purple-100 text-purple-800',
      Delivered: 'bg-green-100 text-green-800',
      Cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      Draft: <FileText className="h-4 w-4" />,
      Sent: <Send className="h-4 w-4" />,
      Acknowledged: <CheckCircle className="h-4 w-4" />,
      Shipped: <Truck className="h-4 w-4" />,
      Delivered: <Package className="h-4 w-4" />,
      Cancelled: <X className="h-4 w-4" />
    };
    return icons[status as keyof typeof icons] || <Clock className="h-4 w-4" />;
  };

  const calculateMarketplaceFees = (sellingPrice: number, marketplace: string) => {
    const fees = mockMarketplaceFees.filter(fee => fee.marketplace === marketplace);
    let totalFees = 0;
    
    fees.forEach(fee => {
      if (fee.feeStructure === 'Percentage') {
        let feeAmount = (sellingPrice * fee.value) / 100;
        if (fee.maxFee && feeAmount > fee.maxFee) {
          feeAmount = fee.maxFee;
        }
        if (fee.minFee && feeAmount < fee.minFee) {
          feeAmount = fee.minFee;
        }
        totalFees += feeAmount;
      } else if (fee.feeStructure === 'Fixed') {
        totalFees += fee.value;
      }
    });
    
    return totalFees;
  };

  const updateStockFromPO = (po: PurchaseOrder) => {
    // This would normally update the actual inventory system
    // For now, we'll just show what would happen
    console.log('Updating stock movements for PO:', po.poNumber);
    po.items.forEach(item => {
      const movement: StockMovement = {
        id: `mov-${Date.now()}-${item.id}`,
        sku: item.sku,
        type: 'Inbound',
        quantity: item.received,
        unitCost: item.unitCost,
        totalValue: item.received * item.unitCost,
        warehouse: 'Main Warehouse',
        location: item.warehouseLocation || 'TBD',
        reason: 'Purchase Order Receipt',
        timestamp: new Date().toISOString(),
        reference: po.poNumber
      };
      
      // Update COGS
      console.log(`Updated COGS for ${item.sku}: $${item.cogs}`);
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to ERP
            </Button>
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Enhanced Purchase Order System</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
            <Button onClick={() => setNewPODialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create P.O.
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mb-6">
          {[
            { id: 'purchase-orders', label: 'Purchase Orders', icon: FileText },
            { id: 'stock-movements', label: 'Stock Movements', icon: Package },
            { id: 'cogs-tracking', label: 'COGS Tracking', icon: DollarSign },
            { id: 'marketplace-fees', label: 'Marketplace Fees', icon: Truck }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeTab === id ? 'default' : 'outline'}
              onClick={() => setActiveTab(id)}
            >
              <Icon className="mr-2 h-4 w-4" />
              {label}
            </Button>
          ))}
        </div>

        {/* Purchase Orders Tab */}
        {activeTab === 'purchase-orders' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Input
                  placeholder="Search purchase orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Sent">Sent</SelectItem>
                  <SelectItem value="Delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* PO Summary Cards */}
            <div className="grid grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total P.O.s</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockPurchaseOrders.length}</div>
                  <p className="text-xs text-muted-foreground">Active purchase orders</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(mockPurchaseOrders.reduce((sum, po) => sum + po.total, 0))}
                  </div>
                  <p className="text-xs text-muted-foreground">Combined P.O. value</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Delivery</CardTitle>
                  <Truck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {mockPurchaseOrders.filter(po => po.status === 'Shipped').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Orders in transit</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Stock Updates</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {mockPurchaseOrders.reduce((sum, po) => sum + po.stockMovements.length, 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">Stock movements created</p>
                </CardContent>
              </Card>
            </div>

            {/* PO List */}
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>P.O. Number</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Expected Delivery</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPurchaseOrders.map((po) => (
                      <TableRow key={po.id}>
                        <TableCell className="font-mono">{po.poNumber}</TableCell>
                        <TableCell className="font-medium">{po.brandName}</TableCell>
                        <TableCell>{po.supplierName}</TableCell>
                        <TableCell>{format(new Date(po.orderDate), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>{format(new Date(po.expectedDelivery), 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(po.total)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(po.status)}
                            <Badge className={getStatusBadge(po.status)}>
                              {po.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setSelectedPO(po)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Stock Movements Tab */}
        {activeTab === 'stock-movements' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Stock Movements from P.O. System</h2>
            
            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Cost</TableHead>
                      <TableHead className="text-right">Total Value</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPurchaseOrders.flatMap(po => po.stockMovements).map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell>{format(new Date(movement.timestamp), 'MMM dd, yyyy HH:mm')}</TableCell>
                        <TableCell className="font-mono">{movement.sku}</TableCell>
                        <TableCell>
                          <Badge className={movement.type === 'Inbound' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {movement.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{movement.quantity}</TableCell>
                        <TableCell>{formatCurrency(movement.unitCost)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(movement.totalValue)}</TableCell>
                        <TableCell>{movement.warehouse}</TableCell>
                        <TableCell className="font-mono">{movement.reference}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* COGS Tracking Tab */}
        {activeTab === 'cogs-tracking' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Cost of Goods Sold (COGS) Tracking</h2>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export COGS Report
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(mockCOGSData.reduce((sum, item) => sum + item.totalInventoryValue, 0))}
                  </div>
                  <p className="text-xs text-muted-foreground">Based on current COGS</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average COGS</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(mockCOGSData.reduce((sum, item) => sum + item.averageCOGS, 0) / mockCOGSData.length)}
                  </div>
                  <p className="text-xs text-muted-foreground">Weighted average</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Units</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {mockCOGSData.reduce((sum, item) => sum + item.unitsInStock, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Units in inventory</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Current COGS</TableHead>
                      <TableHead>Average COGS</TableHead>
                      <TableHead>Units in Stock</TableHead>
                      <TableHead className="text-right">Total Value</TableHead>
                      <TableHead>Last Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCOGSData.map((item) => (
                      <TableRow key={item.sku}>
                        <TableCell className="font-mono">{item.sku}</TableCell>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell>{formatCurrency(item.currentCOGS)}</TableCell>
                        <TableCell>{formatCurrency(item.averageCOGS)}</TableCell>
                        <TableCell>{item.unitsInStock.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.totalInventoryValue)}</TableCell>
                        <TableCell>{format(new Date(item.lastUpdated), 'MMM dd, yyyy')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Marketplace Fees Tab */}
        {activeTab === 'marketplace-fees' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Marketplace Fee Structure</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Fee Rule
              </Button>
            </div>

            <div className="grid gap-6">
              {Array.from(new Set(mockMarketplaceFees.map(fee => fee.marketplace))).map(marketplace => (
                <Card key={marketplace}>
                  <CardHeader>
                    <CardTitle>{marketplace} Fee Structure</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockMarketplaceFees.filter(fee => fee.marketplace === marketplace).map((fee, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{fee.feeType}</p>
                            <p className="text-sm text-muted-foreground">{fee.description}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline">
                              {fee.feeStructure === 'Percentage' ? `${fee.value}%` : formatCurrency(fee.value)}
                            </Badge>
                            {fee.maxFee && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Max: {formatCurrency(fee.maxFee)}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Fee Calculator */}
                    <div className="mt-6 p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-3">Fee Calculator</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Selling Price</Label>
                          <Input type="number" placeholder="0.00" />
                        </div>
                        <div>
                          <Label>Estimated Fees</Label>
                          <Input 
                            value={formatCurrency(calculateMarketplaceFees(1299.99, marketplace))} 
                            readOnly 
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* P.O. Detail Dialog */}
      {selectedPO && (
        <Dialog open={!!selectedPO} onOpenChange={() => setSelectedPO(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Purchase Order Details - {selectedPO.poNumber}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 overflow-y-auto max-h-[70vh]">
              {/* P.O. Header Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Order Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Brand:</span> {selectedPO.brandName}</div>
                    <div><span className="font-medium">Supplier:</span> {selectedPO.supplierName}</div>
                    <div><span className="font-medium">Order Date:</span> {format(new Date(selectedPO.orderDate), 'MMM dd, yyyy')}</div>
                    <div><span className="font-medium">Expected Delivery:</span> {format(new Date(selectedPO.expectedDelivery), 'MMM dd, yyyy')}</div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Financial Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(selectedPO.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span>{formatCurrency(selectedPO.tax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping:</span>
                      <span>{formatCurrency(selectedPO.shipping)}</span>
                    </div>
                    <div className="flex justify-between font-medium border-t pt-2">
                      <span>Total:</span>
                      <span>{formatCurrency(selectedPO.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold mb-3">Items</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Unit Cost</TableHead>
                      <TableHead>COGS</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedPO.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono">{item.sku}</TableCell>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatCurrency(item.unitCost)}</TableCell>
                        <TableCell>{formatCurrency(item.cogs)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.totalCost)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Stock Movements */}
              {selectedPO.stockMovements.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Stock Movements Generated</h3>
                  <div className="space-y-2">
                    {selectedPO.stockMovements.map((movement) => (
                      <div key={movement.id} className="p-3 border rounded-lg text-sm">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{movement.sku} - {movement.type}</span>
                          <Badge className="bg-green-100 text-green-800">
                            +{movement.quantity} units
                          </Badge>
                        </div>
                        <div className="text-muted-foreground mt-1">
                          {movement.warehouse} → {movement.location} | Value: {formatCurrency(movement.totalValue)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}