import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { ModuleHeader } from './ModuleHeader';
import { 
  Users, 
  Mail,
  Phone,
  Tag,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Calendar,
  MessageSquare,
  Send,
  Plus,
  UserPlus,
  Target,
  BarChart3,
  Filter
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface CRMModuleProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  segment: 'vip' | 'regular' | 'new' | 'at-risk';
  lifetime Value: number;
  totalOrders: number;
  lastOrderDate: string;
  tags: string[];
  notes: string;
  createdDate: string;
}

interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'push';
  targetSegment: string;
  status: 'draft' | 'scheduled' | 'active' | 'completed';
  recipients: number;
  sent: number;
  opened: number;
  clicked: number;
  converted: number;
  scheduledDate?: string;
}

export default function CRMModule({ onBack, onNavigate }: CRMModuleProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [filterSegment, setFilterSegment] = useState<string>('all');
  const [showAddCustomerDialog, setShowAddCustomerDialog] = useState(false);
  const [showCampaignDialog, setShowCampaignDialog] = useState(false);

  // Mock customer data
  const mockCustomers: Customer[] = [
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '+1 (555) 123-4567',
      company: 'Tech Solutions Inc.',
      segment: 'vip',
      lifetimeValue: 15420,
      totalOrders: 42,
      lastOrderDate: '2025-10-05',
      tags: ['repeat-customer', 'high-value', 'b2b'],
      notes: 'Prefers bulk orders. Monthly recurring customer.',
      createdDate: '2023-01-15'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1 (555) 234-5678',
      segment: 'regular',
      lifetimeValue: 2340,
      totalOrders: 8,
      lastOrderDate: '2025-09-28',
      tags: ['regular', 'amazon-buyer'],
      notes: 'Interested in electronics products.',
      createdDate: '2024-03-22'
    },
    {
      id: '3',
      name: 'Wei Chen',
      email: 'wei.chen@company.sg',
      phone: '+65 9123 4567',
      company: 'Singapore Distributors',
      segment: 'vip',
      lifetimeValue: 28750,
      totalOrders: 67,
      lastOrderDate: '2025-10-07',
      tags: ['vip', 'distributor', 'wholesale'],
      notes: 'Major distributor in SEA region. Quarterly contract.',
      createdDate: '2022-06-10'
    },
    {
      id: '4',
      name: 'Michael Brown',
      email: 'mbrown@example.com',
      segment: 'new',
      lifetimeValue: 149,
      totalOrders: 1,
      lastOrderDate: '2025-10-08',
      tags: ['new-customer', 'first-order'],
      notes: 'First purchase. Follow up for feedback.',
      createdDate: '2025-10-08'
    },
    {
      id: '5',
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+1 (555) 456-7890',
      segment: 'at-risk',
      lifetimeValue: 1890,
      totalOrders: 12,
      lastOrderDate: '2025-06-15',
      tags: ['at-risk', 'inactive'],
      notes: 'No purchase in 4 months. Send re-engagement campaign.',
      createdDate: '2024-01-05'
    },
  ];

  const mockCampaigns: Campaign[] = [
    {
      id: '1',
      name: 'Fall Collection Launch',
      type: 'email',
      targetSegment: 'All Active Customers',
      status: 'completed',
      recipients: 5420,
      sent: 5420,
      opened: 2156,
      clicked: 432,
      converted: 87,
      scheduledDate: '2025-09-01'
    },
    {
      id: '2',
      name: 'VIP Exclusive Offer',
      type: 'email',
      targetSegment: 'VIP Customers',
      status: 'active',
      recipients: 234,
      sent: 234,
      opened: 156,
      clicked: 89,
      converted: 34
    },
    {
      id: '3',
      name: 'Re-engagement Campaign',
      type: 'email',
      targetSegment: 'At-Risk Customers',
      status: 'scheduled',
      recipients: 456,
      sent: 0,
      opened: 0,
      clicked: 0,
      converted: 0,
      scheduledDate: '2025-10-15'
    },
  ];

  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [campaigns, setCampaigns] = useState<Campaign[]>(mockCampaigns);

  const getSegmentBadge = (segment: string) => {
    const colors: Record<string, string> = {
      vip: 'bg-purple-100 text-purple-800',
      regular: 'bg-blue-100 text-blue-800',
      new: 'bg-green-100 text-green-800',
      'at-risk': 'bg-red-100 text-red-800',
    };
    return (
      <Badge variant="outline" className={colors[segment] || ''}>
        {segment.toUpperCase()}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-yellow-100 text-yellow-800',
      active: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
    };
    return (
      <Badge variant="outline" className={colors[status] || ''}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredCustomers = customers.filter(customer => {
    return filterSegment === 'all' || customer.segment === filterSegment;
  });

  const totalCustomers = customers.length;
  const totalLTV = customers.reduce((sum, c) => sum + c.lifetimeValue, 0);
  const vipCustomers = customers.filter(c => c.segment === 'vip').length;
  const atRiskCustomers = customers.filter(c => c.segment === 'at-risk').length;

  const avgOpenRate = campaigns.reduce((sum, c) => sum + (c.sent > 0 ? (c.opened / c.sent) * 100 : 0), 0) / campaigns.length;
  const avgConversionRate = campaigns.reduce((sum, c) => sum + (c.sent > 0 ? (c.converted / c.sent) * 100 : 0), 0) / campaigns.length;

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Customer Relationship Management"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowCampaignDialog(true)}>
              <Send className="h-4 w-4" />
              New Campaign
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setShowAddCustomerDialog(true)}>
              <UserPlus className="h-4 w-4" />
              Add Customer
            </Button>
          </>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Customers</CardDescription>
            <CardTitle className="text-3xl">{totalCustomers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Users className="h-4 w-4" />
              <span>Active database</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Lifetime Value</CardDescription>
            <CardTitle className="text-3xl">${(totalLTV / 1000).toFixed(1)}k</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <DollarSign className="h-4 w-4" />
              <span>Customer LTV</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>VIP Customers</CardDescription>
            <CardTitle className="text-3xl">{vipCustomers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <Target className="h-4 w-4" />
              <span>High-value segment</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>At-Risk Customers</CardDescription>
            <CardTitle className="text-3xl">{atRiskCustomers}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-red-600">
              <TrendingUp className="h-4 w-4" />
              <span>Need attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* At-Risk Alert */}
      {atRiskCustomers > 0 && (
        <Alert>
          <MessageSquare className="h-4 w-4" />
          <AlertDescription>
            <strong>Action Required:</strong> {atRiskCustomers} customer(s) at risk of churning.
            Consider launching a re-engagement campaign.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="customers" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Customers Tab */}
        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Customer Database</CardTitle>
                  <CardDescription>
                    Manage and segment your customer base
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Label>Segment:</Label>
                  <select 
                    className="p-2 border rounded-md"
                    value={filterSegment}
                    onChange={(e) => setFilterSegment(e.target.value)}
                  >
                    <option value="all">All Segments</option>
                    <option value="vip">VIP</option>
                    <option value="regular">Regular</option>
                    <option value="new">New</option>
                    <option value="at-risk">At-Risk</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Segment</TableHead>
                    <TableHead className="text-right">LTV</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead>Last Order</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div>
                          <p>{customer.name}</p>
                          {customer.company && (
                            <p className="text-sm text-gray-600">{customer.company}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <span>{customer.email}</span>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3 w-3 text-gray-400" />
                              <span>{customer.phone}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getSegmentBadge(customer.segment)}</TableCell>
                      <TableCell className="text-right">${customer.lifetimeValue.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{customer.totalOrders}</TableCell>
                      <TableCell className="text-sm text-gray-600">{customer.lastOrderDate}</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {customer.tags.slice(0, 2).map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedCustomer(customer)}
                            >
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>{customer.name}</DialogTitle>
                              <DialogDescription>
                                Customer profile and interaction history
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-6">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Email</Label>
                                  <p>{customer.email}</p>
                                </div>
                                {customer.phone && (
                                  <div>
                                    <Label>Phone</Label>
                                    <p>{customer.phone}</p>
                                  </div>
                                )}
                                {customer.company && (
                                  <div>
                                    <Label>Company</Label>
                                    <p>{customer.company}</p>
                                  </div>
                                )}
                                <div>
                                  <Label>Segment</Label>
                                  <div>{getSegmentBadge(customer.segment)}</div>
                                </div>
                                <div>
                                  <Label>Lifetime Value</Label>
                                  <p>${customer.lifetimeValue.toLocaleString()}</p>
                                </div>
                                <div>
                                  <Label>Total Orders</Label>
                                  <p>{customer.totalOrders}</p>
                                </div>
                                <div>
                                  <Label>Last Order</Label>
                                  <p>{customer.lastOrderDate}</p>
                                </div>
                                <div>
                                  <Label>Customer Since</Label>
                                  <p>{customer.createdDate}</p>
                                </div>
                              </div>

                              <div>
                                <Label className="flex items-center gap-2 mb-2">
                                  <Tag className="h-4 w-4" />
                                  Tags
                                </Label>
                                <div className="flex gap-2 flex-wrap">
                                  {customer.tags.map((tag, idx) => (
                                    <Badge key={idx} variant="outline">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <Label>Notes</Label>
                                <Textarea value={customer.notes} readOnly rows={3} />
                              </div>

                              <div className="flex gap-2">
                                <Button className="flex-1 gap-2">
                                  <Mail className="h-4 w-4" />
                                  Send Email
                                </Button>
                                <Button variant="outline" className="gap-2">
                                  <ShoppingBag className="h-4 w-4" />
                                  View Orders
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns">
          <Card>
            <CardHeader>
              <CardTitle>Marketing Campaigns</CardTitle>
              <CardDescription>
                Automated marketing campaigns and their performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Recipients</TableHead>
                    <TableHead className="text-right">Open Rate</TableHead>
                    <TableHead className="text-right">Conversion</TableHead>
                    <TableHead>Scheduled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell>{campaign.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {campaign.type.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{campaign.targetSegment}</TableCell>
                      <TableCell>{getStatusBadge(campaign.status)}</TableCell>
                      <TableCell className="text-right">{campaign.recipients}</TableCell>
                      <TableCell className="text-right">
                        {campaign.sent > 0 
                          ? `${((campaign.opened / campaign.sent) * 100).toFixed(1)}%`
                          : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        {campaign.sent > 0 
                          ? `${((campaign.converted / campaign.sent) * 100).toFixed(1)}%`
                          : '-'}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {campaign.scheduledDate || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Campaign Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Average Open Rate</p>
                  <p className="text-2xl">{avgOpenRate.toFixed(1)}%</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Average Conversion Rate</p>
                  <p className="text-2xl">{avgConversionRate.toFixed(1)}%</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Campaigns</p>
                  <p className="text-2xl">{campaigns.length}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Customer Segmentation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">VIP Customers</p>
                    <p className="text-xl">{customers.filter(c => c.segment === 'vip').length}</p>
                  </div>
                  {getSegmentBadge('vip')}
                </div>
                <div className="p-4 border rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Regular Customers</p>
                    <p className="text-xl">{customers.filter(c => c.segment === 'regular').length}</p>
                  </div>
                  {getSegmentBadge('regular')}
                </div>
                <div className="p-4 border rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">New Customers</p>
                    <p className="text-xl">{customers.filter(c => c.segment === 'new').length}</p>
                  </div>
                  {getSegmentBadge('new')}
                </div>
                <div className="p-4 border rounded-lg flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">At-Risk Customers</p>
                    <p className="text-xl">{customers.filter(c => c.segment === 'at-risk').length}</p>
                  </div>
                  {getSegmentBadge('at-risk')}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Customer Dialog */}
      <Dialog open={showAddCustomerDialog} onOpenChange={setShowAddCustomerDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription>
              Add a customer to your CRM database
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input placeholder="John" />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input placeholder="Smith" />
              </div>
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="john.smith@example.com" />
            </div>
            <div>
              <Label>Phone (Optional)</Label>
              <Input placeholder="+1 (555) 123-4567" />
            </div>
            <div>
              <Label>Company (Optional)</Label>
              <Input placeholder="Company name" />
            </div>
            <div>
              <Label>Segment</Label>
              <select className="w-full p-2 border rounded-md">
                <option value="new">New Customer</option>
                <option value="regular">Regular Customer</option>
                <option value="vip">VIP Customer</option>
              </select>
            </div>
            <div>
              <Label>Tags (comma separated)</Label>
              <Input placeholder="e.g., wholesale, b2b, electronics" />
            </div>
            <div>
              <Label>Notes (Optional)</Label>
              <Textarea placeholder="Additional notes about this customer" />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1">Add Customer</Button>
              <Button variant="outline" onClick={() => setShowAddCustomerDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Campaign Dialog */}
      <Dialog open={showCampaignDialog} onOpenChange={setShowCampaignDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Marketing Campaign</DialogTitle>
            <DialogDescription>
              Launch a new automated marketing campaign
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Campaign Name</Label>
              <Input placeholder="e.g., Holiday Sale 2025" />
            </div>
            <div>
              <Label>Campaign Type</Label>
              <select className="w-full p-2 border rounded-md">
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="push">Push Notification</option>
              </select>
            </div>
            <div>
              <Label>Target Segment</Label>
              <select className="w-full p-2 border rounded-md">
                <option>All Active Customers</option>
                <option>VIP Customers</option>
                <option>Regular Customers</option>
                <option>New Customers</option>
                <option>At-Risk Customers</option>
              </select>
            </div>
            <div>
              <Label>Schedule Date (Optional)</Label>
              <Input type="datetime-local" />
            </div>
            <div>
              <Label>Subject Line</Label>
              <Input placeholder="Exclusive offer just for you!" />
            </div>
            <div>
              <Label>Message</Label>
              <Textarea placeholder="Write your campaign message..." rows={4} />
            </div>
            <div className="flex gap-2">
              <Button className="flex-1">Create Campaign</Button>
              <Button variant="outline" onClick={() => setShowCampaignDialog(false)}>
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
