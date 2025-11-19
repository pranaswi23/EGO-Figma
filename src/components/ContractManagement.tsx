import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { ModuleHeader } from './ModuleHeader';
import { 
  FileText, 
  Upload, 
  Download, 
  Eye, 
  Plus,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Building,
  Paperclip,
  Edit,
  Trash2
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface ContractManagementProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface Contract {
  id: string;
  contractNumber: string;
  title: string;
  type: 'vendor' | 'brand' | 'service' | 'nda';
  party: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'pending' | 'expired' | 'terminated';
  value?: number;
  currency?: string;
  uploadDate: string;
  uploadedBy: string;
  fileUrl: string;
  addendums: ContractAddendum[];
  notes?: string;
}

interface ContractAddendum {
  id: string;
  title: string;
  addedDate: string;
  addedBy: string;
  fileUrl: string;
  description: string;
}

export default function ContractManagement({ onBack, onNavigate }: ContractManagementProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddendumDialog, setShowAddendumDialog] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Mock data
  const mockContracts: Contract[] = [
    {
      id: '1',
      contractNumber: 'VEN-2025-001',
      title: 'Manufacturing Agreement - Acme Corp',
      type: 'vendor',
      party: 'Acme Manufacturing Co.',
      startDate: '2025-01-01',
      endDate: '2026-12-31',
      status: 'active',
      value: 500000,
      currency: 'USD',
      uploadDate: '2024-12-15',
      uploadedBy: 'Sarah Johnson',
      fileUrl: '/contracts/ven-2025-001.pdf',
      addendums: [
        {
          id: 'add-1',
          title: 'Price Adjustment Amendment',
          addedDate: '2025-06-15',
          addedBy: 'Michael Chen',
          fileUrl: '/contracts/ven-2025-001-add1.pdf',
          description: 'Adjusted pricing terms for Q3-Q4 2025'
        }
      ],
      notes: 'Annual manufacturing contract with volume discounts'
    },
    {
      id: '2',
      contractNumber: 'BRD-2025-003',
      title: 'Brand Licensing Agreement - TechBrand',
      type: 'brand',
      party: 'TechBrand International',
      startDate: '2025-03-01',
      endDate: '2028-02-28',
      status: 'active',
      value: 1200000,
      currency: 'USD',
      uploadDate: '2025-02-10',
      uploadedBy: 'John Smith',
      fileUrl: '/contracts/brd-2025-003.pdf',
      addendums: [],
      notes: '3-year exclusive licensing agreement'
    },
    {
      id: '3',
      contractNumber: 'SRV-2024-089',
      title: 'Logistics Service Agreement - FastShip',
      type: 'service',
      party: 'FastShip Logistics LLC',
      startDate: '2024-07-01',
      endDate: '2025-06-30',
      status: 'active',
      value: 250000,
      currency: 'USD',
      uploadDate: '2024-06-20',
      uploadedBy: 'Emily Davis',
      fileUrl: '/contracts/srv-2024-089.pdf',
      addendums: [
        {
          id: 'add-2',
          title: 'Additional Warehouse Location',
          addedDate: '2024-11-10',
          addedBy: 'Sarah Johnson',
          fileUrl: '/contracts/srv-2024-089-add1.pdf',
          description: 'Added west coast distribution center'
        },
        {
          id: 'add-3',
          title: 'Rate Schedule Update',
          addedDate: '2025-01-05',
          addedBy: 'Michael Chen',
          fileUrl: '/contracts/srv-2024-089-add2.pdf',
          description: 'Updated shipping rates for 2025'
        }
      ]
    },
    {
      id: '4',
      contractNumber: 'NDA-2025-012',
      title: 'Non-Disclosure Agreement - NewVendor Inc',
      type: 'nda',
      party: 'NewVendor Inc.',
      startDate: '2025-09-15',
      endDate: '2030-09-15',
      status: 'pending',
      uploadDate: '2025-09-14',
      uploadedBy: 'Legal Team',
      fileUrl: '/contracts/nda-2025-012.pdf',
      addendums: [],
      notes: 'Awaiting counter-party signature'
    },
    {
      id: '5',
      contractNumber: 'VEN-2023-045',
      title: 'Supply Agreement - OldSupplier Co',
      type: 'vendor',
      party: 'OldSupplier Co.',
      startDate: '2023-01-01',
      endDate: '2024-12-31',
      status: 'expired',
      value: 150000,
      currency: 'USD',
      uploadDate: '2022-12-10',
      uploadedBy: 'John Smith',
      fileUrl: '/contracts/ven-2023-045.pdf',
      addendums: []
    }
  ];

  const [contracts, setContracts] = useState<Contract[]>(mockContracts);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: { variant: 'default', icon: CheckCircle2, color: 'bg-green-100 text-green-800' },
      pending: { variant: 'outline', icon: Clock, color: 'text-yellow-600' },
      expired: { variant: 'outline', icon: AlertCircle, color: 'text-red-600' },
      terminated: { variant: 'destructive', icon: AlertCircle, color: 'text-red-600' }
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      vendor: 'bg-blue-100 text-blue-800',
      brand: 'bg-purple-100 text-purple-800',
      service: 'bg-orange-100 text-orange-800',
      nda: 'bg-gray-100 text-gray-800'
    };
    return (
      <Badge variant="outline" className={colors[type] || ''}>
        {type.toUpperCase()}
      </Badge>
    );
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesType = filterType === 'all' || contract.type === filterType;
    const matchesStatus = filterStatus === 'all' || contract.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const activeContracts = contracts.filter(c => c.status === 'active').length;
  const expiringContracts = contracts.filter(c => {
    const endDate = new Date(c.endDate);
    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);
    return c.status === 'active' && endDate <= threeMonthsFromNow;
  }).length;
  const totalValue = contracts
    .filter(c => c.status === 'active' && c.value)
    .reduce((sum, c) => sum + (c.value || 0), 0);

  const handleAddAddendum = (contractId: string, addendum: Omit<ContractAddendum, 'id'>) => {
    setContracts(prev => prev.map(contract => {
      if (contract.id === contractId) {
        return {
          ...contract,
          addendums: [
            ...contract.addendums,
            { ...addendum, id: `add-${Date.now()}` }
          ]
        };
      }
      return contract;
    }));
    setShowAddendumDialog(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Contract Management"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export All
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4" />
              Upload Contract
            </Button>
          </>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Contracts</CardDescription>
            <CardTitle className="text-3xl">{contracts.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <FileText className="h-4 w-4" />
              <span>All types</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Contracts</CardDescription>
            <CardTitle className="text-3xl">{activeContracts}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Currently valid</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Expiring Soon</CardDescription>
            <CardTitle className="text-3xl">{expiringContracts}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-orange-600">
              <AlertCircle className="h-4 w-4" />
              <span>Within 3 months</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Contract Value</CardDescription>
            <CardTitle className="text-3xl">${(totalValue / 1000000).toFixed(1)}M</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Building className="h-4 w-4" />
              <span>Active contracts</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Contracts Alert */}
      {expiringContracts > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Action Required:</strong> {expiringContracts} contract(s) will expire within the next 3 months.
            Review and renew to avoid service interruptions.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Contract Type</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="vendor">Vendor Agreements</option>
                <option value="brand">Brand Licenses</option>
                <option value="service">Service Agreements</option>
                <option value="nda">NDAs</option>
              </select>
            </div>
            <div>
              <Label>Status</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="expired">Expired</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Contracts ({filteredContracts.length})</CardTitle>
          <CardDescription>
            View and manage all contract documents and addendums
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contract #</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Party</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Addendums</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell>
                    <code className="text-sm">{contract.contractNumber}</code>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span>{contract.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getTypeBadge(contract.type)}</TableCell>
                  <TableCell>{contract.party}</TableCell>
                  <TableCell>{contract.startDate}</TableCell>
                  <TableCell>{contract.endDate}</TableCell>
                  <TableCell>{getStatusBadge(contract.status)}</TableCell>
                  <TableCell>
                    {contract.value ? `${contract.currency} ${contract.value.toLocaleString()}` : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {contract.addendums.length} {contract.addendums.length === 1 ? 'addendum' : 'addendums'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedContract(contract)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{contract.title}</DialogTitle>
                            <DialogDescription>
                              Contract details and addendums
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="space-y-6">
                            {/* Contract Details */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Contract Number</Label>
                                <p><code>{contract.contractNumber}</code></p>
                              </div>
                              <div>
                                <Label>Type</Label>
                                <div>{getTypeBadge(contract.type)}</div>
                              </div>
                              <div>
                                <Label>Contracting Party</Label>
                                <p>{contract.party}</p>
                              </div>
                              <div>
                                <Label>Status</Label>
                                <div>{getStatusBadge(contract.status)}</div>
                              </div>
                              <div>
                                <Label>Start Date</Label>
                                <p className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-400" />
                                  {contract.startDate}
                                </p>
                              </div>
                              <div>
                                <Label>End Date</Label>
                                <p className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-400" />
                                  {contract.endDate}
                                </p>
                              </div>
                              {contract.value && (
                                <div>
                                  <Label>Contract Value</Label>
                                  <p>{contract.currency} {contract.value.toLocaleString()}</p>
                                </div>
                              )}
                              <div>
                                <Label>Uploaded By</Label>
                                <p className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-gray-400" />
                                  {contract.uploadedBy}
                                </p>
                              </div>
                            </div>

                            {contract.notes && (
                              <div>
                                <Label>Notes</Label>
                                <p className="text-sm text-gray-600">{contract.notes}</p>
                              </div>
                            )}

                            {/* Original Contract */}
                            <div>
                              <Label className="mb-2 block">Original Contract</Label>
                              <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="flex items-center gap-3">
                                  <FileText className="h-8 w-8 text-blue-600" />
                                  <div>
                                    <p>{contract.title}</p>
                                    <p className="text-sm text-gray-600">Uploaded: {contract.uploadDate}</p>
                                  </div>
                                </div>
                                <Button variant="outline" size="sm" className="gap-2">
                                  <Download className="h-4 w-4" />
                                  Download
                                </Button>
                              </div>
                            </div>

                            {/* Addendums */}
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <Label>Contract Addendums ({contract.addendums.length})</Label>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="gap-2"
                                  onClick={() => {
                                    setShowAddendumDialog(true);
                                    setSelectedContract(contract);
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                  Add Addendum
                                </Button>
                              </div>
                              
                              {contract.addendums.length > 0 ? (
                                <div className="space-y-2">
                                  {contract.addendums.map((addendum) => (
                                    <div key={addendum.id} className="p-4 border rounded-lg">
                                      <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-3">
                                          <Paperclip className="h-5 w-5 text-orange-600 mt-1" />
                                          <div>
                                            <p>{addendum.title}</p>
                                            <p className="text-sm text-gray-600">{addendum.description}</p>
                                            <p className="text-sm text-gray-500 mt-1">
                                              Added: {addendum.addedDate} by {addendum.addedBy}
                                            </p>
                                          </div>
                                        </div>
                                        <Button variant="outline" size="sm" className="gap-2">
                                          <Download className="h-4 w-4" />
                                          Download
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-gray-600 text-center py-8 border rounded-lg">
                                  No addendums for this contract yet
                                </p>
                              )}
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Upload Contract Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload New Contract</DialogTitle>
            <DialogDescription>
              Add a new contract document to the system
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Contract Title</Label>
              <Input placeholder="e.g., Manufacturing Agreement - Acme Corp" />
            </div>
            <div>
              <Label>Contract Type</Label>
              <select className="w-full p-2 border rounded-md">
                <option value="vendor">Vendor Agreement</option>
                <option value="brand">Brand License</option>
                <option value="service">Service Agreement</option>
                <option value="nda">NDA</option>
              </select>
            </div>
            <div>
              <Label>Contracting Party</Label>
              <Input placeholder="Company or individual name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input type="date" />
              </div>
              <div>
                <Label>End Date</Label>
                <Input type="date" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Contract Value (Optional)</Label>
                <Input type="number" placeholder="0.00" />
              </div>
              <div>
                <Label>Currency</Label>
                <select className="w-full p-2 border rounded-md">
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>SGD</option>
                </select>
              </div>
            </div>
            <div>
              <Label>Notes (Optional)</Label>
              <Textarea placeholder="Additional information about this contract" />
            </div>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-600">PDF, DOC, DOCX (max. 50MB)</p>
              <Input type="file" className="hidden" />
              <Button variant="outline" className="mt-4">
                Choose File
              </Button>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1">Upload Contract</Button>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Addendum Dialog */}
      <Dialog open={showAddendumDialog} onOpenChange={setShowAddendumDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Contract Addendum</DialogTitle>
            <DialogDescription>
              Add an amendment or addendum to {selectedContract?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Addendum Title</Label>
              <Input placeholder="e.g., Price Adjustment Amendment" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea placeholder="Describe the changes or additions in this addendum" />
            </div>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Paperclip className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="mb-2">Upload addendum document</p>
              <p className="text-sm text-gray-600">PDF, DOC, DOCX (max. 50MB)</p>
              <Input type="file" className="hidden" />
              <Button variant="outline" className="mt-4">
                Choose File
              </Button>
            </div>
            <div className="flex gap-2">
              <Button 
                className="flex-1"
                onClick={() => {
                  if (selectedContract) {
                    handleAddAddendum(selectedContract.id, {
                      title: 'New Addendum',
                      addedDate: new Date().toISOString().split('T')[0],
                      addedBy: 'Current User',
                      fileUrl: '/contracts/addendum.pdf',
                      description: 'Addendum description'
                    });
                  }
                }}
              >
                Add Addendum
              </Button>
              <Button variant="outline" onClick={() => setShowAddendumDialog(false)}>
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
