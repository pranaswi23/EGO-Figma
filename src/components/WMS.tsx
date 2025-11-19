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
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ArrowLeft, Package, Warehouse, Truck, MapPin, Edit, Save, X, Plus, Search, Filter, BarChart3, AlertTriangle, CheckCircle, ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";

interface WMSProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
}

interface PrepNote {
  id: string;
  region: string;
  marketplace: string;
  note: string;
  lastUpdated: string;
  updatedBy: string;
}

interface WMSProduct {
  id: string;
  title: string;
  image: string;
  globalSku: string;
  regionalSkus: { [region: string]: string };
  marketplaceIds: { [marketplace: string]: string };
  offerSkus: { [region: string]: { [marketplace: string]: string } };
  status: 'Active' | 'Inactive' | 'Processing' | 'Error';
  totalQuantity: number;
  regionalStock: { [region: string]: number };
  marketplaceStock: { [region: string]: { [marketplace: string]: number } };
  inboundQuantity: number;
  reservedQuantity: number;
  unfulfillableQuantity: number;
  prepNotes: PrepNote[];
  lastMovement: string;
  warehouseLocation: string;
}

const mockWMSProducts: WMSProduct[] = [
  {
    id: '1',
    title: '65" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWxldmlzaW9uJTIwdGVjaHxlbnwxfHx8fDE3NTk0MTYxNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    globalSku: 'SAMSQ65-4K',
    regionalSkus: {
      'US': 'US-SAMSQ65-4K',
      'Canada': 'CA-SAMSQ65-4K',
      'UK & EU': 'EU-SAMSQ65-4K',
      'Australia': 'AU-SAMSQ65-4K'
    },
    marketplaceIds: {
      'Amazon': 'B08XYZ12345',
      'Walmart': 'WM567890123',
      'eBay': 'EB987654321'
    },
    offerSkus: {
      'US': {
        'Amazon': 'ASIN-US-SAMSQ65',
        'Walmart': 'WM-US-SAMSQ65',
        'eBay': 'EB-US-SAMSQ65'
      },
      'Canada': {
        'Amazon': 'ASIN-CA-SAMSQ65',
        'eBay': 'EB-CA-SAMSQ65'
      }
    },
    status: 'Active',
    totalQuantity: 156,
    regionalStock: {
      'US': 89,
      'Canada': 34,
      'UK & EU': 23,
      'Australia': 10
    },
    marketplaceStock: {
      'US': { 'Amazon': 45, 'Walmart': 25, 'eBay': 19 },
      'Canada': { 'Amazon': 22, 'eBay': 12 },
      'UK & EU': { 'Amazon': 23 },
      'Australia': { 'Amazon': 10 }
    },
    inboundQuantity: 50,
    reservedQuantity: 12,
    unfulfillableQuantity: 3,
    prepNotes: [
      { id: '1', region: 'US', marketplace: 'Amazon', note: 'Bubble wrap each unit, add fragile stickers', lastUpdated: '2024-01-15', updatedBy: 'Sarah Johnson' },
      { id: '2', region: 'Canada', marketplace: 'Amazon', note: 'Include bilingual manual, special customs labeling', lastUpdated: '2024-01-10', updatedBy: 'Mike Chen' },
      { id: '3', region: 'UK & EU', marketplace: 'Amazon', note: 'CE marking required, use European plug adapter', lastUpdated: '2024-01-12', updatedBy: 'Emma Thompson' }
    ],
    lastMovement: '2024-01-16 14:30',
    warehouseLocation: 'A-12-B'
  },
  {
    id: '2',
    title: 'Wireless Bluetooth Headphones Premium Sound Quality',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aXJlbGVzcyUyMGhlYWRwaG9uZXN8ZW58MXx8fHwxNzU5NDE2MTc2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    globalSku: 'WBH-PREM-001',
    regionalSkus: {
      'US': 'US-WBH-PREM-001',
      'Canada': 'CA-WBH-PREM-001',
      'Mexico': 'MX-WBH-PREM-001'
    },
    marketplaceIds: {
      'Amazon': 'B09ABC67890',
      'eBay': 'EB123456789',
      'TikTok': 'TT567891234'
    },
    offerSkus: {
      'US': {
        'Amazon': 'ASIN-US-WBH001',
        'eBay': 'EB-US-WBH001',
        'TikTok': 'TT-US-WBH001'
      },
      'Canada': {
        'Amazon': 'ASIN-CA-WBH001',
        'eBay': 'EB-CA-WBH001'
      }
    },
    status: 'Active',
    totalQuantity: 284,
    regionalStock: {
      'US': 156,
      'Canada': 89,
      'Mexico': 39
    },
    marketplaceStock: {
      'US': { 'Amazon': 78, 'eBay': 45, 'TikTok': 33 },
      'Canada': { 'Amazon': 56, 'eBay': 33 },
      'Mexico': { 'Amazon': 39 }
    },
    inboundQuantity: 120,
    reservedQuantity: 28,
    unfulfillableQuantity: 5,
    prepNotes: [
      { id: '4', region: 'US', marketplace: 'Amazon', note: 'Standard polybag, no special requirements', lastUpdated: '2024-01-14', updatedBy: 'Alex Rodriguez' },
      { id: '5', region: 'Mexico', marketplace: 'Amazon', note: 'Spanish language packaging required', lastUpdated: '2024-01-11', updatedBy: 'Carlos Mendoza' }
    ],
    lastMovement: '2024-01-16 09:15',
    warehouseLocation: 'C-08-A'
  }
];

const REGIONS = ['Global', 'US', 'Canada', 'Mexico', 'UK & EU', 'Australia', 'Japan', 'India', 'Korea', 'Philippines', 'China'];
const MARKETPLACES = ['Amazon', 'Walmart', 'eBay', 'TikTok', 'Rakuten', 'Lazada', 'Shopee', 'JD', 'Coupang', 'Coupang Wing'];

export function WMS({ onBack, selectedRegion, selectedMarketplaces }: WMSProps) {
  const [products, setProducts] = useState<WMSProduct[]>(mockWMSProducts);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<WMSProduct | null>(null);
  const [editingNotes, setEditingNotes] = useState<{ [key: string]: PrepNote }>({});
  const [newNote, setNewNote] = useState({ region: '', marketplace: '', note: '' });
  const [showAddNote, setShowAddNote] = useState(false);
  const [currentView, setCurrentView] = useState<'warehouse' | 'inventory' | 'locations' | 'movements' | 'analytics'>('warehouse');
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);

  const viewOptions = [
    { value: 'warehouse', label: 'Warehouse Overview', icon: Warehouse },
    { value: 'inventory', label: 'Inventory Levels', icon: Package },
    { value: 'locations', label: 'Location Management', icon: MapPin },
    { value: 'movements', label: 'Stock Movements', icon: Truck },
    { value: 'analytics', label: 'WMS Analytics', icon: BarChart3 }
  ] as const;

  const filteredProducts = useMemo(() => 
    products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.globalSku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
      return matchesSearch && matchesStatus;
    }),
    [products, searchTerm, statusFilter]
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      case 'Processing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Error': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const saveNote = (noteId: string) => {
    const editedNote = editingNotes[noteId];
    if (editedNote && selectedProduct) {
      setProducts(prev => prev.map(product => 
        product.id === selectedProduct.id 
          ? {
              ...product,
              prepNotes: product.prepNotes.map(note => 
                note.id === noteId 
                  ? { ...editedNote, lastUpdated: new Date().toISOString().split('T')[0], updatedBy: 'Current User' }
                  : note
              )
            }
          : product
      ));
      
      setSelectedProduct(prev => prev ? {
        ...prev,
        prepNotes: prev.prepNotes.map(note => 
          note.id === noteId 
            ? { ...editedNote, lastUpdated: new Date().toISOString().split('T')[0], updatedBy: 'Current User' }
            : note
        )
      } : null);
      
      const { [noteId]: removed, ...rest } = editingNotes;
      setEditingNotes(rest);
    }
  };

  const addNewNote = () => {
    if (newNote.region && newNote.marketplace && newNote.note && selectedProduct) {
      const noteToAdd: PrepNote = {
        id: Date.now().toString(),
        region: newNote.region,
        marketplace: newNote.marketplace,
        note: newNote.note,
        lastUpdated: new Date().toISOString().split('T')[0],
        updatedBy: 'Current User'
      };

      setProducts(prev => prev.map(product => 
        product.id === selectedProduct.id 
          ? { ...product, prepNotes: [...product.prepNotes, noteToAdd] }
          : product
      ));

      setSelectedProduct(prev => prev ? {
        ...prev,
        prepNotes: [...prev.prepNotes, noteToAdd]
      } : null);

      setNewNote({ region: '', marketplace: '', note: '' });
      setShowAddNote(false);
    }
  };

  const deleteNote = (noteId: string) => {
    if (selectedProduct) {
      setProducts(prev => prev.map(product => 
        product.id === selectedProduct.id 
          ? { ...product, prepNotes: product.prepNotes.filter(note => note.id !== noteId) }
          : product
      ));

      setSelectedProduct(prev => prev ? {
        ...prev,
        prepNotes: prev.prepNotes.filter(note => note.id !== noteId)
      } : null);
    }
  };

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
              <Warehouse className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Warehouse Management System</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-sm">
                  {(() => {
                    const currentOption = viewOptions.find(option => option.value === currentView);
                    const IconComponent = currentOption?.icon;
                    return (
                      <>
                        {IconComponent && <IconComponent className="mr-2 h-4 w-4" />}
                        {currentOption?.label}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </>
                    );
                  })()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {viewOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <DropdownMenuItem 
                      key={option.value}
                      onClick={() => setCurrentView(option.value)}
                    >
                      <IconComponent className="mr-2 h-4 w-4" />
                      {option.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="p-6">
        {currentView === 'warehouse' && (
          <>
            {/* Filters */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products or SKUs..."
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
                  <SelectItem value="Processing">Processing</SelectItem>
                  <SelectItem value="Error">Error</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={() => setShowAddWarehouse(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Warehouse
              </Button>
            </div>
          </>
        )}

        {currentView === 'warehouse' && (
          <>
            {/* Product Cards */}
            <div className="grid gap-6">
              {filteredProducts.map((product) => (
            <Card key={product.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedProduct(product)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.title}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                    <div>
                      <CardTitle className="text-lg mb-1">{product.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mb-2">Global SKU: {product.globalSku}</p>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(product.status)}>
                          {product.status}
                        </Badge>
                        <Badge variant="outline">
                          Location: {product.warehouseLocation}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold">{product.totalQuantity}</p>
                    <p className="text-sm text-muted-foreground">Total Units</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Inventory Status</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Available:</span>
                        <span className="font-medium">{product.totalQuantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Inbound:</span>
                        <span className="font-medium text-blue-600">{product.inboundQuantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Reserved:</span>
                        <span className="font-medium text-orange-600">{product.reservedQuantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Unfulfillable:</span>
                        <span className="font-medium text-red-600">{product.unfulfillableQuantity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Regional Distribution</h4>
                    <div className="space-y-1 text-sm">
                      {Object.entries(product.regionalStock).slice(0, 3).map(([region, quantity]) => (
                        <div key={region} className="flex justify-between">
                          <span className="text-muted-foreground">{region}:</span>
                          <span className="font-medium">{quantity}</span>
                        </div>
                      ))}
                      {Object.keys(product.regionalStock).length > 3 && (
                        <p className="text-muted-foreground">+{Object.keys(product.regionalStock).length - 3} more regions</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">SKU Information</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Global:</span> {product.globalSku}</p>
                      {Object.entries(product.regionalSkus).slice(0, 2).map(([region, sku]) => (
                        <p key={region}><span className="text-muted-foreground">{region}:</span> {sku}</p>
                      ))}
                      {Object.keys(product.regionalSkus).length > 2 && (
                        <p className="text-muted-foreground">+{Object.keys(product.regionalSkus).length - 2} more</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Activity</h4>
                    <div className="space-y-1 text-sm">
                      <p><span className="text-muted-foreground">Last Movement:</span></p>
                      <p className="font-medium">{product.lastMovement}</p>
                      <p><span className="text-muted-foreground">Prep Notes:</span> {product.prepNotes.length}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              </Card>
              ))}
            </div>
          </>
        )}

        {currentView === 'inventory' && (
          <InventoryLevelsView products={filteredProducts} />
        )}

        {currentView === 'locations' && (
          <LocationManagementView />
        )}

        {currentView === 'movements' && (
          <StockMovementsView />
        )}

        {currentView === 'analytics' && (
          <WMSAnalyticsView selectedRegion={selectedRegion} />
        )}
      </div>

      {/* Add Warehouse Dialog */}
      <Dialog open={showAddWarehouse} onOpenChange={setShowAddWarehouse}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Warehouse</DialogTitle>
            <DialogDescription>
              Enter the details for the new warehouse location.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="warehouse-name">Warehouse Name</Label>
              <Input id="warehouse-name" placeholder="e.g. US West Coast" />
            </div>
            <div>
              <Label htmlFor="warehouse-code">Warehouse Code</Label>
              <Input id="warehouse-code" placeholder="e.g. USC-01" />
            </div>
            <div>
              <Label htmlFor="warehouse-address">Address</Label>
              <Textarea id="warehouse-address" placeholder="Full warehouse address" rows={3} />
            </div>
            <div>
              <Label htmlFor="warehouse-type">Warehouse Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fulfillment">Fulfillment Center</SelectItem>
                  <SelectItem value="distribution">Distribution Center</SelectItem>
                  <SelectItem value="storage">Storage Facility</SelectItem>
                  <SelectItem value="3pl">3PL Warehouse</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-4">
              <Button className="flex-1">Add Warehouse</Button>
              <Button variant="outline" onClick={() => setShowAddWarehouse(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>{selectedProduct.title}</DialogTitle>
              <DialogDescription>
                Global SKU: {selectedProduct.globalSku} • Location: {selectedProduct.warehouseLocation}
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh]">
              <Tabs defaultValue="inventory" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="inventory">Inventory</TabsTrigger>
                  <TabsTrigger value="skus">SKUs & IDs</TabsTrigger>
                  <TabsTrigger value="distribution">Distribution</TabsTrigger>
                  <TabsTrigger value="prep-notes">Prep Notes ({selectedProduct.prepNotes.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="inventory" className="space-y-4">
                  <div className="grid grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Available Inventory</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-semibold mb-2">{selectedProduct.totalQuantity}</div>
                        <p className="text-sm text-muted-foreground">Total available units</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Inbound Stock</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-semibold mb-2 text-blue-600">{selectedProduct.inboundQuantity}</div>
                        <p className="text-sm text-muted-foreground">Units being received</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Reserved</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-semibold mb-2 text-orange-600">{selectedProduct.reservedQuantity}</div>
                        <p className="text-sm text-muted-foreground">Reserved for orders</p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Regional Stock Levels</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(selectedProduct.regionalStock).map(([region, quantity]) => (
                          <div key={region} className="flex justify-between items-center p-3 border rounded-lg">
                            <span className="font-medium">{region}</span>
                            <Badge variant="outline">{quantity} units</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="skus" className="space-y-4">
                  <div className="grid gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Global SKU</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="font-mono text-lg p-3 bg-muted rounded-lg">
                          {selectedProduct.globalSku}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Regional SKUs</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(selectedProduct.regionalSkus).map(([region, sku]) => (
                            <div key={region} className="space-y-2">
                              <Label>{region}</Label>
                              <div className="font-mono p-2 bg-muted rounded border">
                                {sku}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Marketplace IDs</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(selectedProduct.marketplaceIds).map(([marketplace, id]) => (
                            <div key={marketplace} className="space-y-2">
                              <Label>{marketplace}</Label>
                              <div className="font-mono p-2 bg-muted rounded border">
                                {id}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Offer SKUs by Region & Marketplace</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(selectedProduct.offerSkus).map(([region, marketplaces]) => (
                            <div key={region} className="space-y-3">
                              <h4 className="font-semibold text-sm">{region}</h4>
                              <div className="grid grid-cols-2 gap-3 ml-4">
                                {Object.entries(marketplaces).map(([marketplace, offerSku]) => (
                                  <div key={marketplace} className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">{marketplace}</Label>
                                    <div className="font-mono text-sm p-2 bg-muted rounded border">
                                      {offerSku}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="distribution" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Marketplace Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {Object.entries(selectedProduct.marketplaceStock).map(([region, marketplaces]) => (
                          <div key={region} className="space-y-3">
                            <h4 className="font-semibold">{region}</h4>
                            <div className="grid grid-cols-3 gap-3 ml-4">
                              {Object.entries(marketplaces).map(([marketplace, quantity]) => (
                                <div key={marketplace} className="flex justify-between items-center p-3 border rounded-lg">
                                  <span className="text-sm">{marketplace}</span>
                                  <Badge variant="outline">{quantity} units</Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="prep-notes" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold">Preparation Notes</h3>
                    <Button size="sm" onClick={() => setShowAddNote(true)}>
                      <Plus className="mr-2 h-3 w-3" />
                      Add Note
                    </Button>
                  </div>

                  {showAddNote && (
                    <Card className="border-2 border-dashed">
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <Label>Region</Label>
                            <Select value={newNote.region} onValueChange={(value) => setNewNote(prev => ({ ...prev, region: value }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                              <SelectContent>
                                {REGIONS.filter(r => r !== 'Global').map(region => (
                                  <SelectItem key={region} value={region}>{region}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Marketplace</Label>
                            <Select value={newNote.marketplace} onValueChange={(value) => setNewNote(prev => ({ ...prev, marketplace: value }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select marketplace" />
                              </SelectTrigger>
                              <SelectContent>
                                {MARKETPLACES.map(marketplace => (
                                  <SelectItem key={marketplace} value={marketplace}>{marketplace}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="mb-4">
                          <Label>Preparation Note</Label>
                          <Textarea
                            value={newNote.note}
                            onChange={(e) => setNewNote(prev => ({ ...prev, note: e.target.value }))}
                            placeholder="Enter preparation instructions..."
                            rows={3}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={addNewNote}>
                            <Save className="mr-2 h-3 w-3" />
                            Save Note
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setShowAddNote(false)}>
                            Cancel
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="space-y-4">
                    {selectedProduct.prepNotes.map((note) => (
                      <Card key={note.id}>
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex gap-2">
                              <Badge variant="outline">{note.region}</Badge>
                              <Badge variant="outline">{note.marketplace}</Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingNotes(prev => ({ ...prev, [note.id]: { ...note } }))}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteNote(note.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          
                          {editingNotes[note.id] ? (
                            <div className="space-y-3">
                              <Textarea
                                value={editingNotes[note.id].note}
                                onChange={(e) => setEditingNotes(prev => ({
                                  ...prev,
                                  [note.id]: { ...prev[note.id], note: e.target.value }
                                }))}
                                rows={3}
                              />
                              <div className="flex gap-2">
                                <Button size="sm" onClick={() => saveNote(note.id)}>
                                  <Save className="mr-2 h-3 w-3" />
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const { [note.id]: removed, ...rest } = editingNotes;
                                    setEditingNotes(rest);
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="text-sm mb-2">{note.note}</p>
                              <p className="text-xs text-muted-foreground">
                                Last updated: {note.lastUpdated} by {note.updatedBy}
                              </p>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// View Components
function InventoryLevelsView({ products }: { products: WMSProduct[] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Total Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{products.reduce((sum, p) => sum + p.totalQuantity, 0)}</p>
            <p className="text-sm text-muted-foreground">Units across all locations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-500">{products.filter(p => p.totalQuantity < 50).length}</p>
            <p className="text-sm text-muted-foreground">Items below threshold</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Active SKUs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-500">{products.filter(p => p.status === 'Active').length}</p>
            <p className="text-sm text-muted-foreground">Currently active products</p>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Inventory by Region</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {['US', 'Canada', 'UK & EU', 'Australia'].map((region) => {
              const regionTotal = products.reduce((sum, p) => sum + (p.regionalStock[region] || 0), 0);
              return (
                <div key={region} className="flex justify-between items-center">
                  <span>{region}</span>
                  <span className="font-medium">{regionTotal} units</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LocationManagementView() {
  const warehouses = [
    { id: '1', name: 'US West Coast', code: 'USC-01', type: 'Fulfillment Center', status: 'Active', capacity: '95%' },
    { id: '2', name: 'US East Coast', code: 'USE-01', type: 'Distribution Center', status: 'Active', capacity: '78%' },
    { id: '3', name: 'EU Central', code: 'EUC-01', type: 'Fulfillment Center', status: 'Active', capacity: '82%' },
    { id: '4', name: 'Asia Pacific', code: 'AP-01', type: '3PL Warehouse', status: 'Maintenance', capacity: '65%' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Warehouse Locations</h2>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Location
        </Button>
      </div>
      
      <div className="grid gap-4">
        {warehouses.map((warehouse) => (
          <Card key={warehouse.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold">{warehouse.name}</h3>
                  <p className="text-sm text-muted-foreground">{warehouse.code} • {warehouse.type}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge className={warehouse.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}>
                      {warehouse.status}
                    </Badge>
                    <Badge variant="outline">Capacity: {warehouse.capacity}</Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <MapPin className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StockMovementsView() {
  const movements = [
    { id: '1', type: 'Inbound', product: 'Samsung TV', quantity: 50, from: 'Supplier', to: 'USC-01', date: '2024-01-16', status: 'Completed' },
    { id: '2', type: 'Transfer', product: 'iPhone Case', quantity: 100, from: 'USC-01', to: 'USE-01', date: '2024-01-15', status: 'In Transit' },
    { id: '3', type: 'Outbound', product: 'Wireless Earbuds', quantity: 25, from: 'EUC-01', to: 'Customer', date: '2024-01-15', status: 'Shipped' },
    { id: '4', type: 'Adjustment', product: 'Smart Watch', quantity: -5, from: 'AP-01', to: 'Damaged', date: '2024-01-14', status: 'Processed' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Stock Movements</h2>
        <div className="flex gap-2">
          <Select defaultValue="all">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="inbound">Inbound</SelectItem>
              <SelectItem value="outbound">Outbound</SelectItem>
              <SelectItem value="transfer">Transfer</SelectItem>
              <SelectItem value="adjustment">Adjustment</SelectItem>
            </SelectContent>
          </Select>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Record Movement
          </Button>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-4">Type</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">From</th>
                  <th className="p-4">To</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id} className="border-b last:border-0">
                    <td className="p-4">
                      <Badge variant="outline">{movement.type}</Badge>
                    </td>
                    <td className="p-4">{movement.product}</td>
                    <td className="p-4 font-medium">{movement.quantity > 0 ? '+' : ''}{movement.quantity}</td>
                    <td className="p-4">{movement.from}</td>
                    <td className="p-4">{movement.to}</td>
                    <td className="p-4">{movement.date}</td>
                    <td className="p-4">
                      <Badge className={
                        movement.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        movement.status === 'In Transit' ? 'bg-blue-100 text-blue-800' :
                        movement.status === 'Shipped' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {movement.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function WMSAnalyticsView({ selectedRegion }: { selectedRegion: string }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">WMS Analytics - {selectedRegion}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Avg. Fulfillment Time</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">2.3 days</p>
            <p className="text-sm text-green-600">↓ 12% vs last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Order Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">99.8%</p>
            <p className="text-sm text-green-600">↑ 0.2% vs last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Warehouse Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">84%</p>
            <p className="text-sm text-orange-600">↑ 5% vs last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cost per Unit</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">$2.45</p>
            <p className="text-sm text-green-600">↓ $0.15 vs last month</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inventory Turnover by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { category: 'Electronics', turnover: '8.2x', trend: '+15%' },
                { category: 'Home & Garden', turnover: '6.1x', trend: '+8%' },
                { category: 'Fashion', turnover: '12.4x', trend: '+22%' },
                { category: 'Sports', turnover: '4.9x', trend: '-5%' }
              ].map((item) => (
                <div key={item.category} className="flex justify-between items-center">
                  <span>{item.category}</span>
                  <div className="text-right">
                    <span className="font-medium">{item.turnover}</span>
                    <span className={`ml-2 text-sm ${item.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {item.trend}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-orange-500 mt-1" />
                <div>
                  <p className="text-sm font-medium">Low stock alert: Samsung TV</p>
                  <p className="text-xs text-muted-foreground">Only 15 units remaining in USC-01</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-4 w-4 text-green-500 mt-1" />
                <div>
                  <p className="text-sm font-medium">Shipment received</p>
                  <p className="text-xs text-muted-foreground">500 units iPhone cases at EUC-01</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-1" />
                <div>
                  <p className="text-sm font-medium">Capacity warning</p>
                  <p className="text-xs text-muted-foreground">USC-01 approaching 95% capacity</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}