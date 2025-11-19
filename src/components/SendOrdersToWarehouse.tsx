import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Switch } from "./ui/switch";
import { Alert, AlertDescription } from "./ui/alert";
import { Checkbox } from "./ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { 
  ArrowLeft, 
  Send, 
  Package, 
  Warehouse, 
  Info,
  CheckCircle,
  Clock,
  FileText,
  Truck,
  MapPin,
  Box,
  ArrowRight,
  Plus,
  Tag,
  ShoppingCart,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface SendOrdersToWarehouseProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
}

interface POProduct {
  id: string;
  poNumber: string;
  brandName: string;
  sku: string;
  productName: string;
  quantity: number;
  marketplace: string;
  createdDate: string;
  status: 'pending' | 'sent' | 'in-prep' | 'ready';
}

interface WarehouseOrder {
  id: string;
  orderNumber: string;
  poNumbers: string[];
  marketplace: string;
  brandName: string;
  totalItems: number;
  totalUnits: number;
  prepInstructions: string;
  specialRequirements: string[];
  status: 'draft' | 'sent' | 'in-prep' | 'completed';
  createdAt: string;
  sentAt?: string;
  completedAt?: string;
}

const marketplaces = [
  { id: 'amazon-us', name: 'Amazon US', code: 'AMZN-US' },
  { id: 'amazon-uk', name: 'Amazon UK', code: 'AMZN-UK' },
  { id: 'amazon-ca', name: 'Amazon CA', code: 'AMZN-CA' },
  { id: 'amazon-de', name: 'Amazon DE', code: 'AMZN-DE' },
  { id: 'walmart', name: 'Walmart', code: 'WMT' },
  { id: 'ebay', name: 'eBay', code: 'EBAY' },
  { id: 'tiktok', name: 'TikTok Shop', code: 'TKTK' },
  { id: 'shopify', name: 'Shopify', code: 'SHPF' }
];

const prepInstructionTemplates = {
  'amazon-us': `Amazon FBA Prep Requirements:
1. Apply FNSKU labels to each unit (barcode must be scannable)
2. Poly bag items if required (suffocation warning for bags >5 mils)
3. Bubble wrap fragile items
4. Box products - maximum 50 lbs per box
5. Apply Amazon FBA box labels to all cartons
6. Palletize shipments over 6 cartons (max 1500 lbs per pallet)
7. Include packing list inside master carton
8. Ship to designated Amazon FC as per shipping plan`,
  
  'amazon-uk': `Amazon UK FBA Prep Requirements:
1. Apply FNSKU labels (UK format)
2. Use CE marking where applicable
3. Poly bag with UK suffocation warning
4. Maximum 23kg per box
5. Apply FBA box labels (UK format)
6. Include EORI number documentation
7. Pallet requirements: 1200mm x 1000mm (Euro pallet)`,
  
  'walmart': `Walmart WFS Prep Requirements:
1. Apply Walmart barcode labels
2. Products must be in retail-ready packaging
3. Box items securely - max 45 lbs per carton
4. Apply Walmart shipping labels
5. Use standard GS1 barcodes
6. Include ASN (Advance Ship Notice) documentation
7. Ship to designated Walmart FC`,
  
  'ebay': `eBay Standard Prep:
1. Pack items securely with bubble wrap/padding
2. Use branded or neutral packaging
3. Include packing slip with eBay order number
4. Apply shipping label clearly visible
5. Seal boxes securely with packing tape
6. Add tracking number to eBay order`,
  
  'tiktok': `TikTok Shop Fulfillment Prep:
1. Use TikTok approved packaging materials
2. Apply TikTok barcode labels
3. Pack items according to TikTok guidelines
4. Include TikTok packing slip
5. Maximum 30 lbs per package
6. Ship to TikTok fulfillment center`,
  
  'shopify': `Shopify Direct Fulfillment:
1. Use branded packaging (include brand logo)
2. Pack items securely
3. Include custom packing slip with order details
4. Add marketing materials if requested
5. Apply shipping label
6. Use premium packaging for gift orders`
};

const mockPOProducts: POProduct[] = [
  {
    id: 'pop-1',
    poNumber: 'PO-2025-001',
    brandName: 'Samsung Electronics',
    sku: 'SAMSQ65-4K',
    productName: '65" UHD Samsung Television',
    quantity: 100,
    marketplace: 'Amazon US',
    createdDate: '2025-10-10',
    status: 'pending'
  },
  {
    id: 'pop-2',
    poNumber: 'PO-2025-001',
    brandName: 'Samsung Electronics',
    sku: 'SAMSQ55-4K',
    productName: '55" UHD Samsung Television',
    quantity: 150,
    marketplace: 'Amazon US',
    createdDate: '2025-10-10',
    status: 'pending'
  },
  {
    id: 'pop-3',
    poNumber: 'PO-2025-002',
    brandName: 'LG Electronics',
    sku: 'LG-OLED65',
    productName: 'LG 65" OLED TV',
    quantity: 80,
    marketplace: 'Walmart',
    createdDate: '2025-10-11',
    status: 'pending'
  },
  {
    id: 'pop-4',
    poNumber: 'PO-2025-003',
    brandName: 'Sony Corporation',
    sku: 'SONY-A95K',
    productName: 'Sony A95K 65" OLED TV',
    quantity: 50,
    marketplace: 'Amazon UK',
    createdDate: '2025-10-11',
    status: 'pending'
  }
];

export default function SendOrdersToWarehouse({ onBack, onNavigate }: SendOrdersToWarehouseProps) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [orders, setOrders] = useState<WarehouseOrder[]>([]);
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('all');
  const [customInstructions, setCustomInstructions] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState({
    fragileHandling: false,
    expeditedPrep: false,
    qualityCheck: false,
    customLabeling: false
  });

  const filteredProducts = mockPOProducts.filter(product => 
    selectedMarketplace === 'all' || product.marketplace === selectedMarketplace
  );

  const handleSelectProduct = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map(p => p.id));
    }
  };

  const getMarketplaceTemplate = () => {
    if (!selectedTemplate) return '';
    const marketplace = marketplaces.find(m => m.name === selectedTemplate);
    if (!marketplace) return '';
    return prepInstructionTemplates[marketplace.id as keyof typeof prepInstructionTemplates] || '';
  };

  const handleCreateOrder = () => {
    if (selectedProducts.length === 0) {
      toast.error('Please select at least one product');
      return;
    }

    const selectedProductData = mockPOProducts.filter(p => selectedProducts.includes(p.id));
    const marketplace = selectedProductData[0]?.marketplace || '';
    const brandName = selectedProductData[0]?.brandName || '';
    const poNumbers = [...new Set(selectedProductData.map(p => p.poNumber))];
    
    const instructions = customInstructions || getMarketplaceTemplate();
    
    if (!instructions.trim()) {
      toast.error('Please provide prep instructions or select a template');
      return;
    }

    const specialReqs = Object.entries(specialRequirements)
      .filter(([_, value]) => value)
      .map(([key]) => key.replace(/([A-Z])/g, ' $1').trim());

    const newOrder: WarehouseOrder = {
      id: `wo-${Date.now()}`,
      orderNumber: `WO-${Date.now().toString().slice(-6)}`,
      poNumbers,
      marketplace,
      brandName,
      totalItems: selectedProductData.length,
      totalUnits: selectedProductData.reduce((sum, p) => sum + p.quantity, 0),
      prepInstructions: instructions,
      specialRequirements: specialReqs,
      status: 'sent',
      createdAt: new Date().toISOString().split('T')[0],
      sentAt: new Date().toISOString().split('T')[0]
    };

    setOrders(prev => [...prev, newOrder]);
    toast.success(`Order ${newOrder.orderNumber} sent to warehouse successfully!`);
    
    // Reset form
    setSelectedProducts([]);
    setCustomInstructions('');
    setSelectedTemplate('');
    setSpecialRequirements({
      fragileHandling: false,
      expeditedPrep: false,
      qualityCheck: false,
      customLabeling: false
    });
    setShowCreateDialog(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'sent':
      case 'draft':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-prep':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'ready':
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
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
                Back
              </Button>
              <div>
                <h1 className="text-2xl flex items-center gap-2">
                  <Warehouse className="h-6 w-6 text-primary" />
                  Send Orders to Warehouse
                </h1>
                <p className="text-sm text-muted-foreground">
                  Send P.O. products to your warehouse with marketplace-specific prep instructions
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 h-[calc(100vh-80px)] overflow-y-auto">
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">
              <Package className="h-4 w-4 mr-2" />
              P.O Products
            </TabsTrigger>
            <TabsTrigger value="orders">
              <FileText className="h-4 w-4 mr-2" />
              Warehouse Orders
              {orders.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {orders.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* P.O Products Tab */}
          <TabsContent value="products" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Filter Products</CardTitle>
                <CardDescription>Select products from approved P.Os to send to warehouse</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Label>Marketplace</Label>
                    <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Marketplaces</SelectItem>
                        {marketplaces.map(mp => (
                          <SelectItem key={mp.id} value={mp.name}>{mp.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end gap-2">
                    <Button 
                      variant="outline"
                      onClick={handleSelectAll}
                    >
                      {selectedProducts.length === filteredProducts.length ? 'Deselect All' : 'Select All'}
                    </Button>
                    <Button 
                      onClick={() => setShowCreateDialog(true)}
                      disabled={selectedProducts.length === 0}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Create Warehouse Order ({selectedProducts.length})
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Products List */}
            <Card>
              <CardHeader>
                <CardTitle>Available P.O Products</CardTitle>
                <CardDescription>
                  Products from approved purchase orders ready to send to warehouse
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No products available</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedProducts.length === filteredProducts.length}
                            onCheckedChange={handleSelectAll}
                          />
                        </TableHead>
                        <TableHead>P.O Number</TableHead>
                        <TableHead>Brand</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Marketplace</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedProducts.includes(product.id)}
                              onCheckedChange={() => handleSelectProduct(product.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{product.poNumber}</TableCell>
                          <TableCell>{product.brandName}</TableCell>
                          <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                          <TableCell>{product.productName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{product.marketplace}</Badge>
                          </TableCell>
                          <TableCell>{product.quantity} units</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(product.status)}>
                              {product.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Warehouse Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Warehouse Orders</CardTitle>
                <CardDescription>Orders sent to your warehouse for prep and fulfillment</CardDescription>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No warehouse orders yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Card key={order.id} className="border-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                              <CardDescription className="flex items-center gap-2 mt-1">
                                <span>{order.brandName}</span>
                                <span>•</span>
                                <Badge variant="outline">{order.marketplace}</Badge>
                              </CardDescription>
                            </div>
                            <Badge variant="outline" className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <div className="text-muted-foreground">P.O Numbers</div>
                              <div className="font-medium">{order.poNumbers.join(', ')}</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">Total Items</div>
                              <div className="font-medium">{order.totalItems} SKUs</div>
                            </div>
                            <div>
                              <div className="text-muted-foreground">Total Units</div>
                              <div className="font-medium">{order.totalUnits} units</div>
                            </div>
                          </div>

                          {order.specialRequirements.length > 0 && (
                            <div>
                              <Label className="text-sm">Special Requirements</Label>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {order.specialRequirements.map((req, idx) => (
                                  <Badge key={idx} variant="secondary">
                                    {req}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div>
                            <Label className="text-sm">Prep Instructions</Label>
                            <div className="mt-2 p-3 bg-muted/50 rounded-lg text-sm whitespace-pre-line">
                              {order.prepInstructions}
                            </div>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Created: {order.createdAt}
                            </div>
                            {order.sentAt && (
                              <div className="flex items-center gap-1">
                                <Send className="h-4 w-4" />
                                Sent: {order.sentAt}
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Warehouse Order Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Warehouse Order</DialogTitle>
            <DialogDescription>
              Provide prep instructions for {selectedProducts.length} selected product(s)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Selected Products Summary */}
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Package className="h-4 w-4" />
                <span className="font-medium">Selected Products</span>
              </div>
              <div className="text-sm space-y-1">
                {mockPOProducts.filter(p => selectedProducts.includes(p.id)).map(product => (
                  <div key={product.id} className="flex items-center justify-between">
                    <span>{product.productName}</span>
                    <span className="text-muted-foreground">{product.quantity} units</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Prep Instruction Template */}
            <div className="space-y-2">
              <Label>Select Marketplace Template</Label>
              <Select value={selectedTemplate} onValueChange={(value) => {
                setSelectedTemplate(value);
                setCustomInstructions('');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a marketplace template..." />
                </SelectTrigger>
                <SelectContent>
                  {marketplaces.map(mp => (
                    <SelectItem key={mp.id} value={mp.name}>{mp.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Select a marketplace to load standard prep instructions
              </p>
            </div>

            {/* Prep Instructions */}
            <div className="space-y-2">
              <Label>Prep Instructions</Label>
              <Textarea
                placeholder="Enter detailed prep instructions for warehouse team..."
                value={customInstructions || getMarketplaceTemplate()}
                onChange={(e) => setCustomInstructions(e.target.value)}
                rows={12}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Provide detailed step-by-step prep instructions for your warehouse team
              </p>
            </div>

            {/* Special Requirements */}
            <div className="space-y-3">
              <Label>Special Requirements</Label>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="fragile"
                    checked={specialRequirements.fragileHandling}
                    onCheckedChange={(checked) => 
                      setSpecialRequirements(prev => ({ ...prev, fragileHandling: checked as boolean }))
                    }
                  />
                  <Label htmlFor="fragile" className="font-normal cursor-pointer">
                    Fragile - Handle with Care
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="expedited"
                    checked={specialRequirements.expeditedPrep}
                    onCheckedChange={(checked) => 
                      setSpecialRequirements(prev => ({ ...prev, expeditedPrep: checked as boolean }))
                    }
                  />
                  <Label htmlFor="expedited" className="font-normal cursor-pointer">
                    Expedited Prep Required
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="quality"
                    checked={specialRequirements.qualityCheck}
                    onCheckedChange={(checked) => 
                      setSpecialRequirements(prev => ({ ...prev, qualityCheck: checked as boolean }))
                    }
                  />
                  <Label htmlFor="quality" className="font-normal cursor-pointer">
                    Quality Check Required
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="labeling"
                    checked={specialRequirements.customLabeling}
                    onCheckedChange={(checked) => 
                      setSpecialRequirements(prev => ({ ...prev, customLabeling: checked as boolean }))
                    }
                  />
                  <Label htmlFor="labeling" className="font-normal cursor-pointer">
                    Custom Labeling Required
                  </Label>
                </div>
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Once sent, your warehouse team will receive these instructions and begin prep work according to marketplace requirements.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateOrder}>
              <Send className="h-4 w-4 mr-2" />
              Send to Warehouse
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
