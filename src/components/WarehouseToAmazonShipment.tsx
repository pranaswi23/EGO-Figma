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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { 
  ArrowRight,
  Warehouse,
  Package,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Info,
  Plus,
  Minus,
  Calendar,
  MapPin,
  Box,
  BarChart3,
  FileText,
  Send,
  Clock,
  DollarSign,
  Tag
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  orderDate: string;
  expectedDelivery: string;
  status: 'pending' | 'received' | 'partial' | 'shipped-to-amazon';
  totalUnits: number;
  receivedUnits: number;
  items: POItem[];
}

interface POItem {
  id: string;
  sku: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  unitCost: number;
  warehouse?: string;
  readyToShip: boolean;
}

interface FBAShipmentPlan {
  id: string;
  poNumber: string;
  warehouse: string;
  destinationFC: string;
  shipmentName: string;
  boxCount: number;
  totalUnits: number;
  estimatedCost: number;
  prepRequired: boolean;
  labelingRequired: boolean;
  items: ShipmentItem[];
  status: 'draft' | 'ready' | 'shipped' | 'received';
  trackingNumbers: string[];
  createdAt: string;
  shippedAt?: string;
  receivedAt?: string;
}

interface ShipmentItem {
  sku: string;
  productName: string;
  quantity: number;
  prepNotes?: string;
  fnsku: string;
  unitsPerCase: number;
  casesRequired: number;
}

interface AmazonFC {
  code: string;
  name: string;
  location: string;
  region: string;
}

export default function WarehouseToAmazonShipment() {
  // Mock Purchase Orders
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([
    {
      id: 'PO-2025-001',
      poNumber: 'PO-2025-001',
      supplier: 'TechSupply Inc.',
      orderDate: '2025-10-01',
      expectedDelivery: '2025-10-15',
      status: 'received',
      totalUnits: 500,
      receivedUnits: 500,
      items: [
        {
          id: '1',
          sku: 'TG-LAPTOP-001',
          productName: 'TechGadgets Pro Laptop 15"',
          orderedQty: 300,
          receivedQty: 300,
          unitCost: 450,
          warehouse: 'ShipHero NJ',
          readyToShip: true
        },
        {
          id: '2',
          sku: 'TG-MOUSE-001',
          productName: 'Wireless Gaming Mouse Pro',
          orderedQty: 200,
          receivedQty: 200,
          unitCost: 25,
          warehouse: 'ShipHero NJ',
          readyToShip: true
        }
      ]
    },
    {
      id: 'PO-2025-002',
      poNumber: 'PO-2025-002',
      supplier: 'Global Electronics Ltd',
      orderDate: '2025-10-05',
      expectedDelivery: '2025-10-20',
      status: 'partial',
      totalUnits: 800,
      receivedUnits: 400,
      items: [
        {
          id: '3',
          sku: 'TG-KEYBOARD-001',
          productName: 'Mechanical Keyboard RGB',
          orderedQty: 400,
          receivedQty: 400,
          unitCost: 75,
          warehouse: 'Mintsoft CA',
          readyToShip: true
        },
        {
          id: '4',
          sku: 'TG-HEADSET-001',
          productName: 'Premium Gaming Headset',
          orderedQty: 400,
          receivedQty: 0,
          unitCost: 120,
          warehouse: undefined,
          readyToShip: false
        }
      ]
    }
  ]);

  const [fbaShipments, setFbaShipments] = useState<FBAShipmentPlan[]>([
    {
      id: 'FBA-001',
      poNumber: 'PO-2025-001',
      warehouse: 'ShipHero NJ',
      destinationFC: 'PHL7',
      shipmentName: 'Laptops & Mice Q4 Restock',
      boxCount: 15,
      totalUnits: 500,
      estimatedCost: 245.50,
      prepRequired: false,
      labelingRequired: true,
      status: 'shipped',
      trackingNumbers: ['1Z999AA10123456784', '1Z999AA10123456785'],
      createdAt: '2025-10-08',
      shippedAt: '2025-10-09',
      items: [
        {
          sku: 'TG-LAPTOP-001',
          productName: 'TechGadgets Pro Laptop 15"',
          quantity: 300,
          fnsku: 'X001234ABC',
          unitsPerCase: 20,
          casesRequired: 15
        },
        {
          sku: 'TG-MOUSE-001',
          productName: 'Wireless Gaming Mouse Pro',
          quantity: 200,
          fnsku: 'X005678DEF',
          unitsPerCase: 50,
          casesRequired: 4
        }
      ]
    }
  ]);

  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [showCreateShipmentDialog, setShowCreateShipmentDialog] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'purchase-orders' | 'fba-shipments'>('purchase-orders');

  // Amazon Fulfillment Centers
  const amazonFCs: AmazonFC[] = [
    { code: 'PHL7', name: 'Philadelphia FC', location: 'Philadelphia, PA', region: 'East' },
    { code: 'LGB8', name: 'Long Beach FC', location: 'Long Beach, CA', region: 'West' },
    { code: 'PHX6', name: 'Phoenix FC', location: 'Phoenix, AZ', region: 'West' },
    { code: 'IND5', name: 'Indianapolis FC', location: 'Indianapolis, IN', region: 'Central' },
    { code: 'RIC1', name: 'Richmond FC', location: 'Richmond, VA', region: 'East' },
    { code: 'MKE1', name: 'Milwaukee FC', location: 'Milwaukee, WI', region: 'Central' }
  ];

  const [newShipment, setNewShipment] = useState<Partial<FBAShipmentPlan>>({
    warehouse: 'ShipHero NJ',
    destinationFC: 'PHL7',
    boxCount: 1,
    prepRequired: false,
    labelingRequired: true,
    items: []
  });

  const handleCreateShipment = () => {
    if (!selectedPO || selectedItems.length === 0) {
      toast.error('Please select items to ship');
      return;
    }

    if (!newShipment.destinationFC) {
      toast.error('Please select destination fulfillment center');
      return;
    }

    const itemsToShip = selectedPO.items
      .filter(item => selectedItems.includes(item.id))
      .map(item => ({
        sku: item.sku,
        productName: item.productName,
        quantity: item.receivedQty,
        fnsku: `X${Math.random().toString().slice(2, 8)}ABC`,
        unitsPerCase: 20,
        casesRequired: Math.ceil(item.receivedQty / 20),
        prepNotes: newShipment.prepRequired ? 'Poly bag + suffocation warning' : undefined
      }));

    const totalUnits = itemsToShip.reduce((sum, item) => sum + item.quantity, 0);
    const totalCases = itemsToShip.reduce((sum, item) => sum + item.casesRequired, 0);

    const shipment: FBAShipmentPlan = {
      id: `FBA-${Date.now()}`,
      poNumber: selectedPO.poNumber,
      warehouse: newShipment.warehouse!,
      destinationFC: newShipment.destinationFC!,
      shipmentName: newShipment.shipmentName || `${selectedPO.poNumber} to Amazon`,
      boxCount: totalCases,
      totalUnits,
      estimatedCost: calculateShippingCost(totalUnits, totalCases, newShipment.destinationFC!),
      prepRequired: newShipment.prepRequired!,
      labelingRequired: newShipment.labelingRequired!,
      items: itemsToShip,
      status: 'draft',
      trackingNumbers: [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    setFbaShipments([...fbaShipments, shipment]);
    setShowCreateShipmentDialog(false);
    setSelectedItems([]);
    toast.success(`FBA shipment plan created for ${totalUnits} units`);
  };

  const calculateShippingCost = (units: number, cases: number, fc: string) => {
    // Simple cost calculation (in real system, use actual rates)
    const baseRate = 5.50;
    const perCaseRate = 15.00;
    return baseRate + (cases * perCaseRate);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      'pending': { variant: 'secondary', label: 'Pending' },
      'received': { variant: 'default', label: 'Received' },
      'partial': { variant: 'outline', label: 'Partial' },
      'shipped-to-amazon': { variant: 'default', label: 'Shipped to Amazon' },
      'draft': { variant: 'secondary', label: 'Draft' },
      'ready': { variant: 'default', label: 'Ready' },
      'shipped': { variant: 'default', label: 'Shipped' }
    };
    
    const config = variants[status] || variants['pending'];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const markAsShipped = (shipmentId: string, tracking: string) => {
    setFbaShipments(fbaShipments.map(s => 
      s.id === shipmentId 
        ? { 
            ...s, 
            status: 'shipped' as const,
            shippedAt: new Date().toISOString().split('T')[0],
            trackingNumbers: [...s.trackingNumbers, tracking]
          }
        : s
    ));
    toast.success('Shipment marked as shipped!');
  };

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl">Warehouse → Amazon FBA Shipments</h1>
          <p className="text-sm text-muted-foreground">
            Create FBA inbound shipments from received purchase orders
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* View Tabs */}
      <Tabs value={viewMode} onValueChange={(v: any) => setViewMode(v)}>
        <TabsList>
          <TabsTrigger value="purchase-orders">
            <Package className="h-4 w-4 mr-2" />
            Received POs ({purchaseOrders.filter(po => po.receivedUnits > 0).length})
          </TabsTrigger>
          <TabsTrigger value="fba-shipments">
            <Truck className="h-4 w-4 mr-2" />
            FBA Shipments ({fbaShipments.length})
          </TabsTrigger>
        </TabsList>

        {/* Purchase Orders Tab */}
        <TabsContent value="purchase-orders" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Create FBA Shipments from Received POs</AlertTitle>
            <AlertDescription>
              Select items from received purchase orders to create inbound shipments to Amazon FBA. 
              The warehouse (ShipHero, Mintsoft, etc.) will prep and ship directly to Amazon.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {purchaseOrders.filter(po => po.receivedUnits > 0).map(po => (
              <Card key={po.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {po.poNumber}
                        {getStatusBadge(po.status)}
                      </CardTitle>
                      <CardDescription>
                        Supplier: {po.supplier} • Received: {po.receivedUnits}/{po.totalUnits} units
                      </CardDescription>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedPO(po);
                        setSelectedItems(po.items.filter(i => i.readyToShip).map(i => i.id));
                        setShowCreateShipmentDialog(true);
                      }}
                      disabled={po.receivedUnits === 0}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Ship to Amazon
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {po.items.filter(item => item.receivedQty > 0).map(item => (
                      <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Box className="h-10 w-10 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-sm text-muted-foreground">
                              SKU: {item.sku} • {item.receivedQty} units received
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Warehouse</p>
                            <p className="font-medium">{item.warehouse || 'Not assigned'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">Unit Cost</p>
                            <p className="font-medium">${item.unitCost.toFixed(2)}</p>
                          </div>
                          {item.readyToShip ? (
                            <Badge variant="default">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Ready
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <Clock className="h-3 w-3 mr-1" />
                              Pending
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {purchaseOrders.filter(po => po.receivedUnits > 0).length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No received purchase orders available</p>
                  <p className="text-sm text-muted-foreground">
                    POs will appear here once inventory is received at warehouse
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* FBA Shipments Tab */}
        <TabsContent value="fba-shipments" className="space-y-4">
          <Alert>
            <Truck className="h-4 w-4" />
            <AlertTitle>Track FBA Inbound Shipments</AlertTitle>
            <AlertDescription>
              Monitor shipments from your warehouses to Amazon FBA. Update tracking and receive confirmation.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {fbaShipments.map(shipment => (
              <Card key={shipment.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {shipment.shipmentName}
                        {getStatusBadge(shipment.status)}
                      </CardTitle>
                      <CardDescription>
                        {shipment.poNumber} • {shipment.warehouse} → Amazon {shipment.destinationFC}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{shipment.totalUnits} units</p>
                      <p className="text-sm text-muted-foreground">{shipment.boxCount} boxes</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Shipment Flow */}
                  <div className="flex items-center gap-2 p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-2 flex-1">
                      <Warehouse className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">{shipment.warehouse}</p>
                        <p className="text-xs text-muted-foreground">Origin</p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                    <div className="flex items-center gap-2 flex-1">
                      <Package className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium">Amazon {shipment.destinationFC}</p>
                        <p className="text-xs text-muted-foreground">Destination</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-1 justify-end">
                      <div className="text-right">
                        <p className="text-sm font-medium">${shipment.estimatedCost.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Est. shipping</p>
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Items ({shipment.items.length})</p>
                    {shipment.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm p-2 border rounded">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">
                            SKU: {item.sku} • FNSKU: {item.fnsku}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{item.quantity} units</p>
                          <p className="text-xs text-muted-foreground">
                            {item.casesRequired} cases ({item.unitsPerCase}/case)
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tracking */}
                  {shipment.trackingNumbers.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Tracking Numbers</p>
                      {shipment.trackingNumbers.map((tracking, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded">
                          <code className="text-xs">{tracking}</code>
                          <Button variant="link" size="sm">Track</Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    {shipment.status === 'draft' && (
                      <>
                        <Button size="sm" onClick={() => toast.success('Shipment submitted to warehouse')}>
                          Submit to Warehouse
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-2" />
                          Print Labels
                        </Button>
                      </>
                    )}
                    {shipment.status === 'ready' && (
                      <Button 
                        size="sm" 
                        onClick={() => {
                          const tracking = prompt('Enter tracking number:');
                          if (tracking) markAsShipped(shipment.id, tracking);
                        }}
                      >
                        <Truck className="h-4 w-4 mr-2" />
                        Mark as Shipped
                      </Button>
                    )}
                  </div>

                  {/* Timeline */}
                  <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
                    <p>Created: {shipment.createdAt}</p>
                    {shipment.shippedAt && <p>Shipped: {shipment.shippedAt}</p>}
                    {shipment.receivedAt && <p>Received: {shipment.receivedAt}</p>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Shipment Dialog */}
      <Dialog open={showCreateShipmentDialog} onOpenChange={setShowCreateShipmentDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create FBA Inbound Shipment</DialogTitle>
            <DialogDescription>
              Ship items from {selectedPO?.poNumber} to Amazon FBA
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                This will create a shipment plan and instruct your warehouse to prep and ship items to Amazon FBA.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Warehouse Location *</Label>
                <Select 
                  value={newShipment.warehouse} 
                  onValueChange={(value) => setNewShipment({ ...newShipment, warehouse: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ShipHero NJ">ShipHero - New Jersey</SelectItem>
                    <SelectItem value="ShipHero CA">ShipHero - California</SelectItem>
                    <SelectItem value="Mintsoft CA">Mintsoft - California</SelectItem>
                    <SelectItem value="Mintsoft TX">Mintsoft - Texas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Amazon Fulfillment Center *</Label>
                <Select 
                  value={newShipment.destinationFC} 
                  onValueChange={(value) => setNewShipment({ ...newShipment, destinationFC: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {amazonFCs.map(fc => (
                      <SelectItem key={fc.code} value={fc.code}>
                        {fc.code} - {fc.name} ({fc.region})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Amazon will assign final FC - this is your preferred destination
                </p>
              </div>
            </div>

            <div>
              <Label>Shipment Name</Label>
              <Input 
                placeholder="e.g., Q4 Laptop Restock"
                value={newShipment.shipmentName || ''}
                onChange={(e) => setNewShipment({ ...newShipment, shipmentName: e.target.value })}
              />
            </div>

            <Separator />

            <div>
              <Label>Select Items to Ship *</Label>
              <div className="mt-2 space-y-2">
                {selectedPO?.items.filter(i => i.receivedQty > 0).map(item => (
                  <div 
                    key={item.id} 
                    className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedItems.includes(item.id) ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground'
                    }`}
                    onClick={() => {
                      if (selectedItems.includes(item.id)) {
                        setSelectedItems(selectedItems.filter(id => id !== item.id));
                      } else {
                        setSelectedItems([...selectedItems, item.id]);
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={selectedItems.includes(item.id)}
                        onChange={() => {}}
                        className="h-4 w-4"
                      />
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          SKU: {item.sku} • {item.receivedQty} units • ${item.unitCost}/unit
                        </p>
                      </div>
                    </div>
                    {item.readyToShip ? (
                      <Badge variant="default">Ready</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Prep Required</Label>
                  <p className="text-xs text-muted-foreground">
                    Poly bagging, bubble wrap, or other prep
                  </p>
                </div>
                <Switch 
                  checked={newShipment.prepRequired}
                  onCheckedChange={(checked) => setNewShipment({ ...newShipment, prepRequired: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>FBA Labeling Required</Label>
                  <p className="text-xs text-muted-foreground">
                    Apply FNSKU labels at warehouse
                  </p>
                </div>
                <Switch 
                  checked={newShipment.labelingRequired}
                  onCheckedChange={(checked) => setNewShipment({ ...newShipment, labelingRequired: checked })}
                />
              </div>
            </div>

            {selectedItems.length > 0 && (
              <>
                <Separator />
                <Alert>
                  <BarChart3 className="h-4 w-4" />
                  <AlertTitle>Shipment Summary</AlertTitle>
                  <AlertDescription>
                    <div className="grid grid-cols-3 gap-4 mt-2">
                      <div>
                        <p className="text-xs text-muted-foreground">Total Units</p>
                        <p className="font-medium">
                          {selectedPO?.items
                            .filter(i => selectedItems.includes(i.id))
                            .reduce((sum, i) => sum + i.receivedQty, 0)} units
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Estimated Cases</p>
                        <p className="font-medium">
                          {Math.ceil((selectedPO?.items
                            .filter(i => selectedItems.includes(i.id))
                            .reduce((sum, i) => sum + i.receivedQty, 0) || 0) / 20)} boxes
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Est. Shipping Cost</p>
                        <p className="font-medium">
                          ${calculateShippingCost(
                            selectedPO?.items.filter(i => selectedItems.includes(i.id)).reduce((sum, i) => sum + i.receivedQty, 0) || 0,
                            Math.ceil((selectedPO?.items.filter(i => selectedItems.includes(i.id)).reduce((sum, i) => sum + i.receivedQty, 0) || 0) / 20),
                            newShipment.destinationFC || 'PHL7'
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateShipmentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateShipment} disabled={selectedItems.length === 0}>
              <Send className="h-4 w-4 mr-2" />
              Create FBA Shipment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
