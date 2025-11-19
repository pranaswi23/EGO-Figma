import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Zap, Settings, CheckCircle, XCircle, Clock, RefreshCw, Plus,
  Package, Truck, MapPin, FileText, Activity, AlertTriangle,
  Database, Link, Send, Download, Upload, Eye, Edit, Trash2,
  ShoppingCart, Box, Warehouse, Globe, ArrowRight, Info
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface WMSProvider {
  id: string;
  name: string;
  logo: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
  apiEndpoint?: string;
  capabilities: string[];
}

interface WMSConnection {
  id: string;
  providerId: string;
  name: string;
  connectionType: 'oauth' | 'api-key';
  apiKey?: string;
  apiSecret?: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiry?: string;
  warehouseId?: string;
  endpoint: string;
  isActive: boolean;
  createdAt: string;
  lastSyncAt?: string;
  scopes?: string[];
}

interface PrepInstruction {
  id: string;
  sku: string;
  productName: string;
  warehouse: string;
  prepType: string;
  instructions: string;
  quantity: number;
  status: 'pending' | 'sent' | 'processing' | 'complete' | 'failed';
  createdAt: string;
  sentAt?: string;
}

interface ShippingOrder {
  id: string;
  orderId: string;
  warehouse: string;
  destination: string;
  items: Array<{ sku: string; quantity: number }>;
  shippingMethod: string;
  status: 'draft' | 'sent' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
}

interface WMSIntegrationHubProps {
  onNavigate?: (page: string) => void;
}

export default function WMSIntegrationHub({ onNavigate }: WMSIntegrationHubProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [showAddConnection, setShowAddConnection] = useState(false);
  const [showSendInstructions, setShowSendInstructions] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedSku, setSelectedSku] = useState<string>('');

  // Mock WMS Providers
  const [wmsProviders] = useState<WMSProvider[]>([
    {
      id: 'shiphero',
      name: 'ShipHero',
      logo: '🚢',
      status: 'connected',
      lastSync: '2 minutes ago',
      apiEndpoint: 'https://api.shiphero.com/graphql',
      capabilities: ['Inventory Sync', 'Order Fulfillment', 'Returns', 'Shipping Labels', 'Prep Instructions']
    },
    {
      id: 'mintsoft',
      name: 'Mintsoft',
      logo: '🌿',
      status: 'connected',
      lastSync: '5 minutes ago',
      apiEndpoint: 'https://api.mintsoft.co.uk/v1',
      capabilities: ['Inventory Management', 'Order Processing', 'Multi-Warehouse', 'Prep Notes', 'Batch Picking']
    },
    {
      id: '3pl',
      name: '3PL Central',
      logo: '📦',
      status: 'disconnected',
      apiEndpoint: 'https://secure-wms.com/api',
      capabilities: ['Warehouse Management', 'Order Fulfillment', 'Inventory Tracking', 'Kitting']
    },
    {
      id: 'shipstation',
      name: 'ShipStation',
      logo: '⚓',
      status: 'connected',
      lastSync: '1 hour ago',
      apiEndpoint: 'https://ssapi.shipstation.com',
      capabilities: ['Multi-Carrier Shipping', 'Order Management', 'Tracking', 'Label Generation']
    },
    {
      id: 'shipbob',
      name: 'ShipBob',
      logo: '🎯',
      status: 'disconnected',
      apiEndpoint: 'https://api.shipbob.com/1.0',
      capabilities: ['Fulfillment', 'Inventory', 'Returns', '2-Day Delivery']
    },
    {
      id: 'logiwa',
      name: 'Logiwa',
      logo: '🔷',
      status: 'disconnected',
      apiEndpoint: 'https://api.logiwa.com/api',
      capabilities: ['Cloud WMS', 'Inventory Optimization', 'Direct Integration', 'Real-time Sync']
    }
  ]);

  const [connections, setConnections] = useState<WMSConnection[]>([
    {
      id: '1',
      providerId: 'shiphero',
      name: 'ShipHero - US East Warehouse',
      connectionType: 'oauth',
      accessToken: 'oauth_••••••••••••3f4a',
      refreshToken: 'refresh_••••••••••••',
      tokenExpiry: '2025-10-10 14:32:00',
      endpoint: 'https://api.shiphero.com/graphql',
      isActive: true,
      createdAt: '2025-01-15',
      lastSyncAt: '2025-10-09 14:32:00',
      scopes: ['inventory:read', 'inventory:write', 'orders:read', 'orders:write']
    },
    {
      id: '2',
      providerId: 'mintsoft',
      name: 'Mintsoft - UK Distribution Center',
      connectionType: 'api-key',
      apiKey: 'mint_••••••••••••8b2c',
      apiSecret: '••••••••••••',
      endpoint: 'https://api.mintsoft.co.uk/v1',
      isActive: true,
      createdAt: '2025-02-01',
      lastSyncAt: '2025-10-09 14:28:00'
    }
  ]);

  const [prepInstructions, setPrepInstructions] = useState<PrepInstruction[]>([
    {
      id: '1',
      sku: 'ABC-001',
      productName: 'Premium Yoga Mat',
      warehouse: 'ShipHero - US East',
      prepType: 'Poly Bagging',
      instructions: 'Place in clear poly bag with suffocation warning. Apply barcode label on outside.',
      quantity: 500,
      status: 'complete',
      createdAt: '2025-10-08',
      sentAt: '2025-10-08 09:15:00'
    },
    {
      id: '2',
      sku: 'XYZ-204',
      productName: 'Stainless Steel Water Bottle',
      warehouse: 'Mintsoft - UK',
      prepType: 'Bubble Wrap',
      instructions: 'Wrap in bubble wrap. Box in Amazon-compliant box. Mark as fragile.',
      quantity: 250,
      status: 'processing',
      createdAt: '2025-10-09',
      sentAt: '2025-10-09 08:30:00'
    },
    {
      id: '3',
      sku: 'DEF-789',
      productName: 'Organic Cotton T-Shirt',
      warehouse: 'ShipHero - US East',
      prepType: 'Hang Tag',
      instructions: 'Attach branded hang tag. Fold and place in poly bag.',
      quantity: 1000,
      status: 'pending',
      createdAt: '2025-10-09'
    }
  ]);

  const [shippingOrders, setShippingOrders] = useState<ShippingOrder[]>([
    {
      id: 'SO-1001',
      orderId: 'AMZ-2025-001234',
      warehouse: 'ShipHero - US East',
      destination: 'Amazon FBA - PHX7',
      items: [
        { sku: 'ABC-001', quantity: 200 },
        { sku: 'ABC-002', quantity: 150 }
      ],
      shippingMethod: 'LTL Freight',
      status: 'shipped',
      createdAt: '2025-10-07'
    },
    {
      id: 'SO-1002',
      orderId: 'WMT-2025-005678',
      warehouse: 'Mintsoft - UK',
      destination: 'Walmart FC - 6092',
      items: [
        { sku: 'XYZ-204', quantity: 100 }
      ],
      shippingMethod: 'Parcel',
      status: 'processing',
      createdAt: '2025-10-09'
    }
  ]);

  const [newConnection, setNewConnection] = useState<Partial<WMSConnection>>({
    providerId: '',
    name: '',
    connectionType: 'api-key',
    apiKey: '',
    apiSecret: '',
    accessToken: '',
    refreshToken: '',
    tokenExpiry: '',
    warehouseId: '',
    endpoint: '',
    scopes: []
  });

  const [newPrepInstruction, setNewPrepInstruction] = useState({
    sku: '',
    productName: '',
    warehouse: '',
    prepType: '',
    instructions: '',
    quantity: ''
  });

  // Prep Templates (synced with ProductPrepNotes)
  const [prepTemplates] = useState([
    {
      id: 'template-1',
      name: 'Amazon US FBA Standard',
      region: 'US',
      marketplace: 'Amazon',
      prepTypes: ['Poly Bagging', 'Labeling'],
      instructions: '• Apply FNSKU label on each unit\n• Cover existing barcodes completely\n• Poly bag required for units (suffocation warning if >5mil)\n• Box must be sturdy with 6 sides intact\n• Maximum weight: 50 lbs per box'
    },
    {
      id: 'template-2',
      name: 'Walmart WFS Standard',
      region: 'US',
      marketplace: 'Walmart',
      prepTypes: ['Labeling', 'Boxing'],
      instructions: '• Use Walmart WFS labels\n• GS1 barcode must be visible\n• Standard shipping box (200# test)\n• Maximum 30 lbs per carton for WFS'
    },
    {
      id: 'template-3',
      name: 'Amazon Canada Bilingual',
      region: 'Canada',
      marketplace: 'Amazon',
      prepTypes: ['Poly Bagging', 'Labeling', 'Hang Tag'],
      instructions: '• FNSKU labels (same as US)\n• Bilingual labels required (EN/FR)\n• Country of origin must be visible\n• French language manual included'
    },
    {
      id: 'template-4',
      name: 'Electronics Bubble Wrap',
      region: 'US',
      marketplace: 'Amazon',
      prepTypes: ['Bubble Wrap', 'Boxing'],
      instructions: '• Wrap each unit in bubble wrap\n• Place in rigid box\n• Mark as fragile\n• Include protective corner guards'
    },
    {
      id: 'template-5',
      name: 'Apparel Standard Prep',
      region: 'US',
      marketplace: 'Amazon',
      prepTypes: ['Hang Tag', 'Poly Bagging'],
      instructions: '• Attach branded hang tag\n• Fold neatly\n• Place in clear poly bag\n• Remove price stickers'
    }
  ]);

  // Products with assigned templates
  const [products] = useState([
    { sku: 'SAMSQ65-4K', name: '65" UHD Samsung Television', templates: ['template-1', 'template-4'] },
    { sku: 'WBH-PREM-001', name: 'Wireless Bluetooth Headphones', templates: ['template-1'] },
    { sku: 'SPC-IP15P-001', name: 'Smartphone Case', templates: ['template-1'] },
    { sku: 'GMK-RGB-W001', name: 'Gaming Mechanical Keyboard', templates: ['template-1'] },
    { sku: 'APRL-TSH-001', name: 'Organic Cotton T-Shirt', templates: ['template-5'] },
    { sku: 'APRL-JKT-002', name: 'Winter Jacket', templates: ['template-5'] },
    { sku: 'ELEC-TAB-001', name: 'Tablet 10-inch', templates: ['template-1', 'template-4'] },
    { sku: 'HOME-LAMP-001', name: 'Desk Lamp LED', templates: ['template-1'] }
  ]);

  const handleAddConnection = () => {
    if (!newConnection.providerId || !newConnection.name) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate based on connection type
    if (newConnection.connectionType === 'oauth' && !newConnection.accessToken) {
      toast.error('Please authorize the connection first');
      return;
    }

    if (newConnection.connectionType === 'api-key' && !newConnection.apiKey) {
      toast.error('Please provide an API key');
      return;
    }

    const provider = wmsProviders.find(p => p.id === newConnection.providerId);
    
    const connection: WMSConnection = {
      id: Date.now().toString(),
      providerId: newConnection.providerId!,
      name: newConnection.name!,
      connectionType: newConnection.connectionType || 'api-key',
      apiKey: newConnection.apiKey,
      apiSecret: newConnection.apiSecret,
      accessToken: newConnection.accessToken,
      refreshToken: newConnection.refreshToken,
      tokenExpiry: newConnection.tokenExpiry,
      warehouseId: newConnection.warehouseId,
      endpoint: newConnection.endpoint || provider?.apiEndpoint || '',
      isActive: true,
      createdAt: new Date().toISOString().split('T')[0],
      scopes: newConnection.scopes
    };

    setConnections([...connections, connection]);
    setShowAddConnection(false);
    setNewConnection({ providerId: '', name: '', apiKey: '', apiSecret: '', warehouseId: '', endpoint: '' });
    toast.success(`Successfully connected to ${provider?.name}`);
  };

  const handleSendPrepInstructions = () => {
    if (!newPrepInstruction.sku || !newPrepInstruction.warehouse || !newPrepInstruction.prepType) {
      toast.error('Please fill in all required fields');
      return;
    }

    const instruction: PrepInstruction = {
      id: Date.now().toString(),
      sku: newPrepInstruction.sku,
      productName: newPrepInstruction.productName,
      warehouse: newPrepInstruction.warehouse,
      prepType: newPrepInstruction.prepType,
      instructions: newPrepInstruction.instructions,
      quantity: parseInt(newPrepInstruction.quantity) || 0,
      status: 'sent',
      createdAt: new Date().toISOString().split('T')[0],
      sentAt: new Date().toLocaleString()
    };

    setPrepInstructions([instruction, ...prepInstructions]);
    setShowSendInstructions(false);
    setNewPrepInstruction({ sku: '', productName: '', warehouse: '', prepType: '', instructions: '', quantity: '' });
    toast.success('Prep instructions sent to warehouse');
  };

  const loadTemplateForSku = (sku: string) => {
    const product = products.find(p => p.sku === sku);
    if (!product || product.templates.length === 0) {
      toast.info('No prep templates assigned to this SKU. You can create one in Prep Notes.');
      return;
    }

    // Get the first template
    const template = prepTemplates.find(t => t.id === product.templates[0]);
    if (template) {
      setNewPrepInstruction({
        ...newPrepInstruction,
        sku: sku,
        productName: product.name,
        prepType: template.prepTypes[0],
        instructions: template.instructions
      });
      toast.success(`Loaded template: ${template.name}`);
      setShowTemplateSelector(false);
    }
  };

  const handleSkuSelect = (sku: string) => {
    const product = products.find(p => p.sku === sku);
    if (product) {
      setSelectedSku(sku);
      setNewPrepInstruction({
        ...newPrepInstruction,
        sku: sku,
        productName: product.name
      });
    }
  };

  const handleTestConnection = (connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (!connection) return;

    toast.loading('Testing connection...', { id: 'test-connection' });
    
    setTimeout(() => {
      toast.success(`Successfully connected to ${connection.name}`, { id: 'test-connection' });
      
      // Update last sync time
      setConnections(connections.map(c => 
        c.id === connectionId 
          ? { ...c, lastSyncAt: new Date().toLocaleString() }
          : c
      ));
    }, 1500);
  };

  const handleSyncInventory = (connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (!connection) return;

    toast.loading('Syncing inventory...', { id: 'sync-inventory' });
    
    setTimeout(() => {
      toast.success(`Inventory synced from ${connection.name}`, { id: 'sync-inventory' });
      
      setConnections(connections.map(c => 
        c.id === connectionId 
          ? { ...c, lastSyncAt: new Date().toLocaleString() }
          : c
      ));
    }, 2000);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; icon: any }> = {
      connected: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      disconnected: { variant: 'secondary', icon: <XCircle className="h-3 w-3" /> },
      error: { variant: 'destructive', icon: <AlertTriangle className="h-3 w-3" /> },
      pending: { variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
      sent: { variant: 'default', icon: <Send className="h-3 w-3" /> },
      processing: { variant: 'default', icon: <RefreshCw className="h-3 w-3" /> },
      complete: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      failed: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
      shipped: { variant: 'default', icon: <Truck className="h-3 w-3" /> },
      delivered: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      draft: { variant: 'secondary', icon: <FileText className="h-3 w-3" /> }
    };

    const config = variants[status] || variants.disconnected;

    return (
      <Badge variant={config.variant} className="gap-1">
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2">
              <Zap className="h-8 w-8 text-primary" />
              WMS Integration Hub
            </h1>
            <p className="text-muted-foreground mt-1">
              Connect and manage your warehouse management systems
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onNavigate?.('prep-notes')}>
              <FileText className="h-4 w-4 mr-2" />
              Manage Prep Templates
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh All
            </Button>
            <Dialog open={showAddConnection} onOpenChange={setShowAddConnection}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Connection
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add WMS Connection</DialogTitle>
                  <DialogDescription>
                    Connect a new warehouse management system to Epic Global
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>WMS Provider *</Label>
                    <Select 
                      value={newConnection.providerId} 
                      onValueChange={(value) => {
                        const provider = wmsProviders.find(p => p.id === value);
                        setNewConnection({
                          ...newConnection,
                          providerId: value,
                          endpoint: provider?.apiEndpoint || '',
                          connectionType: 'api-key'
                        });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        {wmsProviders.map(provider => (
                          <SelectItem key={provider.id} value={provider.id}>
                            <div className="flex items-center gap-2">
                              <span>{provider.logo}</span>
                              <span>{provider.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Connection Name *</Label>
                    <Input 
                      placeholder="e.g., ShipHero - US West Warehouse"
                      value={newConnection.name}
                      onChange={(e) => setNewConnection({ ...newConnection, name: e.target.value })}
                    />
                  </div>

                  <Separator />

                  <div>
                    <Label>Connection Method *</Label>
                    <Tabs 
                      value={newConnection.connectionType || 'api-key'} 
                      onValueChange={(value: any) => setNewConnection({ ...newConnection, connectionType: value })}
                      className="w-full"
                    >
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="oauth">
                          <Zap className="h-4 w-4 mr-2" />
                          OAuth Authorization
                        </TabsTrigger>
                        <TabsTrigger value="api-key">
                          <Settings className="h-4 w-4 mr-2" />
                          API Key
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="oauth" className="space-y-4 mt-4">
                        <Alert>
                          <CheckCircle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Recommended:</strong> OAuth provides secure, token-based authentication with automatic token refresh.
                          </AlertDescription>
                        </Alert>

                        <div className="p-4 border rounded-lg bg-muted/30">
                          <p className="text-sm mb-4">
                            Click below to authorize Epic Global to access your {wmsProviders.find(p => p.id === newConnection.providerId)?.name || 'WMS'} account.
                          </p>
                          <Button 
                            className="w-full" 
                            size="lg"
                            onClick={() => {
                              toast.loading('Opening OAuth authorization window...', { id: 'oauth' });
                              setTimeout(() => {
                                setNewConnection({
                                  ...newConnection,
                                  accessToken: `oauth_${Date.now()}_access`,
                                  refreshToken: `oauth_${Date.now()}_refresh`,
                                  tokenExpiry: new Date(Date.now() + 3600000).toISOString(),
                                  scopes: ['inventory:read', 'inventory:write', 'orders:read', 'orders:write', 'shipping:read', 'shipping:write']
                                });
                                toast.success('Authorization successful!', { id: 'oauth' });
                              }, 2000);
                            }}
                          >
                            <Zap className="h-5 w-5 mr-2" />
                            Authorize with {wmsProviders.find(p => p.id === newConnection.providerId)?.name || 'WMS'}
                          </Button>
                        </div>

                        {newConnection.accessToken && (
                          <Alert className="border-green-500 bg-green-50">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-600">
                              <strong>Connected!</strong> Authorization successful. 
                              {newConnection.scopes && (
                                <p className="text-xs mt-1">
                                  Scopes: {newConnection.scopes.join(', ')}
                                </p>
                              )}
                            </AlertDescription>
                          </Alert>
                        )}

                        <div>
                          <Label>Warehouse ID (Optional)</Label>
                          <Input 
                            placeholder="e.g., WH-12345"
                            value={newConnection.warehouseId}
                            onChange={(e) => setNewConnection({ ...newConnection, warehouseId: e.target.value })}
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Specify a warehouse ID to limit sync to a specific location
                          </p>
                        </div>
                      </TabsContent>

                      <TabsContent value="api-key" className="space-y-4 mt-4">
                        <Alert>
                          <Info className="h-4 w-4" />
                          <AlertDescription>
                            Manual API key authentication. You'll need to generate keys from your WMS provider dashboard.
                          </AlertDescription>
                        </Alert>

                        <div>
                          <Label>API Key *</Label>
                          <Input 
                            type="password"
                            placeholder="Enter your API key"
                            value={newConnection.apiKey}
                            onChange={(e) => setNewConnection({ ...newConnection, apiKey: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label>API Secret (if required)</Label>
                          <Input 
                            type="password"
                            placeholder="Enter your API secret"
                            value={newConnection.apiSecret}
                            onChange={(e) => setNewConnection({ ...newConnection, apiSecret: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label>Warehouse ID (if applicable)</Label>
                          <Input 
                            placeholder="e.g., WH-12345"
                            value={newConnection.warehouseId}
                            onChange={(e) => setNewConnection({ ...newConnection, warehouseId: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label>API Endpoint</Label>
                          <Input 
                            placeholder="https://api.provider.com/v1"
                            value={newConnection.endpoint}
                            onChange={(e) => setNewConnection({ ...newConnection, endpoint: e.target.value })}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      All credentials are encrypted and stored securely. Epic Global will never share your credentials.
                    </AlertDescription>
                  </Alert>

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowAddConnection(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddConnection}
                      disabled={newConnection.connectionType === 'oauth' ? !newConnection.accessToken : !newConnection.apiKey}
                    >
                      Add Connection
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Connections</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5 text-green-600" />
                {connections.filter(c => c.isActive).length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Prep Templates</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                {prepTemplates.length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>SKUs with Templates</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-600" />
                {products.filter(p => p.templates.length > 0).length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pending Instructions</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-orange-600" />
                {prepInstructions.filter(p => p.status === 'pending').length}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Shipments</CardDescription>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600" />
                {shippingOrders.filter(s => ['sent', 'processing'].includes(s.status)).length}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="connections">Connections</TabsTrigger>
            <TabsTrigger value="prep">Prep Instructions</TabsTrigger>
            <TabsTrigger value="templates">Prep Templates</TabsTrigger>
            <TabsTrigger value="shipping">Shipping Orders</TabsTrigger>
            <TabsTrigger value="providers">Providers</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {/* Quick Actions */}
            <Card className="border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Quick Actions
                </CardTitle>
                <CardDescription>Common workflows and operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <Button 
                    className="h-auto flex-col items-start p-4 text-left"
                    variant="outline"
                    onClick={() => onNavigate?.('warehouse-to-amazon')}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <ArrowRight className="h-5 w-5" />
                      <span className="font-semibold">Send Batch to Amazon FBA</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Create inbound shipments from received POs directly to Amazon FBA
                    </p>
                  </Button>

                  <Button 
                    className="h-auto flex-col items-start p-4 text-left"
                    variant="outline"
                    onClick={() => setShowSendInstructions(true)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Send className="h-5 w-5" />
                      <span className="font-semibold">Send Prep Instructions</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Send prep requirements to warehouse for specific SKUs
                    </p>
                  </Button>

                  <Button 
                    className="h-auto flex-col items-start p-4 text-left"
                    variant="outline"
                    onClick={() => onNavigate?.('prep-notes')}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5" />
                      <span className="font-semibold">Manage Prep Templates</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Create and manage reusable prep instruction templates
                    </p>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Connections Status</CardTitle>
                <CardDescription>Real-time status of your warehouse connections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {connections.filter(c => c.isActive).map(connection => {
                    const provider = wmsProviders.find(p => p.id === connection.providerId);
                    return (
                      <div key={connection.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="text-3xl">{provider?.logo}</div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span>{connection.name}</span>
                              {getStatusBadge('connected')}
                            </div>
                            <p className="text-muted-foreground">
                              Last sync: {connection.lastSyncAt || 'Never'}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleTestConnection(connection.id)}
                          >
                            <Activity className="h-4 w-4 mr-2" />
                            Test
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => handleSyncInventory(connection.id)}
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Sync Now
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Prep Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {prepInstructions.slice(0, 5).map(instruction => (
                        <div key={instruction.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <div>{instruction.sku}</div>
                            <p className="text-muted-foreground">{instruction.prepType}</p>
                          </div>
                          {getStatusBadge(instruction.status)}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Shipping Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {shippingOrders.slice(0, 5).map(order => (
                        <div key={order.id} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <div>{order.orderId}</div>
                            <p className="text-muted-foreground">{order.destination}</p>
                          </div>
                          {getStatusBadge(order.status)}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>SKUs with Prep Templates</CardTitle>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => onNavigate?.('prep-notes')}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {products.filter(p => p.templates.length > 0).map(product => (
                        <div key={product.sku} className="p-3 border rounded">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="font-medium">{product.sku}</div>
                              <p className="text-xs text-muted-foreground">{product.name}</p>
                            </div>
                            <Badge variant="secondary">
                              {product.templates.length}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {product.templates.slice(0, 2).map(templateId => {
                              const template = prepTemplates.find(t => t.id === templateId);
                              return template ? (
                                <Badge key={template.id} variant="outline" className="text-xs">
                                  {template.name.split(' ').slice(0, 2).join(' ')}
                                </Badge>
                              ) : null;
                            })}
                            {product.templates.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{product.templates.length - 2}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Connections Tab */}
          <TabsContent value="connections" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Your WMS Connections</CardTitle>
                <CardDescription>Manage your warehouse management system integrations</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Connection Type</TableHead>
                      <TableHead>API Endpoint</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Sync</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {connections.map(connection => {
                      const provider = wmsProviders.find(p => p.id === connection.providerId);
                      return (
                        <TableRow key={connection.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">{provider?.logo}</span>
                              <span>{provider?.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>{connection.name}</TableCell>
                          <TableCell>
                            {connection.connectionType === 'oauth' ? (
                              <Badge variant="default" className="bg-green-600">
                                <Zap className="h-3 w-3 mr-1" />
                                OAuth
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <Settings className="h-3 w-3 mr-1" />
                                API Key
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{connection.endpoint}</TableCell>
                          <TableCell>
                            <Switch checked={connection.isActive} />
                          </TableCell>
                          <TableCell>{connection.lastSyncAt || 'Never'}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleTestConnection(connection.id)}>
                                <Activity className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleSyncInventory(connection.id)}>
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Settings className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prep Instructions Tab */}
          <TabsContent value="prep" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Prep Instructions</CardTitle>
                    <CardDescription>Send preparation instructions to your warehouses</CardDescription>
                  </div>
                  <Dialog open={showSendInstructions} onOpenChange={setShowSendInstructions}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Send Instructions
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Send Prep Instructions</DialogTitle>
                        <DialogDescription>
                          Send preparation and handling instructions to your warehouse
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        {/* SKU Selection with Template Loading */}
                        <Alert>
                          <Info className="h-4 w-4" />
                          <AlertDescription>
                            Select a SKU to automatically load prep templates. <button 
                              onClick={() => onNavigate?.('prep-notes')} 
                              className="underline font-medium hover:text-primary"
                            >
                              Manage prep templates
                            </button>
                          </AlertDescription>
                        </Alert>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>SKU *</Label>
                            <Select 
                              value={newPrepInstruction.sku} 
                              onValueChange={(value) => {
                                handleSkuSelect(value);
                                loadTemplateForSku(value);
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select SKU" />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map(product => (
                                  <SelectItem key={product.sku} value={product.sku}>
                                    <div className="flex items-center gap-2">
                                      <span>{product.sku}</span>
                                      {product.templates.length > 0 && (
                                        <Badge variant="secondary" className="ml-2">
                                          {product.templates.length} template{product.templates.length > 1 ? 's' : ''}
                                        </Badge>
                                      )}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Product Name</Label>
                            <Input 
                              placeholder="Product Name"
                              value={newPrepInstruction.productName}
                              disabled
                            />
                          </div>
                        </div>

                        {/* Show assigned templates */}
                        {newPrepInstruction.sku && products.find(p => p.sku === newPrepInstruction.sku)?.templates.length > 0 && (
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm font-medium mb-2">Assigned Prep Templates:</p>
                            <div className="space-y-1">
                              {products.find(p => p.sku === newPrepInstruction.sku)?.templates.map(templateId => {
                                const template = prepTemplates.find(t => t.id === templateId);
                                return template ? (
                                  <div key={template.id} className="flex items-center justify-between p-2 bg-background rounded">
                                    <span className="text-sm">{template.name}</span>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setNewPrepInstruction({
                                          ...newPrepInstruction,
                                          prepType: template.prepTypes[0],
                                          instructions: template.instructions
                                        });
                                        toast.success(`Loaded: ${template.name}`);
                                      }}
                                    >
                                      Load
                                    </Button>
                                  </div>
                                ) : null;
                              })}
                            </div>
                          </div>
                        )}

                        <div>
                          <Label>Warehouse *</Label>
                          <Select 
                            value={newPrepInstruction.warehouse} 
                            onValueChange={(value) => setNewPrepInstruction({ ...newPrepInstruction, warehouse: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select warehouse" />
                            </SelectTrigger>
                            <SelectContent>
                              {connections.filter(c => c.isActive).map(connection => (
                                <SelectItem key={connection.id} value={connection.name}>
                                  {connection.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Prep Type *</Label>
                          <Select 
                            value={newPrepInstruction.prepType} 
                            onValueChange={(value) => setNewPrepInstruction({ ...newPrepInstruction, prepType: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select prep type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Poly Bagging">Poly Bagging</SelectItem>
                              <SelectItem value="Bubble Wrap">Bubble Wrap</SelectItem>
                              <SelectItem value="Boxing">Boxing</SelectItem>
                              <SelectItem value="Labeling">Labeling</SelectItem>
                              <SelectItem value="Hang Tag">Hang Tag</SelectItem>
                              <SelectItem value="Kitting">Kitting</SelectItem>
                              <SelectItem value="Sticker Removal">Sticker Removal</SelectItem>
                              <SelectItem value="Custom">Custom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Quantity</Label>
                          <Input 
                            type="number"
                            placeholder="0"
                            value={newPrepInstruction.quantity}
                            onChange={(e) => setNewPrepInstruction({ ...newPrepInstruction, quantity: e.target.value })}
                          />
                        </div>

                        <div>
                          <Label>Detailed Instructions</Label>
                          <Textarea 
                            placeholder="Enter detailed prep instructions..."
                            rows={4}
                            value={newPrepInstruction.instructions}
                            onChange={(e) => setNewPrepInstruction({ ...newPrepInstruction, instructions: e.target.value })}
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setShowSendInstructions(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleSendPrepInstructions}>
                            <Send className="h-4 w-4 mr-2" />
                            Send Instructions
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead>Prep Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prepInstructions.map(instruction => {
                      const product = products.find(p => p.sku === instruction.sku);
                      const hasTemplates = product && product.templates.length > 0;
                      return (
                        <TableRow key={instruction.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {instruction.sku}
                              {hasTemplates && (
                                <Badge variant="secondary" className="text-xs">
                                  <FileText className="h-3 w-3 mr-1" />
                                  Template
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{instruction.productName}</TableCell>
                          <TableCell>{instruction.warehouse}</TableCell>
                          <TableCell>{instruction.prepType}</TableCell>
                          <TableCell>{instruction.quantity}</TableCell>
                          <TableCell>{getStatusBadge(instruction.status)}</TableCell>
                          <TableCell>{instruction.createdAt}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline">
                                <Eye className="h-4 w-4" />
                              </Button>
                              {hasTemplates && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => onNavigate?.('prep-notes')}
                                  title="View/Edit Templates"
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Prep Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
            {/* Integration Info */}
            <Alert className="border-primary/50 bg-primary/5">
              <Info className="h-4 w-4 text-primary" />
              <AlertDescription>
                <p className="font-medium mb-1">Prep templates are synced with Product Prep Notes</p>
                <p className="text-sm">
                  Templates created in <button 
                    onClick={() => onNavigate?.('prep-notes')} 
                    className="underline font-medium hover:text-primary"
                  >
                    Product Prep Notes
                  </button> automatically appear here and can be loaded when sending prep instructions to warehouses. Assign templates to SKUs to streamline your prep workflow.
                </p>
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Prep Template Library</CardTitle>
                    <CardDescription>View and manage prep templates for your products</CardDescription>
                  </div>
                  <Button onClick={() => onNavigate?.('prep-notes')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Template
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {prepTemplates.map(template => {
                    const assignedProducts = products.filter(p => p.templates.includes(template.id));
                    return (
                      <Card key={template.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-base">{template.name}</CardTitle>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline">{template.region}</Badge>
                                <Badge variant="outline">{template.marketplace}</Badge>
                                <Badge variant="secondary">
                                  {assignedProducts.length} SKU{assignedProducts.length !== 1 ? 's' : ''}
                                </Badge>
                              </div>
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => onNavigate?.('prep-notes')}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-sm font-medium mb-1">Prep Types:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.prepTypes.map((type, idx) => (
                                <Badge key={idx} variant="secondary">{type}</Badge>
                              ))}
                            </div>
                          </div>
                          <Separator />
                          <div>
                            <p className="text-sm font-medium mb-1">Instructions:</p>
                            <div className="p-3 bg-muted rounded text-sm whitespace-pre-line">
                              {template.instructions}
                            </div>
                          </div>
                          {assignedProducts.length > 0 && (
                            <>
                              <Separator />
                              <div>
                                <p className="text-sm font-medium mb-2">Assigned to SKUs:</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {assignedProducts.map(product => (
                                    <div key={product.sku} className="flex items-center gap-2 p-2 bg-background border rounded">
                                      <Package className="h-4 w-4 text-muted-foreground" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{product.sku}</p>
                                        <p className="text-xs text-muted-foreground truncate">{product.name}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
                {prepTemplates.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium mb-2">No Prep Templates</h3>
                    <p className="text-muted-foreground mb-4">Create prep templates to standardize your warehouse instructions</p>
                    <Button onClick={() => onNavigate?.('prep-notes')}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Template
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shipping Orders Tab */}
          <TabsContent value="shipping" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Shipping Orders</CardTitle>
                    <CardDescription>Manage warehouse-to-destination shipping orders</CardDescription>
                  </div>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Shipping Order
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Warehouse</TableHead>
                      <TableHead>Destination</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shippingOrders.map(order => (
                      <TableRow key={order.id}>
                        <TableCell>{order.orderId}</TableCell>
                        <TableCell>{order.warehouse}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {order.destination}
                          </div>
                        </TableCell>
                        <TableCell>{order.items.length} items</TableCell>
                        <TableCell>{order.shippingMethod}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell>{order.createdAt}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Truck className="h-4 w-4" />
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

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {wmsProviders.map(provider => (
                <Card key={provider.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-4xl">{provider.logo}</div>
                        <div>
                          <CardTitle>{provider.name}</CardTitle>
                          {getStatusBadge(provider.status)}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-muted-foreground">Capabilities:</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {provider.capabilities.map((cap, idx) => (
                          <Badge key={idx} variant="outline">
                            {cap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-muted-foreground">API Endpoint:</p>
                      <code className="block p-2 bg-muted rounded text-xs break-all">
                        {provider.apiEndpoint}
                      </code>
                    </div>
                    {provider.lastSync && (
                      <p className="text-muted-foreground">
                        Last sync: {provider.lastSync}
                      </p>
                    )}
                    <Button 
                      className="w-full" 
                      variant={provider.status === 'connected' ? 'outline' : 'default'}
                      onClick={() => setShowAddConnection(true)}
                    >
                      {provider.status === 'connected' ? (
                        <>
                          <Settings className="h-4 w-4 mr-2" />
                          Manage Connection
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 mr-2" />
                          Connect Now
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
