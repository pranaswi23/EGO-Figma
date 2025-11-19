import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { Textarea } from './ui/textarea';
import { ModuleHeader } from './ModuleHeader';
import { 
  Package, 
  ArrowRightLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Truck,
  Plus,
  Eye,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  MapPin,
  Calendar
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface StockTransfersProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface StockTransfer {
  id: string;
  transferNumber: string;
  sourceWarehouse: string;
  destinationWarehouse: string;
  status: 'pending' | 'approved' | 'in-transit' | 'completed' | 'rejected' | 'cancelled';
  requestedBy: string;
  requestDate: string;
  approvedBy?: string;
  approvalDate?: string;
  shippedDate?: string;
  receivedDate?: string;
  trackingNumber?: string;
  items: TransferItem[];
  reason: string;
  notes?: string;
}

interface TransferItem {
  sku: string;
  productName: string;
  quantityRequested: number;
  quantityApproved?: number;
  quantityShipped?: number;
  quantityReceived?: number;
}

export default function StockTransfers({ onBack, onNavigate }: StockTransfersProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Mock data
  const mockTransfers: StockTransfer[] = [
    {
      id: '1',
      transferNumber: 'TRF-2025-001',
      sourceWarehouse: 'US East Coast - New Jersey',
      destinationWarehouse: 'US West Coast - California',
      status: 'in-transit',
      requestedBy: 'Sarah Johnson',
      requestDate: '2025-10-05',
      approvedBy: 'Michael Chen',
      approvalDate: '2025-10-06',
      shippedDate: '2025-10-07',
      trackingNumber: '1Z999AA10123456789',
      items: [
        { sku: 'PROD-001', productName: 'Premium Wireless Headphones', quantityRequested: 500, quantityApproved: 500, quantityShipped: 500 },
        { sku: 'PROD-002', productName: 'Smartphone Case Set', quantityRequested: 1000, quantityApproved: 1000, quantityShipped: 1000 }
      ],
      reason: 'Restocking west coast inventory due to high demand',
      notes: 'Priority shipment - Amazon FBA receiving deadline Oct 12'
    },
    {
      id: '2',
      transferNumber: 'TRF-2025-002',
      sourceWarehouse: 'Singapore Central',
      destinationWarehouse: 'Malaysia - Kuala Lumpur',
      status: 'pending',
      requestedBy: 'Wei Chen',
      requestDate: '2025-10-08',
      items: [
        { sku: 'PROD-003', productName: 'Portable Charger 20000mAh', quantityRequested: 300, quantityApproved: undefined }
      ],
      reason: 'Initial stock for new Malaysia marketplace',
      notes: 'Waiting for warehouse manager approval'
    },
    {
      id: '3',
      transferNumber: 'TRF-2025-003',
      sourceWarehouse: 'UK Distribution Center',
      destinationWarehouse: 'Germany - Frankfurt',
      status: 'completed',
      requestedBy: 'Emma Wilson',
      requestDate: '2025-09-28',
      approvedBy: 'John Smith',
      approvalDate: '2025-09-29',
      shippedDate: '2025-09-30',
      receivedDate: '2025-10-03',
      trackingNumber: 'DHL-GB-78901234',
      items: [
        { sku: 'PROD-004', productName: 'Kitchen Appliance Bundle', quantityRequested: 200, quantityApproved: 200, quantityShipped: 200, quantityReceived: 200 },
        { sku: 'PROD-005', productName: 'Fitness Tracker Watch', quantityRequested: 150, quantityApproved: 150, quantityShipped: 150, quantityReceived: 150 }
      ],
      reason: 'Quarterly rebalancing - Q4 2025'
    },
    {
      id: '4',
      transferNumber: 'TRF-2025-004',
      sourceWarehouse: 'US East Coast - New Jersey',
      destinationWarehouse: 'Amazon FBA - PHX7',
      status: 'approved',
      requestedBy: 'David Lee',
      requestDate: '2025-10-07',
      approvedBy: 'Sarah Johnson',
      approvalDate: '2025-10-08',
      items: [
        { sku: 'PROD-006', productName: 'Smart Home Hub', quantityRequested: 750, quantityApproved: 750 }
      ],
      reason: 'FBA replenishment - low stock alert',
      notes: 'Ship before Oct 10 to meet Amazon receiving window'
    },
    {
      id: '5',
      transferNumber: 'TRF-2025-005',
      sourceWarehouse: 'China - Shenzhen',
      destinationWarehouse: 'US East Coast - New Jersey',
      status: 'rejected',
      requestedBy: 'Michael Chen',
      requestDate: '2025-10-06',
      approvedBy: 'Operations Manager',
      approvalDate: '2025-10-06',
      items: [
        { sku: 'PROD-007', productName: 'Bluetooth Speaker', quantityRequested: 2000, quantityApproved: 0 }
      ],
      reason: 'Transfer request for new product launch',
      notes: 'Rejected - Insufficient inventory at source warehouse'
    }
  ];

  const [transfers, setTransfers] = useState<StockTransfer[]>(mockTransfers);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: { variant: 'outline', icon: Clock, color: 'text-yellow-600' },
      approved: { variant: 'outline', icon: ThumbsUp, color: 'text-blue-600' },
      'in-transit': { variant: 'default', icon: Truck, color: 'bg-purple-100 text-purple-800' },
      completed: { variant: 'default', icon: CheckCircle2, color: 'bg-green-100 text-green-800' },
      rejected: { variant: 'destructive', icon: ThumbsDown, color: 'text-red-600' },
      cancelled: { variant: 'outline', icon: XCircle, color: 'text-gray-600' }
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
      </Badge>
    );
  };

  const filteredTransfers = transfers.filter(transfer => {
    return filterStatus === 'all' || transfer.status === filterStatus;
  });

  const pendingTransfers = transfers.filter(t => t.status === 'pending').length;
  const inTransitTransfers = transfers.filter(t => t.status === 'in-transit').length;
  const completedTransfers = transfers.filter(t => t.status === 'completed').length;

  const handleApprove = (transferId: string) => {
    setTransfers(prev => prev.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer, 
            status: 'approved' as const,
            approvedBy: 'Current User',
            approvalDate: new Date().toISOString().split('T')[0],
            items: transfer.items.map(item => ({ ...item, quantityApproved: item.quantityRequested }))
          }
        : transfer
    ));
  };

  const handleReject = (transferId: string) => {
    setTransfers(prev => prev.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer, 
            status: 'rejected' as const,
            approvedBy: 'Current User',
            approvalDate: new Date().toISOString().split('T')[0]
          }
        : transfer
    ));
  };

  const handleShip = (transferId: string) => {
    setTransfers(prev => prev.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer, 
            status: 'in-transit' as const,
            shippedDate: new Date().toISOString().split('T')[0],
            items: transfer.items.map(item => ({ ...item, quantityShipped: item.quantityApproved }))
          }
        : transfer
    ));
  };

  const handleReceive = (transferId: string) => {
    setTransfers(prev => prev.map(transfer => 
      transfer.id === transferId 
        ? { 
            ...transfer, 
            status: 'completed' as const,
            receivedDate: new Date().toISOString().split('T')[0],
            items: transfer.items.map(item => ({ ...item, quantityReceived: item.quantityShipped }))
          }
        : transfer
    ));
  };

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Stock Transfers"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <Button size="sm" className="gap-2" onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            Create Transfer Request
          </Button>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Transfers</CardDescription>
            <CardTitle className="text-3xl">{transfers.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <ArrowRightLeft className="h-4 w-4" />
              <span>All time</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Pending Approval</CardDescription>
            <CardTitle className="text-3xl">{pendingTransfers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-yellow-600">
              <Clock className="h-4 w-4" />
              <span>Requires action</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>In Transit</CardDescription>
            <CardTitle className="text-3xl">{inTransitTransfers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <Truck className="h-4 w-4" />
              <span>Currently shipping</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Completed (30d)</CardDescription>
            <CardTitle className="text-3xl">{completedTransfers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Successfully transferred</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Approvals Alert */}
      {pendingTransfers > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Action Required:</strong> {pendingTransfers} transfer request(s) pending approval.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Status</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="in-transit">In Transit</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transfers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transfer Requests ({filteredTransfers.length})</CardTitle>
          <CardDescription>
            View and manage all stock transfer requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transfer #</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Request Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransfers.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell>
                    <code className="text-sm">{transfer.transferNumber}</code>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{transfer.sourceWarehouse}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{transfer.destinationWarehouse}</span>
                    </div>
                  </TableCell>
                  <TableCell>{transfer.requestedBy}</TableCell>
                  <TableCell>{transfer.requestDate}</TableCell>
                  <TableCell>{getStatusBadge(transfer.status)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{transfer.items.length} item(s)</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedTransfer(transfer)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Transfer Details: {transfer.transferNumber}</DialogTitle>
                            <DialogDescription>
                              Complete transfer request information
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Transfer Info */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Transfer Number</Label>
                                <p><code>{transfer.transferNumber}</code></p>
                              </div>
                              <div>
                                <Label>Status</Label>
                                <div>{getStatusBadge(transfer.status)}</div>
                              </div>
                              <div>
                                <Label>Source Warehouse</Label>
                                <p>{transfer.sourceWarehouse}</p>
                              </div>
                              <div>
                                <Label>Destination Warehouse</Label>
                                <p>{transfer.destinationWarehouse}</p>
                              </div>
                              <div>
                                <Label>Requested By</Label>
                                <p>{transfer.requestedBy}</p>
                              </div>
                              <div>
                                <Label>Request Date</Label>
                                <p className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-400" />
                                  {transfer.requestDate}
                                </p>
                              </div>
                              {transfer.approvedBy && (
                                <>
                                  <div>
                                    <Label>Approved By</Label>
                                    <p>{transfer.approvedBy}</p>
                                  </div>
                                  <div>
                                    <Label>Approval Date</Label>
                                    <p>{transfer.approvalDate}</p>
                                  </div>
                                </>
                              )}
                              {transfer.trackingNumber && (
                                <>
                                  <div>
                                    <Label>Tracking Number</Label>
                                    <p><code>{transfer.trackingNumber}</code></p>
                                  </div>
                                  <div>
                                    <Label>Shipped Date</Label>
                                    <p>{transfer.shippedDate}</p>
                                  </div>
                                </>
                              )}
                              {transfer.receivedDate && (
                                <div>
                                  <Label>Received Date</Label>
                                  <p>{transfer.receivedDate}</p>
                                </div>
                              )}
                            </div>

                            <div>
                              <Label>Reason for Transfer</Label>
                              <p className="text-sm text-gray-600">{transfer.reason}</p>
                            </div>

                            {transfer.notes && (
                              <div>
                                <Label>Additional Notes</Label>
                                <p className="text-sm text-gray-600">{transfer.notes}</p>
                              </div>
                            )}

                            {/* Transfer Items */}
                            <div>
                              <Label className="mb-2 block">Transfer Items</Label>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>SKU</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Requested</TableHead>
                                    {transfer.quantityApproved !== undefined && <TableHead>Approved</TableHead>}
                                    {transfer.quantityShipped !== undefined && <TableHead>Shipped</TableHead>}
                                    {transfer.quantityReceived !== undefined && <TableHead>Received</TableHead>}
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {transfer.items.map((item, idx) => (
                                    <TableRow key={idx}>
                                      <TableCell><code className="text-sm">{item.sku}</code></TableCell>
                                      <TableCell>{item.productName}</TableCell>
                                      <TableCell>{item.quantityRequested}</TableCell>
                                      {item.quantityApproved !== undefined && (
                                        <TableCell>{item.quantityApproved}</TableCell>
                                      )}
                                      {item.quantityShipped !== undefined && (
                                        <TableCell>{item.quantityShipped}</TableCell>
                                      )}
                                      {item.quantityReceived !== undefined && (
                                        <TableCell>{item.quantityReceived}</TableCell>
                                      )}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 pt-4 border-t">
                              {transfer.status === 'pending' && (
                                <>
                                  <Button 
                                    className="flex-1 gap-2"
                                    onClick={() => {
                                      handleApprove(transfer.id);
                                      setSelectedTransfer(null);
                                    }}
                                  >
                                    <ThumbsUp className="h-4 w-4" />
                                    Approve Transfer
                                  </Button>
                                  <Button 
                                    variant="destructive"
                                    className="flex-1 gap-2"
                                    onClick={() => {
                                      handleReject(transfer.id);
                                      setSelectedTransfer(null);
                                    }}
                                  >
                                    <ThumbsDown className="h-4 w-4" />
                                    Reject Transfer
                                  </Button>
                                </>
                              )}
                              {transfer.status === 'approved' && (
                                <Button 
                                  className="flex-1 gap-2"
                                  onClick={() => {
                                    handleShip(transfer.id);
                                    setSelectedTransfer(null);
                                  }}
                                >
                                  <Truck className="h-4 w-4" />
                                  Mark as Shipped
                                </Button>
                              )}
                              {transfer.status === 'in-transit' && (
                                <Button 
                                  className="flex-1 gap-2"
                                  onClick={() => {
                                    handleReceive(transfer.id);
                                    setSelectedTransfer(null);
                                  }}
                                >
                                  <Package className="h-4 w-4" />
                                  Confirm Receipt
                                </Button>
                              )}
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {transfer.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleApprove(transfer.id)}
                          >
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleReject(transfer.id)}
                          >
                            <ThumbsDown className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Transfer Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Transfer Request</DialogTitle>
            <DialogDescription>
              Request inventory transfer between warehouses
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Source Warehouse</Label>
                <select className="w-full p-2 border rounded-md">
                  <option>US East Coast - New Jersey</option>
                  <option>US West Coast - California</option>
                  <option>UK Distribution Center</option>
                  <option>Singapore Central</option>
                  <option>China - Shenzhen</option>
                </select>
              </div>
              <div>
                <Label>Destination Warehouse</Label>
                <select className="w-full p-2 border rounded-md">
                  <option>US East Coast - New Jersey</option>
                  <option>US West Coast - California</option>
                  <option>UK Distribution Center</option>
                  <option>Singapore Central</option>
                  <option>Malaysia - Kuala Lumpur</option>
                  <option>Amazon FBA - PHX7</option>
                </select>
              </div>
            </div>
            <div>
              <Label>Reason for Transfer</Label>
              <Textarea placeholder="Explain why this transfer is needed" />
            </div>
            <div>
              <Label>Additional Notes (Optional)</Label>
              <Textarea placeholder="Any special instructions or deadlines" />
            </div>
            <div>
              <Label className="mb-2 block">Items to Transfer</Label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input placeholder="SKU" className="flex-1" />
                  <Input placeholder="Quantity" type="number" className="w-32" />
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1">Create Transfer Request</Button>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
