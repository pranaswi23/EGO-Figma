import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Checkbox } from "./ui/checkbox";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Plus, 
  Trash2, 
  CalendarIcon, 
  Building2, 
  Mail, 
  Phone, 
  User,
  Package,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Send,
  Eye
} from "lucide-react";
import { format } from "date-fns";

interface Brand {
  id: string;
  name: string;
  ein: string;
  totalPOs: number;
  pendingApproval: number;
  approved: number;
  totalValue: number;
  vendor: {
    name: string;
    email: string;
    phone: string;
  };
}

interface BrandPOManagementProps {
  brand: Brand;
  onBack: () => void;
  initialTab?: string;
  productInfo?: {
    sku: string;
    productName: string;
    reorderQuantity: number;
    currentStock: number;
    reorderPoint: number;
  };
}

interface POHistory {
  id: string;
  poNumber: string;
  date: string;
  status: 'Sent' | 'Confirmed' | 'Received' | 'Cancelled';
  total: number;
  items: number;
  pdfUrl?: string;
  createdDate?: string;
  receivedDate?: string | null;
  leadTime?: number | null;
}

interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  contactPerson: string;
  address: string;
  paymentTerms: string;
  leadTime: string;
  notes: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  currentStock: number;
  reorderPoint: number;
  unitCost: number;
  leadTime: number;
}

const mockPOHistory: POHistory[] = [
  {
    id: '1',
    poNumber: 'PO-2025-001',
    date: '2025-09-26',
    status: 'Received',
    total: 125000,
    items: 450,
    pdfUrl: '#',
    createdDate: '2025-09-10',
    receivedDate: '2025-09-26',
    leadTime: 16
  },
  {
    id: '2',
    poNumber: 'PO-2025-002',
    date: '2025-09-12',
    status: 'Received',
    total: 98000,
    items: 320,
    pdfUrl: '#',
    createdDate: '2025-08-25',
    receivedDate: '2025-09-12',
    leadTime: 18
  },
  {
    id: '3',
    poNumber: 'PO-2025-003',
    date: '2025-08-29',
    status: 'Received',
    total: 115000,
    items: 380,
    pdfUrl: '#',
    createdDate: '2025-08-15',
    receivedDate: '2025-08-29',
    leadTime: 14
  },
  {
    id: '4',
    poNumber: 'PO-2025-004',
    date: '2025-08-15',
    status: 'Confirmed',
    total: 132000,
    items: 425,
    pdfUrl: '#',
    createdDate: '2025-08-01',
    receivedDate: null,
    leadTime: null
  },
  {
    id: '5',
    poNumber: 'PO-2025-005',
    date: '2025-08-01',
    status: 'Received',
    total: 108000,
    items: 345,
    pdfUrl: '#',
    createdDate: '2025-07-18',
    receivedDate: '2025-08-01',
    leadTime: 14
  }
];

// Calculate average lead time from completed P.Os
const calculateAverageLeadTime = () => {
  const completedPOs = mockPOHistory.filter(po => po.status === 'Received' && po.leadTime !== null);
  if (completedPOs.length === 0) return 0;
  const totalLeadTime = completedPOs.reduce((sum, po) => sum + (po.leadTime || 0), 0);
  return Math.round(totalLeadTime / completedPOs.length);
};

const mockVendors: Vendor[] = [
  {
    id: '1',
    name: 'Samsung Global Supply',
    email: 'orders@samsung.com',
    phone: '+82-2-2255-0114',
    contactPerson: 'John Kim',
    address: '129 Samsung-ro, Yeongtong-gu, Suwon-si, Gyeonggi-do 16677, South Korea',
    paymentTerms: 'Net 60',
    leadTime: '8-10 weeks',
    notes: 'Primary vendor for all Samsung electronics. Preferred shipping: Ocean freight via Busan port.'
  },
  {
    id: '2',
    name: 'Samsung Regional Distribution',
    email: 'distribution@samsung-rd.com',
    phone: '+1-555-0123',
    contactPerson: 'Sarah Chen',
    address: '1500 Distribution Way, Los Angeles, CA 90015, USA',
    paymentTerms: 'Net 30',
    leadTime: '2-3 weeks',
    notes: 'Secondary vendor for urgent orders. Higher prices but faster delivery.'
  }
];

const mockProducts: Product[] = [
  {
    id: '1',
    sku: 'SAMSQ65-4K',
    name: '65" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
    currentStock: 45,
    reorderPoint: 50,
    unitCost: 425.00,
    leadTime: 8
  },
  {
    id: '2',
    sku: 'SAMSQ55-4K',
    name: '55" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
    currentStock: 32,
    reorderPoint: 40,
    unitCost: 325.00,
    leadTime: 8
  },
  {
    id: '3',
    sku: 'SAM-SB-Q800',
    name: 'Samsung Q800 Soundbar with Dolby Atmos',
    currentStock: 78,
    reorderPoint: 60,
    unitCost: 185.00,
    leadTime: 6
  },
  {
    id: '4',
    sku: 'SAM-FR-RF28',
    name: 'Samsung 28 Cu Ft French Door Refrigerator',
    currentStock: 12,
    reorderPoint: 15,
    unitCost: 950.00,
    leadTime: 10
  },
  {
    id: '5',
    sku: 'SAM-WM-WF50',
    name: 'Samsung Front Load Washer 5.0 Cu Ft',
    currentStock: 8,
    reorderPoint: 12,
    unitCost: 475.00,
    leadTime: 10
  }
];

export default function BrandPOManagement({ brand, onBack, initialTab, productInfo }: BrandPOManagementProps) {
  // If productInfo is provided, default to 'create' tab
  const [currentTab, setCurrentTab] = useState(productInfo ? 'create' : (initialTab || 'overview'));
  
  // Pre-fill product if coming from inventory
  const initialProducts = productInfo ? {
    [productInfo.sku]: productInfo.reorderQuantity
  } : {};
  
  const [selectedProducts, setSelectedProducts] = useState<{ [key: string]: number }>(initialProducts);
  const [scheduledDate, setScheduledDate] = useState<Date>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [poNotes, setPONotes] = useState(
    productInfo 
      ? `Low Stock Reorder - ${productInfo.productName}\nCurrent Stock: ${productInfo.currentStock} units\nReorder Point: ${productInfo.reorderPoint} units`
      : ''
  );
  const [selectedVendors, setSelectedVendors] = useState<string[]>([mockVendors[0].id]);
  const [sendToAllVendors, setSendToAllVendors] = useState(false);
  
  // Calculate average lead time
  const averageLeadTime = calculateAverageLeadTime();

  const handleProductToggle = (productId: string, quantity: number) => {
    setSelectedProducts(prev => {
      if (quantity === 0) {
        const newState = { ...prev };
        delete newState[productId];
        return newState;
      }
      return { ...prev, [productId]: quantity };
    });
  };

  const calculatePOTotal = () => {
    return Object.entries(selectedProducts).reduce((total, [productId, quantity]) => {
      const product = mockProducts.find(p => p.id === productId);
      return total + (product ? product.unitCost * quantity : 0);
    }, 0);
  };

  const handleDownloadPO = (po: POHistory) => {
    // In a real app, this would download the actual PDF
    console.log('Downloading PO:', po.poNumber);
    alert(`Downloading ${po.poNumber}.pdf`);
  };

  const handleCreatePO = () => {
    const selectedCount = Object.keys(selectedProducts).length;
    const total = calculatePOTotal();
    const vendorsToSend = sendToAllVendors ? mockVendors : mockVendors.filter(v => selectedVendors.includes(v.id));
    
    const vendorNames = vendorsToSend.map(v => v.name).join(', ');
    alert(`Creating and sending PO to ${vendorsToSend.length} vendor(s):\n${vendorNames}\n\n${selectedCount} products for a total of ${total.toFixed(2)}\n\nEach vendor will receive:\n- Product list with quantities\n- Pricing information\n- Delivery requirements\n- Payment terms`);
    
    setSelectedProducts({});
    setPONotes('');
    setSendToAllVendors(false);
    setSelectedVendors([mockVendors[0].id]);
  };

  const handleSchedulePO = () => {
    if (!scheduledDate) {
      alert('Please select a date');
      return;
    }
    const selectedCount = Object.keys(selectedProducts).length;
    const total = calculatePOTotal();
    const vendorsToSend = sendToAllVendors ? mockVendors : mockVendors.filter(v => selectedVendors.includes(v.id));
    const vendorNames = vendorsToSend.map(v => v.name).join(', ');
    
    alert(`Scheduled PO for ${format(scheduledDate, 'PPP')}\n\nSending to ${vendorsToSend.length} vendor(s):\n${vendorNames}\n\n${selectedCount} products for a total of ${total.toFixed(2)}`);
    
    setSelectedProducts({});
    setScheduledDate(undefined);
    setPONotes('');
    setSendToAllVendors(false);
    setSelectedVendors([mockVendors[0].id]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Received':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Sent':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to All Brands
              </Button>
              <div>
                <h1 className="text-2xl flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-primary" />
                  {brand.name}
                </h1>
                <p className="text-sm text-muted-foreground">EIN: {brand.ein}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {brand.pendingApproval > 0 && (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                  {brand.pendingApproval} Pending Approval
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Tabs */}
      <div className="container mx-auto px-6 py-8 h-[calc(100vh-80px)] overflow-y-auto">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">P.O Overview</TabsTrigger>
            <TabsTrigger value="history">History of P.Os</TabsTrigger>
            <TabsTrigger value="create">Create a P.O</TabsTrigger>
            <TabsTrigger value="vendors">Vendor Information</TabsTrigger>
            <TabsTrigger value="schedule">Schedule a P.O</TabsTrigger>
          </TabsList>

          {/* P.O Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Total P.Os
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl">{brand.totalPOs}</div>
                  <p className="text-xs text-muted-foreground mt-1">All time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Pending Approval
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-amber-600">{brand.pendingApproval}</div>
                  <p className="text-xs text-muted-foreground mt-1">Awaiting review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Approved P.Os
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-green-600">{brand.approved}</div>
                  <p className="text-xs text-muted-foreground mt-1">Ready to send</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Total Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl">${(brand.totalValue / 1000).toFixed(0)}K</div>
                  <p className="text-xs text-muted-foreground mt-1">All P.Os combined</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    Avg. Lead Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-blue-600">{averageLeadTime} days</div>
                  <p className="text-xs text-muted-foreground mt-1">Order to delivery</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Purchase Orders</CardTitle>
                <CardDescription>Last 5 purchase orders for {brand.name} with lead time tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>P.O Number</TableHead>
                      <TableHead>Created Date</TableHead>
                      <TableHead>Received Date</TableHead>
                      <TableHead>Lead Time</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPOHistory.slice(0, 5).map((po) => (
                      <TableRow key={po.id}>
                        <TableCell className="font-medium">{po.poNumber}</TableCell>
                        <TableCell>{po.createdDate}</TableCell>
                        <TableCell>{po.receivedDate || '-'}</TableCell>
                        <TableCell>
                          {po.leadTime ? (
                            <Badge variant="outline" className="bg-blue-50 text-blue-800 border-blue-200">
                              {po.leadTime} days
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">Pending</span>
                          )}
                        </TableCell>
                        <TableCell>{po.items} units</TableCell>
                        <TableCell>${po.total.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(po.status)}>
                            {po.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History of P.Os Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Purchase Order History</CardTitle>
                <CardDescription>All previous purchase orders with lead time data and downloadable PDFs</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>P.O Number</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Received</TableHead>
                      <TableHead>Lead Time</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockPOHistory.map((po) => (
                      <TableRow key={po.id}>
                        <TableCell className="font-medium">{po.poNumber}</TableCell>
                        <TableCell>{po.createdDate}</TableCell>
                        <TableCell>{po.receivedDate || '-'}</TableCell>
                        <TableCell>
                          {po.leadTime ? (
                            <Badge 
                              variant="outline" 
                              className={
                                po.leadTime <= 14 
                                  ? 'bg-green-50 text-green-800 border-green-200'
                                  : po.leadTime <= 18
                                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                                  : 'bg-orange-50 text-orange-800 border-orange-200'
                              }
                            >
                              {po.leadTime} days
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">In progress</span>
                          )}
                        </TableCell>
                        <TableCell>{po.items} units</TableCell>
                        <TableCell>${po.total.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(po.status)}>
                            {po.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => alert(`Viewing details for ${po.poNumber}`)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDownloadPO(po)}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Download PDF
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Create a P.O Tab */}
          <TabsContent value="create" className="space-y-6">
            {/* Product Info Alert from Inventory */}
            {productInfo && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-2 border-amber-400 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-3">
                  <div className="bg-amber-100 dark:bg-amber-900 p-2 rounded-full">
                    <Package className="h-5 w-5 text-amber-700 dark:text-amber-300" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                      Low Stock Alert - Quick P.O. Created
                    </h3>
                    <div className="space-y-1 text-sm text-amber-800 dark:text-amber-200">
                      <p><strong>Product:</strong> {productInfo.productName}</p>
                      <p><strong>SKU:</strong> {productInfo.sku}</p>
                      <p className="flex items-center gap-4">
                        <span><strong>Current Stock:</strong> <span className="text-red-600 dark:text-red-400">{productInfo.currentStock} units</span></span>
                        <span><strong>Reorder Point:</strong> {productInfo.reorderPoint} units</span>
                      </p>
                      <p><strong>Suggested Order Quantity:</strong> <span className="text-green-600 dark:text-green-400">{productInfo.reorderQuantity} units</span></p>
                    </div>
                    <div className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                      💡 The product has been pre-selected below with the recommended quantity.
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <Card>
              <CardHeader>
                <CardTitle>Create New Purchase Order</CardTitle>
                <CardDescription>Select products and quantities for {brand.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Vendor Selection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Select Vendor(s)</Label>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="send-all-vendors"
                        checked={sendToAllVendors}
                        onCheckedChange={(checked) => {
                          setSendToAllVendors(checked as boolean);
                          if (checked) {
                            setSelectedVendors(mockVendors.map(v => v.id));
                          } else {
                            setSelectedVendors([mockVendors[0].id]);
                          }
                        }}
                      />
                      <Label htmlFor="send-all-vendors" className="font-normal cursor-pointer">
                        Send to all vendors
                      </Label>
                    </div>
                  </div>
                  
                  {!sendToAllVendors ? (
                    <div className="space-y-3">
                      {mockVendors.map(vendor => (
                        <div 
                          key={vendor.id}
                          className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                          onClick={() => {
                            setSelectedVendors(prev => 
                              prev.includes(vendor.id)
                                ? prev.filter(id => id !== vendor.id)
                                : [...prev, vendor.id]
                            );
                          }}
                        >
                          <Checkbox 
                            checked={selectedVendors.includes(vendor.id)}
                            onCheckedChange={() => {}}
                          />
                          <div className="flex-1">
                            <div className="font-medium">{vendor.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {vendor.leadTime} lead time • {vendor.paymentTerms}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-blue-800 mb-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">Sending to all {mockVendors.length} vendors</span>
                      </div>
                      <div className="text-sm text-blue-700 space-y-1">
                        {mockVendors.map(vendor => (
                          <div key={vendor.id}>• {vendor.name}</div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {selectedVendors.length === 0 && !sendToAllVendors && (
                    <div className="text-sm text-destructive">
                      Please select at least one vendor
                    </div>
                  )}
                </div>

                {/* Product Selection */}
                <div className="space-y-4">
                  <Label>Select Products</Label>
                  <div className="border rounded-lg divide-y">
                    {mockProducts.map((product) => (
                      <div key={product.id} className="p-4 hover:bg-muted/50">
                        <div className="flex items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="font-medium">{product.name}</div>
                                <div className="text-sm text-muted-foreground">SKU: {product.sku}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">${product.unitCost}</div>
                                <div className="text-sm text-muted-foreground">per unit</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Current Stock: </span>
                                <span className={product.currentStock < product.reorderPoint ? 'text-destructive font-medium' : ''}>
                                  {product.currentStock}
                                </span>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Reorder Point: </span>
                                {product.reorderPoint}
                              </div>
                              <div>
                                <span className="text-muted-foreground">Lead Time: </span>
                                {product.leadTime} weeks
                              </div>
                            </div>
                            <div className="flex items-center gap-4 mt-3">
                              <Label htmlFor={`qty-${product.id}`} className="text-sm">Quantity:</Label>
                              <Input
                                id={`qty-${product.id}`}
                                type="number"
                                min="0"
                                placeholder="0"
                                className="w-32"
                                value={selectedProducts[product.id] || ''}
                                onChange={(e) => handleProductToggle(product.id, parseInt(e.target.value) || 0)}
                              />
                              {selectedProducts[product.id] && (
                                <div className="text-sm font-medium">
                                  Subtotal: ${(product.unitCost * selectedProducts[product.id]).toFixed(2)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* P.O Notes */}
                <div className="space-y-2">
                  <Label>P.O Notes (Optional)</Label>
                  <Textarea
                    placeholder="Add any special instructions or notes for this purchase order..."
                    value={poNotes}
                    onChange={(e) => setPONotes(e.target.value)}
                    rows={4}
                  />
                </div>

                {/* Summary */}
                {Object.keys(selectedProducts).length > 0 && (selectedVendors.length > 0 || sendToAllVendors) && (
                  <div className="border-t pt-4">
                    <div className="bg-muted/50 p-4 rounded-lg mb-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-muted-foreground">Selected Products</div>
                          <div className="text-2xl">{Object.keys(selectedProducts).length} items</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Total Order Value</div>
                          <div className="text-2xl">${calculatePOTotal().toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="pt-3 border-t">
                        <div className="text-sm text-muted-foreground mb-1">
                          Sending to {sendToAllVendors ? mockVendors.length : selectedVendors.length} vendor{(sendToAllVendors ? mockVendors.length : selectedVendors.length) > 1 ? 's' : ''}
                        </div>
                        <div className="text-sm font-medium">
                          {sendToAllVendors 
                            ? mockVendors.map(v => v.name).join(', ')
                            : mockVendors.filter(v => selectedVendors.includes(v.id)).map(v => v.name).join(', ')
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1" 
                        onClick={handleCreatePO}
                        disabled={!sendToAllVendors && selectedVendors.length === 0}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Create & Send to {sendToAllVendors ? mockVendors.length : selectedVendors.length} Vendor{(sendToAllVendors ? mockVendors.length : selectedVendors.length) > 1 ? 's' : ''}
                      </Button>
                      <Button variant="outline" onClick={() => {
                        setSelectedProducts({});
                        setPONotes('');
                        setSendToAllVendors(false);
                        setSelectedVendors([mockVendors[0].id]);
                      }}>
                        Clear All
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vendor Information Tab */}
          <TabsContent value="vendors" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mockVendors.map((vendor) => (
                <Card key={vendor.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      {vendor.name}
                    </CardTitle>
                    <CardDescription>
                      {vendor.id === '1' ? 'Primary Vendor' : 'Secondary Vendor'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Contact Person</div>
                          <div className="font-medium">{vendor.contactPerson}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Email</div>
                          <div className="font-medium">{vendor.email}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Phone</div>
                          <div className="font-medium">{vendor.phone}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Address</div>
                          <div className="font-medium">{vendor.address}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Payment Terms</div>
                          <div className="font-medium">{vendor.paymentTerms}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div>
                          <div className="text-sm text-muted-foreground">Lead Time</div>
                          <div className="font-medium">{vendor.leadTime}</div>
                        </div>
                      </div>
                    </div>

                    {vendor.notes && (
                      <div className="pt-3 border-t">
                        <div className="text-sm text-muted-foreground mb-1">Notes</div>
                        <div className="text-sm">{vendor.notes}</div>
                      </div>
                    )}

                    <div className="pt-3 border-t flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Mail className="h-4 w-4 mr-2" />
                        Email Vendor
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit Info
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Add New Vendor</CardTitle>
                <CardDescription>Add another vendor for {brand.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Vendor
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule a P.O Tab */}
          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Schedule Purchase Order</CardTitle>
                <CardDescription>Create a purchase order to be sent at a future date</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Date Selection */}
                <div className="space-y-2">
                  <Label>Schedule Date</Label>
                  <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {scheduledDate ? format(scheduledDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={scheduledDate}
                        onSelect={(date) => {
                          setScheduledDate(date);
                          setShowCalendar(false);
                        }}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <p className="text-sm text-muted-foreground">
                    The purchase order will be automatically created and sent on this date
                  </p>
                </div>

                {/* Vendor Selection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Select Vendor(s)</Label>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="schedule-send-all-vendors"
                        checked={sendToAllVendors}
                        onCheckedChange={(checked) => {
                          setSendToAllVendors(checked as boolean);
                          if (checked) {
                            setSelectedVendors(mockVendors.map(v => v.id));
                          } else {
                            setSelectedVendors([mockVendors[0].id]);
                          }
                        }}
                      />
                      <Label htmlFor="schedule-send-all-vendors" className="font-normal cursor-pointer">
                        Send to all vendors
                      </Label>
                    </div>
                  </div>
                  
                  {!sendToAllVendors ? (
                    <div className="space-y-3">
                      {mockVendors.map(vendor => (
                        <div 
                          key={vendor.id}
                          className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                          onClick={() => {
                            setSelectedVendors(prev => 
                              prev.includes(vendor.id)
                                ? prev.filter(id => id !== vendor.id)
                                : [...prev, vendor.id]
                            );
                          }}
                        >
                          <Checkbox 
                            checked={selectedVendors.includes(vendor.id)}
                            onCheckedChange={() => {}}
                          />
                          <div className="flex-1">
                            <div className="font-medium">{vendor.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {vendor.leadTime} lead time • {vendor.paymentTerms}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-blue-800 mb-2">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">Sending to all {mockVendors.length} vendors</span>
                      </div>
                      <div className="text-sm text-blue-700 space-y-1">
                        {mockVendors.map(vendor => (
                          <div key={vendor.id}>• {vendor.name}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Product Selection */}
                <div className="space-y-4">
                  <Label>Select Products</Label>
                  <div className="border rounded-lg divide-y max-h-[400px] overflow-y-auto">
                    {mockProducts.map((product) => (
                      <div key={product.id} className="p-4 hover:bg-muted/50">
                        <div className="flex items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="font-medium">{product.name}</div>
                                <div className="text-sm text-muted-foreground">SKU: {product.sku}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">${product.unitCost}</div>
                                <div className="text-sm text-muted-foreground">per unit</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 mt-3">
                              <Label htmlFor={`schedule-qty-${product.id}`} className="text-sm">Quantity:</Label>
                              <Input
                                id={`schedule-qty-${product.id}`}
                                type="number"
                                min="0"
                                placeholder="0"
                                className="w-32"
                                value={selectedProducts[product.id] || ''}
                                onChange={(e) => handleProductToggle(product.id, parseInt(e.target.value) || 0)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* P.O Notes */}
                <div className="space-y-2">
                  <Label>P.O Notes (Optional)</Label>
                  <Textarea
                    placeholder="Add any special instructions or notes for this scheduled purchase order..."
                    value={poNotes}
                    onChange={(e) => setPONotes(e.target.value)}
                    rows={4}
                  />
                </div>

                {/* Summary & Action */}
                {scheduledDate && Object.keys(selectedProducts).length > 0 && (selectedVendors.length > 0 || sendToAllVendors) && (
                  <div className="border-t pt-4">
                    <div className="bg-muted p-4 rounded-lg mb-4 space-y-3">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-sm text-muted-foreground">Scheduled Date</div>
                          <div className="font-medium">{format(scheduledDate, "PPP")}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Products</div>
                          <div className="font-medium">{Object.keys(selectedProducts).length} items</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Total Value</div>
                          <div className="font-medium">${calculatePOTotal().toFixed(2)}</div>
                        </div>
                      </div>
                      <div className="pt-3 border-t">
                        <div className="text-sm text-muted-foreground mb-1">
                          Sending to {sendToAllVendors ? mockVendors.length : selectedVendors.length} vendor{(sendToAllVendors ? mockVendors.length : selectedVendors.length) > 1 ? 's' : ''}
                        </div>
                        <div className="text-sm font-medium">
                          {sendToAllVendors 
                            ? mockVendors.map(v => v.name).join(', ')
                            : mockVendors.filter(v => selectedVendors.includes(v.id)).map(v => v.name).join(', ')
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1" 
                        onClick={handleSchedulePO}
                        disabled={!sendToAllVendors && selectedVendors.length === 0}
                      >
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        Schedule for {sendToAllVendors ? mockVendors.length : selectedVendors.length} Vendor{(sendToAllVendors ? mockVendors.length : selectedVendors.length) > 1 ? 's' : ''}
                      </Button>
                      <Button variant="outline" onClick={() => {
                        setSelectedProducts({});
                        setScheduledDate(undefined);
                        setPONotes('');
                        setSendToAllVendors(false);
                        setSelectedVendors([mockVendors[0].id]);
                      }}>
                        Clear All
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Scheduled POs */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Scheduled P.Os</CardTitle>
                <CardDescription>Purchase orders scheduled for future dates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No scheduled purchase orders</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
