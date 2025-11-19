import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ArrowLeft, Building2, Users, TrendingUp, FileText, Package, DollarSign, Calendar, Plus, Edit, Eye, Download, Upload, Search, Filter, AlertTriangle, CheckCircle, Clock, Truck, BarChart3 } from 'lucide-react';
import { FinanceModule } from './FinanceModule';
import { EnhancedPOSystemV3 } from './EnhancedPOSystemV3';

interface ComprehensiveERPProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
}

type ERPModule = 'dashboard' | 'purchase-orders' | 'supplier-management' | 'financial-management' | 'production-planning' | 'sales-management' | 'reports';

interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  rating: number;
  totalOrders: number;
  totalValue: number;
  paymentTerms: string;
  leadTime: number;
  status: 'Active' | 'Inactive' | 'Pending';
  certifications: string[];
  performance: {
    onTimeDelivery: number;
    qualityScore: number;
    responsiveness: number;
  };
}

interface ProductionOrder {
  id: string;
  orderNumber: string;
  productSKU: string;
  productName: string;
  quantityOrdered: number;
  quantityProduced: number;
  startDate: string;
  expectedCompletion: string;
  actualCompletion?: string;
  status: 'Planned' | 'In Progress' | 'Completed' | 'On Hold';
  assignedTeam: string;
  materialsCost: number;
  laborCost: number;
  overheadCost: number;
  totalCost: number;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
}

interface SalesOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  orderDate: string;
  shipDate?: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  items: SalesOrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  marketplace: string;
  region: string;
  trackingNumber?: string;
}

interface SalesOrderItem {
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// Mock data
const mockSuppliers: Supplier[] = [
  {
    id: 'SUP-001',
    name: 'Samsung Global Supply',
    contactName: 'John Kim',
    email: 'john.kim@samsung.com',
    phone: '+82-2-2255-0114',
    address: '129 Samsung-ro, Suwon-si, South Korea',
    rating: 4.8,
    totalOrders: 45,
    totalValue: 2450000,
    paymentTerms: 'Net 60',
    leadTime: 12,
    status: 'Active',
    certifications: ['ISO 9001', 'ISO 14001', 'OHSAS 18001'],
    performance: {
      onTimeDelivery: 95.5,
      qualityScore: 98.2,
      responsiveness: 92.8
    }
  },
  {
    id: 'SUP-002',
    name: 'Sony Global Distribution',
    contactName: 'Takeshi Yamamoto',
    email: 'takeshi.yamamoto@sony.com',
    phone: '+81-3-6748-2111',
    address: '1-7-1 Konan, Minato-ku, Tokyo, Japan',
    rating: 4.6,
    totalOrders: 23,
    totalValue: 890000,
    paymentTerms: 'Net 45',
    leadTime: 10,
    status: 'Active',
    certifications: ['ISO 9001', 'ISO 27001'],
    performance: {
      onTimeDelivery: 88.2,
      qualityScore: 94.5,
      responsiveness: 90.1
    }
  }
];

const mockProductionOrders: ProductionOrder[] = [
  {
    id: 'PROD-001',
    orderNumber: 'PROD-2024-001',
    productSKU: 'SAM-TV65-001',
    productName: 'Samsung 65" QLED Smart TV',
    quantityOrdered: 100,
    quantityProduced: 75,
    startDate: '2024-10-01',
    expectedCompletion: '2024-11-01',
    status: 'In Progress',
    assignedTeam: 'Production Team A',
    materialsCost: 45000,
    laborCost: 12000,
    overheadCost: 8000,
    totalCost: 65000,
    priority: 'High'
  },
  {
    id: 'PROD-002',
    orderNumber: 'PROD-2024-002',
    productSKU: 'SAM-PHONE-S24',
    productName: 'Samsung Galaxy S24 Ultra',
    quantityOrdered: 200,
    quantityProduced: 200,
    startDate: '2024-09-15',
    expectedCompletion: '2024-10-15',
    actualCompletion: '2024-10-14',
    status: 'Completed',
    assignedTeam: 'Production Team B',
    materialsCost: 89000,
    laborCost: 18000,
    overheadCost: 12000,
    totalCost: 119000,
    priority: 'Medium'
  }
];

const mockSalesOrders: SalesOrder[] = [
  {
    id: 'SO-001',
    orderNumber: 'AMZ-001-2024',
    customerName: 'TechCorp Solutions',
    customerEmail: 'orders@techcorp.com',
    orderDate: '2024-10-05',
    shipDate: '2024-10-06',
    status: 'Shipped',
    items: [
      {
        sku: 'SAM-TV65-001',
        productName: 'Samsung 65" QLED Smart TV',
        quantity: 2,
        unitPrice: 1299.99,
        totalPrice: 2599.98
      }
    ],
    subtotal: 2599.98,
    tax: 207.99,
    shipping: 50.00,
    total: 2857.97,
    marketplace: 'Amazon US',
    region: 'US',
    trackingNumber: 'TRK123456789'
  }
];

export function ComprehensiveERP({ onBack, selectedRegion, selectedMarketplaces }: ComprehensiveERPProps) {
  const [activeModule, setActiveModule] = useState<ERPModule>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Active: 'bg-green-100 text-green-800',
      Inactive: 'bg-red-100 text-red-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      'In Progress': 'bg-blue-100 text-blue-800',
      Completed: 'bg-green-100 text-green-800',
      'On Hold': 'bg-orange-100 text-orange-800',
      Planned: 'bg-gray-100 text-gray-800',
      Processing: 'bg-purple-100 text-purple-800',
      Shipped: 'bg-blue-100 text-blue-800',
      Delivered: 'bg-green-100 text-green-800',
      Cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      Low: 'bg-gray-100 text-gray-800',
      Medium: 'bg-yellow-100 text-yellow-800',
      High: 'bg-orange-100 text-orange-800',
      Critical: 'bg-red-100 text-red-800'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Dedicated module renderers
  if (activeModule === 'purchase-orders') {
    return <EnhancedPOSystemV3 onBack={() => setActiveModule('dashboard')} />;
  }

  if (activeModule === 'financial-management') {
    return <FinanceModule onBack={() => setActiveModule('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            {activeModule === 'dashboard' ? (
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Inventory
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => setActiveModule('dashboard')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to ERP Dashboard
              </Button>
            )}
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              <h1 className="text-xl font-semibold">
                {activeModule === 'dashboard' ? 'Enterprise Resource Planning' : 
                 activeModule.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sm">
              {selectedRegion === 'global' ? 'Global Operations' : `${selectedRegion.toUpperCase()} Region`}
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-6">
        {activeModule === 'dashboard' && (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Open Purchase Orders</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">23</div>
                  <p className="text-xs text-muted-foreground">5 pending approval</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Suppliers</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockSuppliers.filter(s => s.status === 'Active').length}</div>
                  <p className="text-xs text-muted-foreground">Avg rating: 4.7⭐</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Production Orders</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockProductionOrders.filter(po => po.status === 'In Progress').length}</div>
                  <p className="text-xs text-muted-foreground">In progress</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Sales Orders</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockSalesOrders.length}</div>
                  <p className="text-xs text-muted-foreground">This week</p>
                </CardContent>
              </Card>
            </div>

            {/* Module Navigation */}
            <div className="grid grid-cols-3 gap-6">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('purchase-orders')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Purchase Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comprehensive P.O. management with stock movements, COGS tracking, and supplier integration.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">23 Open</Badge>
                    <Badge variant="secondary">5 Pending</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('supplier-management')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Supplier Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage supplier relationships, performance tracking, and contract management.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">{mockSuppliers.length} Suppliers</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('financial-management')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Financial Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Complete accounting system with invoices, expenses, and financial reporting.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">QuickBooks-like</Badge>
                    <Badge variant="secondary">Full Integration</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('production-planning')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Production Planning
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage manufacturing orders, BOMs, and production scheduling.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">{mockProductionOrders.length} Orders</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('sales-management')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Sales Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage sales orders, customer relationships, and order fulfillment.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">{mockSalesOrders.length} Orders</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('reports')}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Reports & Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Access comprehensive reports and business intelligence dashboards.
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="outline">Real-time</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Supplier Management Module */}
        {activeModule === 'supplier-management' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Supplier Management</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Supplier
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search suppliers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-6">
              {mockSuppliers.map((supplier) => (
                <Card key={supplier.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold">{supplier.name}</h3>
                          <Badge className={getStatusBadge(supplier.status)}>
                            {supplier.status}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-medium">{supplier.rating}</span>
                            <span className="text-yellow-500">⭐</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-6">
                          <div>
                            <h4 className="font-medium mb-2">Contact Information</h4>
                            <div className="space-y-1 text-sm">
                              <p>{supplier.contactName}</p>
                              <p className="text-muted-foreground">{supplier.email}</p>
                              <p className="text-muted-foreground">{supplier.phone}</p>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Business Terms</h4>
                            <div className="space-y-1 text-sm">
                              <p>Payment: {supplier.paymentTerms}</p>
                              <p>Lead Time: {supplier.leadTime} weeks</p>
                              <p>Orders: {supplier.totalOrders}</p>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Performance</h4>
                            <div className="space-y-1 text-sm">
                              <p>On-time: {supplier.performance.onTimeDelivery}%</p>
                              <p>Quality: {supplier.performance.qualityScore}%</p>
                              <p>Response: {supplier.performance.responsiveness}%</p>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Certifications</h4>
                            <div className="flex flex-wrap gap-1">
                              {supplier.certifications.map((cert, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {cert}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-sm mt-2">Total Value: {formatCurrency(supplier.totalValue)}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Production Planning Module */}
        {activeModule === 'production-planning' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Production Planning</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Production Order
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Qty Ordered</TableHead>
                      <TableHead>Qty Produced</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Expected Completion</TableHead>
                      <TableHead>Total Cost</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockProductionOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono">{order.orderNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.productName}</p>
                            <p className="text-sm text-muted-foreground">{order.productSKU}</p>
                          </div>
                        </TableCell>
                        <TableCell>{order.quantityOrdered}</TableCell>
                        <TableCell>{order.quantityProduced}</TableCell>
                        <TableCell>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(order.quantityProduced / order.quantityOrdered) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {Math.round((order.quantityProduced / order.quantityOrdered) * 100)}%
                          </span>
                        </TableCell>
                        <TableCell>{order.expectedCompletion}</TableCell>
                        <TableCell>{formatCurrency(order.totalCost)}</TableCell>
                        <TableCell>
                          <Badge className={getPriorityBadge(order.priority)}>
                            {order.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(order.status)}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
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

        {/* Sales Management Module */}
        {activeModule === 'sales-management' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Sales Management</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Sales Order
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Marketplace</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tracking</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockSalesOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono">{order.orderNumber}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>{order.orderDate}</TableCell>
                        <TableCell>{order.items.length} item(s)</TableCell>
                        <TableCell>
                          <Badge variant="outline">{order.marketplace}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(order.status)}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {order.trackingNumber ? (
                            <span className="font-mono text-sm">{order.trackingNumber}</span>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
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

        {/* Reports Module */}
        {activeModule === 'reports' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">Reports & Analytics</h2>
            
            <div className="grid grid-cols-2 gap-6">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Purchase Order Report</p>
                      <p className="text-sm text-muted-foreground">Detailed P.O. analysis</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Users className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Supplier Performance</p>
                      <p className="text-sm text-muted-foreground">Supplier scorecards</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Package className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Production Analysis</p>
                      <p className="text-sm text-muted-foreground">Manufacturing efficiency</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium">Sales Performance</p>
                      <p className="text-sm text-muted-foreground">Revenue and margins</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}