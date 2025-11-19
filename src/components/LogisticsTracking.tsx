import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { ModuleHeader } from './ModuleHeader';
import { 
  Truck, 
  Package, 
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Plus,
  Settings,
  TrendingUp,
  Calendar
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface LogisticsTrackingProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface Shipment {
  id: string;
  trackingNumber: string;
  carrier: string;
  status: 'pending' | 'picked-up' | 'in-transit' | 'out-for-delivery' | 'delivered' | 'delayed' | 'exception';
  origin: string;
  destination: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  currentLocation?: string;
  orderNumber: string;
  items: number;
  weight: number;
  lastUpdate: string;
  trackingHistory: TrackingEvent[];
}

interface TrackingEvent {
  timestamp: string;
  location: string;
  status: string;
  description: string;
}

interface Carrier {
  id: string;
  name: string;
  trackingUrl: string;
  apiEnabled: boolean;
  avgDeliveryTime: number;
  onTimeRate: number;
  activeShipments: number;
}

export default function LogisticsTracking({ onBack, onNavigate }: LogisticsTrackingProps) {
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCarrier, setFilterCarrier] = useState<string>('all');

  // Mock shipment data
  const mockShipments: Shipment[] = [
    {
      id: '1',
      trackingNumber: '1Z999AA10123456789',
      carrier: 'UPS',
      status: 'in-transit',
      origin: 'New Jersey, USA',
      destination: 'California, USA',
      estimatedDelivery: '2025-10-10',
      currentLocation: 'Chicago, IL',
      orderNumber: 'ORD-2025-001',
      items: 3,
      weight: 12.5,
      lastUpdate: '2025-10-08 14:30',
      trackingHistory: [
        { timestamp: '2025-10-08 14:30', location: 'Chicago, IL', status: 'In Transit', description: 'Package arrived at UPS facility' },
        { timestamp: '2025-10-08 08:15', location: 'Cleveland, OH', status: 'In Transit', description: 'Package departed facility' },
        { timestamp: '2025-10-07 22:00', location: 'Philadelphia, PA', status: 'In Transit', description: 'Package in transit' },
        { timestamp: '2025-10-07 18:00', location: 'New Jersey, NJ', status: 'Picked Up', description: 'Package picked up from warehouse' },
      ]
    },
    {
      id: '2',
      trackingNumber: 'FEDEX-789012345',
      carrier: 'FedEx',
      status: 'out-for-delivery',
      origin: 'Singapore',
      destination: 'Kuala Lumpur, Malaysia',
      estimatedDelivery: '2025-10-08',
      currentLocation: 'Kuala Lumpur Distribution Center',
      orderNumber: 'ORD-2025-002',
      items: 1,
      weight: 5.2,
      lastUpdate: '2025-10-08 08:00',
      trackingHistory: [
        { timestamp: '2025-10-08 08:00', location: 'Kuala Lumpur, MY', status: 'Out for Delivery', description: 'Package loaded on delivery vehicle' },
        { timestamp: '2025-10-08 06:00', location: 'Kuala Lumpur, MY', status: 'Arrived', description: 'Package arrived at destination facility' },
        { timestamp: '2025-10-07 14:00', location: 'Singapore', status: 'In Transit', description: 'Departed origin facility' },
      ]
    },
    {
      id: '3',
      trackingNumber: 'DHL-GB-456789',
      carrier: 'DHL',
      status: 'delivered',
      origin: 'London, UK',
      destination: 'Frankfurt, Germany',
      estimatedDelivery: '2025-10-05',
      actualDelivery: '2025-10-05 11:30',
      currentLocation: 'Frankfurt, Germany',
      orderNumber: 'ORD-2025-003',
      items: 5,
      weight: 18.0,
      lastUpdate: '2025-10-05 11:30',
      trackingHistory: [
        { timestamp: '2025-10-05 11:30', location: 'Frankfurt, DE', status: 'Delivered', description: 'Package delivered successfully' },
        { timestamp: '2025-10-05 09:00', location: 'Frankfurt, DE', status: 'Out for Delivery', description: 'Out for delivery' },
        { timestamp: '2025-10-04 20:00', location: 'Frankfurt, DE', status: 'Arrived', description: 'Arrived at destination facility' },
        { timestamp: '2025-10-04 08:00', location: 'Brussels, BE', status: 'In Transit', description: 'In transit' },
        { timestamp: '2025-10-03 16:00', location: 'London, UK', status: 'Picked Up', description: 'Package picked up' },
      ]
    },
    {
      id: '4',
      trackingNumber: 'USPS-123456789',
      carrier: 'USPS',
      status: 'delayed',
      origin: 'Los Angeles, USA',
      destination: 'New York, USA',
      estimatedDelivery: '2025-10-07',
      currentLocation: 'Denver, CO',
      orderNumber: 'ORD-2025-004',
      items: 2,
      weight: 8.5,
      lastUpdate: '2025-10-07 16:00',
      trackingHistory: [
        { timestamp: '2025-10-07 16:00', location: 'Denver, CO', status: 'Delayed', description: 'Weather delay - updated delivery date TBD' },
        { timestamp: '2025-10-06 10:00', location: 'Las Vegas, NV', status: 'In Transit', description: 'In transit to next facility' },
        { timestamp: '2025-10-05 14:00', location: 'Los Angeles, CA', status: 'Picked Up', description: 'Accepted at USPS facility' },
      ]
    },
  ];

  const carriers: Carrier[] = [
    {
      id: '1',
      name: 'UPS',
      trackingUrl: 'https://www.ups.com/track?tracknum=',
      apiEnabled: true,
      avgDeliveryTime: 3.2,
      onTimeRate: 94.5,
      activeShipments: 45
    },
    {
      id: '2',
      name: 'FedEx',
      trackingUrl: 'https://www.fedex.com/fedextrack/?tracknumbers=',
      apiEnabled: true,
      avgDeliveryTime: 2.8,
      onTimeRate: 96.2,
      activeShipments: 38
    },
    {
      id: '3',
      name: 'DHL',
      trackingUrl: 'https://www.dhl.com/en/express/tracking.html?AWB=',
      apiEnabled: true,
      avgDeliveryTime: 4.1,
      onTimeRate: 91.8,
      activeShipments: 22
    },
    {
      id: '4',
      name: 'USPS',
      trackingUrl: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=',
      apiEnabled: true,
      avgDeliveryTime: 4.5,
      onTimeRate: 89.3,
      activeShipments: 31
    },
  ];

  const [shipments, setShipments] = useState<Shipment[]>(mockShipments);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: { variant: 'outline', icon: Clock, color: 'text-gray-600' },
      'picked-up': { variant: 'outline', icon: Package, color: 'text-blue-600' },
      'in-transit': { variant: 'default', icon: Truck, color: 'bg-blue-100 text-blue-800' },
      'out-for-delivery': { variant: 'default', icon: Truck, color: 'bg-purple-100 text-purple-800' },
      delivered: { variant: 'default', icon: CheckCircle2, color: 'bg-green-100 text-green-800' },
      delayed: { variant: 'destructive', icon: AlertTriangle, color: 'text-orange-600' },
      exception: { variant: 'destructive', icon: AlertTriangle, color: 'text-red-600' }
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

  const filteredShipments = shipments.filter(shipment => {
    const matchesStatus = filterStatus === 'all' || shipment.status === filterStatus;
    const matchesCarrier = filterCarrier === 'all' || shipment.carrier === filterCarrier;
    return matchesStatus && matchesCarrier;
  });

  const activeShipments = shipments.filter(s => !['delivered', 'exception'].includes(s.status)).length;
  const delayedShipments = shipments.filter(s => s.status === 'delayed').length;
  const deliveredToday = shipments.filter(s => s.status === 'delivered').length;

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Logistics & Shipment Tracking"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2">
              <Settings className="h-4 w-4" />
              Configure Carriers
            </Button>
            <Button size="sm" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Sync All Tracking
            </Button>
          </>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Shipments</CardDescription>
            <CardTitle className="text-3xl">{activeShipments}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Truck className="h-4 w-4" />
              <span>In transit</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Delayed Shipments</CardDescription>
            <CardTitle className="text-3xl">{delayedShipments}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <AlertTriangle className="h-4 w-4" />
              <span>Require attention</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Delivered (24h)</CardDescription>
            <CardTitle className="text-3xl">{deliveredToday}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Successfully delivered</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Carriers</CardDescription>
            <CardTitle className="text-3xl">{carriers.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <TrendingUp className="h-4 w-4" />
              <span>API integrated</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delayed Shipments Alert */}
      {delayedShipments > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Attention Required:</strong> {delayedShipments} shipment(s) are experiencing delays.
            Review and contact customers if necessary.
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
                <option value="picked-up">Picked Up</option>
                <option value="in-transit">In Transit</option>
                <option value="out-for-delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="delayed">Delayed</option>
              </select>
            </div>
            <div>
              <Label>Carrier</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={filterCarrier}
                onChange={(e) => setFilterCarrier(e.target.value)}
              >
                <option value="all">All Carriers</option>
                {carriers.map(carrier => (
                  <option key={carrier.id} value={carrier.name}>{carrier.name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Search Tracking Number</Label>
              <Input placeholder="Enter tracking number..." />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Shipments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Shipments ({filteredShipments.length})</CardTitle>
          <CardDescription>
            Real-time tracking for all shipments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tracking #</TableHead>
                <TableHead>Carrier</TableHead>
                <TableHead>Order #</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Location</TableHead>
                <TableHead>Est. Delivery</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShipments.map((shipment) => (
                <TableRow key={shipment.id}>
                  <TableCell>
                    <code className="text-sm">{shipment.trackingNumber}</code>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{shipment.carrier}</Badge>
                  </TableCell>
                  <TableCell>{shipment.orderNumber}</TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      {shipment.origin}
                      <span className="mx-1">→</span>
                      {shipment.destination}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(shipment.status)}</TableCell>
                  <TableCell className="text-sm">{shipment.currentLocation || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      {shipment.actualDelivery || shipment.estimatedDelivery}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedShipment(shipment)}
                          >
                            <Package className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Shipment Tracking Details</DialogTitle>
                            <DialogDescription>
                              {shipment.trackingNumber}
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Shipment Info */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Tracking Number</Label>
                                <p><code>{shipment.trackingNumber}</code></p>
                              </div>
                              <div>
                                <Label>Carrier</Label>
                                <div>
                                  <Badge variant="outline">{shipment.carrier}</Badge>
                                </div>
                              </div>
                              <div>
                                <Label>Order Number</Label>
                                <p>{shipment.orderNumber}</p>
                              </div>
                              <div>
                                <Label>Status</Label>
                                <div>{getStatusBadge(shipment.status)}</div>
                              </div>
                              <div>
                                <Label>Origin</Label>
                                <p>{shipment.origin}</p>
                              </div>
                              <div>
                                <Label>Destination</Label>
                                <p>{shipment.destination}</p>
                              </div>
                              <div>
                                <Label>Items</Label>
                                <p>{shipment.items} package(s)</p>
                              </div>
                              <div>
                                <Label>Weight</Label>
                                <p>{shipment.weight} kg</p>
                              </div>
                              <div>
                                <Label>Estimated Delivery</Label>
                                <p>{shipment.estimatedDelivery}</p>
                              </div>
                              {shipment.actualDelivery && (
                                <div>
                                  <Label>Actual Delivery</Label>
                                  <p>{shipment.actualDelivery}</p>
                                </div>
                              )}
                            </div>

                            {/* Tracking History */}
                            <div>
                              <Label className="mb-3 block">Tracking History</Label>
                              <div className="space-y-3">
                                {shipment.trackingHistory.map((event, idx) => (
                                  <div key={idx} className="flex gap-3 pb-3 border-b last:border-0">
                                    <div className="flex flex-col items-center">
                                      <div className={`w-3 h-3 rounded-full ${
                                        idx === 0 ? 'bg-blue-600' : 'bg-gray-300'
                                      }`} />
                                      {idx < shipment.trackingHistory.length - 1 && (
                                        <div className="w-0.5 h-full bg-gray-300 mt-1" />
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-sm">{event.status}</p>
                                      <p className="text-sm text-gray-600">{event.description}</p>
                                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                        <span className="flex items-center gap-1">
                                          <MapPin className="h-3 w-3" />
                                          {event.location}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <Clock className="h-3 w-3" />
                                          {event.timestamp}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Button className="flex-1 gap-2" asChild>
                                <a 
                                  href={`${carriers.find(c => c.name === shipment.carrier)?.trackingUrl}${shipment.trackingNumber}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                  Track on {shipment.carrier} Website
                                </a>
                              </Button>
                              <Button variant="outline">
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button variant="ghost" size="sm" asChild>
                        <a 
                          href={`${carriers.find(c => c.name === shipment.carrier)?.trackingUrl}${shipment.trackingNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Carrier Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Carrier Performance</CardTitle>
          <CardDescription>
            Overview of carrier metrics and reliability
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Carrier</TableHead>
                <TableHead>API Status</TableHead>
                <TableHead>Active Shipments</TableHead>
                <TableHead>Avg. Delivery Time</TableHead>
                <TableHead>On-Time Rate</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carriers.map((carrier) => (
                <TableRow key={carrier.id}>
                  <TableCell>{carrier.name}</TableCell>
                  <TableCell>
                    <Badge variant={carrier.apiEnabled ? 'default' : 'outline'}>
                      {carrier.apiEnabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </TableCell>
                  <TableCell>{carrier.activeShipments}</TableCell>
                  <TableCell>{carrier.avgDeliveryTime} days</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={carrier.onTimeRate >= 95 ? 'text-green-600' : carrier.onTimeRate >= 90 ? 'text-yellow-600' : 'text-red-600'}>
                        {carrier.onTimeRate}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
