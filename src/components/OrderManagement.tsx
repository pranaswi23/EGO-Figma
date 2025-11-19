import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { ModuleHeader } from './ModuleHeader';
import { 
  Package, 
  TrendingUp, 
  Download, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Truck,
  RefreshCw,
  Eye,
  PackageCheck,
  AlertTriangle,
  ShoppingCart,
  ExternalLink
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface OrderManagementProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface Order {
  id: string;
  orderNumber: string;
  marketplace: string;
  region: string;
  customer: string;
  orderDate: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  fulfillmentMethod: 'FBA' | 'FBM' | 'Dropship';
  totalAmount: number;
  currency: string;
  items: OrderItem[];
  trackingNumber?: string;
  shippingCarrier?: string;
  estimatedDelivery?: string;
}

interface OrderItem {
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export default function OrderManagement({ onBack, onNavigate }: OrderManagementProps) {
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedFulfillment, setSelectedFulfillment] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Mock data - would come from API
  const mockOrders: Order[] = [
    {
      id: '1',
      orderNumber: 'AMZ-112-7654321',
      marketplace: 'Amazon US',
      region: 'North America',
      customer: 'John Smith',
      orderDate: '2025-10-07 14:30',
      status: 'shipped',
      fulfillmentMethod: 'FBA',
      totalAmount: 149.99,
      currency: 'USD',
      trackingNumber: '1Z999AA10123456784',
      shippingCarrier: 'UPS',
      estimatedDelivery: '2025-10-10',
      items: [
        { sku: 'PROD-001-US', productName: 'Premium Wireless Headphones', quantity: 1, unitPrice: 149.99, totalPrice: 149.99 }
      ]
    },
    {
      id: '2',
      orderNumber: 'EBAY-2025-8901234',
      marketplace: 'eBay US',
      region: 'North America',
      customer: 'Sarah Johnson',
      orderDate: '2025-10-07 09:15',
      status: 'processing',
      fulfillmentMethod: 'FBM',
      totalAmount: 89.99,
      currency: 'USD',
      items: [
        { sku: 'PROD-002-US', productName: 'Smartphone Case Set', quantity: 2, unitPrice: 44.99, totalPrice: 89.98 }
      ]
    },
    {
      id: '3',
      orderNumber: 'SHOPEE-SG-456789',
      marketplace: 'Shopee Singapore',
      region: 'Southeast Asia',
      customer: 'Wei Chen',
      orderDate: '2025-10-06 22:45',
      status: 'delivered',
      fulfillmentMethod: 'FBA',
      totalAmount: 68.50,
      currency: 'SGD',
      trackingNumber: 'SPXSG00123456789',
      shippingCarrier: 'Shopee Express',
      estimatedDelivery: '2025-10-09',
      items: [
        { sku: 'PROD-003-SG', productName: 'Portable Charger 20000mAh', quantity: 1, unitPrice: 68.50, totalPrice: 68.50 }
      ]
    },
    {
      id: '4',
      orderNumber: 'WMT-5678-123456',
      marketplace: 'Walmart US',
      region: 'North America',
      customer: 'Michael Brown',
      orderDate: '2025-10-06 16:20',
      status: 'pending',
      fulfillmentMethod: 'FBM',
      totalAmount: 234.50,
      currency: 'USD',
      items: [
        { sku: 'PROD-004-US', productName: 'Kitchen Appliance Bundle', quantity: 1, unitPrice: 234.50, totalPrice: 234.50 }
      ]
    },
    {
      id: '5',
      orderNumber: 'LAZ-MY-789012',
      marketplace: 'Lazada Malaysia',
      region: 'Southeast Asia',
      customer: 'Ahmad Hassan',
      orderDate: '2025-10-05 11:30',
      status: 'returned',
      fulfillmentMethod: 'FBA',
      totalAmount: 195.00,
      currency: 'MYR',
      items: [
        { sku: 'PROD-005-MY', productName: 'Fitness Tracker Watch', quantity: 1, unitPrice: 195.00, totalPrice: 195.00 }
      ]
    }
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: { variant: 'outline', icon: Clock, color: 'text-yellow-600' },
      processing: { variant: 'outline', icon: RefreshCw, color: 'text-blue-600' },
      shipped: { variant: 'default', icon: Truck, color: 'text-green-600' },
      delivered: { variant: 'default', icon: CheckCircle2, color: 'text-green-700' },
      cancelled: { variant: 'destructive', icon: XCircle, color: 'text-red-600' },
      returned: { variant: 'destructive', icon: AlertTriangle, color: 'text-orange-600' }
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getFulfillmentBadge = (method: string) => {
    const colors: Record<string, string> = {
      FBA: 'bg-blue-100 text-blue-800',
      FBM: 'bg-purple-100 text-purple-800',
      Dropship: 'bg-orange-100 text-orange-800'
    };
    return (
      <Badge variant="outline" className={colors[method] || ''}>
        {method}
      </Badge>
    );
  };

  const filteredOrders = mockOrders.filter(order => {
    const matchesMarketplace = selectedMarketplace === 'all' || order.marketplace === selectedMarketplace;
    const matchesRegion = selectedRegion === 'all' || order.region === selectedRegion;
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesFulfillment = selectedFulfillment === 'all' || order.fulfillmentMethod === selectedFulfillment;
    const matchesSearch = searchTerm === '' || 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesMarketplace && matchesRegion && matchesStatus && matchesFulfillment && matchesSearch;
  });

  const orderStats = {
    total: mockOrders.length,
    pending: mockOrders.filter(o => o.status === 'pending').length,
    processing: mockOrders.filter(o => o.status === 'processing').length,
    shipped: mockOrders.filter(o => o.status === 'shipped').length,
    fbaOrders: mockOrders.filter(o => o.fulfillmentMethod === 'FBA').length,
    fbmOrders: mockOrders.filter(o => o.fulfillmentMethod === 'FBM').length,
    totalRevenue: mockOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  };

  const handleAutomatedFulfillment = (order: Order) => {
    // Logic to use Amazon FBA to fulfill orders from other marketplaces
    console.log('Initiating automated Amazon fulfillment for:', order.orderNumber);
  };

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Order Management"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export Orders
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Sync All
            </Button>
          </>
        }
      />
      
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">
        {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{orderStats.total}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ShoppingCart className="h-4 w-4" />
              <span>All marketplaces</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Orders</CardDescription>
            <CardTitle className="text-3xl">{orderStats.pending + orderStats.processing}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="outline" className="text-yellow-600">
                {orderStats.pending} Pending
              </Badge>
              <Badge variant="outline" className="text-blue-600">
                {orderStats.processing} Processing
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Fulfillment Split</CardDescription>
            <CardTitle className="text-3xl">{orderStats.fbaOrders + orderStats.fbmOrders}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                {orderStats.fbaOrders} FBA
              </Badge>
              <Badge variant="outline" className="bg-purple-100 text-purple-800">
                {orderStats.fbmOrders} FBM
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className="text-3xl">${orderStats.totalRevenue.toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <TrendingUp className="h-4 w-4" />
              <span>+12.5% vs last week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <Label>Search Orders</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Order # or customer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label>Marketplace</Label>
              <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Marketplaces</SelectItem>
                  <SelectItem value="Amazon US">Amazon US</SelectItem>
                  <SelectItem value="eBay US">eBay US</SelectItem>
                  <SelectItem value="Walmart US">Walmart US</SelectItem>
                  <SelectItem value="Shopee Singapore">Shopee Singapore</SelectItem>
                  <SelectItem value="Lazada Malaysia">Lazada Malaysia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Region</Label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="North America">North America</SelectItem>
                  <SelectItem value="Europe">Europe</SelectItem>
                  <SelectItem value="Southeast Asia">Southeast Asia</SelectItem>
                  <SelectItem value="East Asia">East Asia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="returned">Returned</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Fulfillment</Label>
              <Select value={selectedFulfillment} onValueChange={setSelectedFulfillment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="FBA">FBA</SelectItem>
                  <SelectItem value="FBM">FBM</SelectItem>
                  <SelectItem value="Dropship">Dropship</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          <CardDescription>
            View and manage all orders across marketplaces
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Marketplace</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Fulfillment</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <code className="text-sm">{order.orderNumber}</code>
                    </div>
                  </TableCell>
                  <TableCell>{order.customer}</TableCell>
                  <TableCell>{order.marketplace}</TableCell>
                  <TableCell>{order.region}</TableCell>
                  <TableCell className="text-sm text-gray-600">{order.orderDate}</TableCell>
                  <TableCell>{getStatusBadge(order.status)}</TableCell>
                  <TableCell>{getFulfillmentBadge(order.fulfillmentMethod)}</TableCell>
                  <TableCell className="text-right">
                    {order.currency} {order.totalAmount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Order Details: {order.orderNumber}</DialogTitle>
                            <DialogDescription>
                              Complete order information and tracking
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Customer</Label>
                                <p>{order.customer}</p>
                              </div>
                              <div>
                                <Label>Order Date</Label>
                                <p>{order.orderDate}</p>
                              </div>
                              <div>
                                <Label>Marketplace</Label>
                                <p>{order.marketplace}</p>
                              </div>
                              <div>
                                <Label>Region</Label>
                                <p>{order.region}</p>
                              </div>
                              <div>
                                <Label>Status</Label>
                                <div>{getStatusBadge(order.status)}</div>
                              </div>
                              <div>
                                <Label>Fulfillment Method</Label>
                                <div>{getFulfillmentBadge(order.fulfillmentMethod)}</div>
                              </div>
                              {order.trackingNumber && (
                                <>
                                  <div>
                                    <Label>Tracking Number</Label>
                                    <p className="flex items-center gap-2">
                                      <code className="text-sm">{order.trackingNumber}</code>
                                      <ExternalLink className="h-3 w-3" />
                                    </p>
                                  </div>
                                  <div>
                                    <Label>Carrier</Label>
                                    <p>{order.shippingCarrier}</p>
                                  </div>
                                </>
                              )}
                            </div>

                            <div>
                              <Label>Order Items</Label>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>SKU</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Qty</TableHead>
                                    <TableHead className="text-right">Unit Price</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {order.items.map((item, idx) => (
                                    <TableRow key={idx}>
                                      <TableCell><code className="text-sm">{item.sku}</code></TableCell>
                                      <TableCell>{item.productName}</TableCell>
                                      <TableCell>{item.quantity}</TableCell>
                                      <TableCell className="text-right">
                                        {order.currency} {item.unitPrice.toFixed(2)}
                                      </TableCell>
                                      <TableCell className="text-right">
                                        {order.currency} {item.totalPrice.toFixed(2)}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t">
                              <div className="text-lg">Total Amount:</div>
                              <div className="text-2xl">
                                {order.currency} {order.totalAmount.toFixed(2)}
                              </div>
                            </div>

                            {order.fulfillmentMethod === 'FBM' && (
                              <Alert>
                                <PackageCheck className="h-4 w-4" />
                                <AlertDescription>
                                  <div className="flex items-center justify-between">
                                    <span>Enable Amazon FBA fulfillment for this order?</span>
                                    <Button 
                                      size="sm" 
                                      onClick={() => handleAutomatedFulfillment(order)}
                                    >
                                      Use Amazon FBA
                                    </Button>
                                  </div>
                                </AlertDescription>
                              </Alert>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                      {order.trackingNumber && (
                        <Button variant="ghost" size="sm">
                          <Truck className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Automated Fulfillment Settings</CardTitle>
          <CardDescription>
            Configure automated Amazon FBA fulfillment for orders from other marketplaces
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <PackageCheck className="h-4 w-4" />
            <AlertDescription>
              Enable automatic routing of eBay, Walmart, and other marketplace orders to Amazon FBA when inventory is available.
              This reduces shipping times and leverages Amazon's logistics network.
            </AlertDescription>
          </Alert>
          <div className="mt-4 flex gap-4">
            <Button variant="outline">Configure Auto-Fulfillment Rules</Button>
            <Button variant="outline">View Fulfillment Analytics</Button>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
