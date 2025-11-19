import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { ModuleHeader } from './ModuleHeader';
import { 
  FileText, 
  Upload, 
  Download, 
  Eye, 
  Folder,
  Search,
  Plus,
  Filter,
  Star,
  Share2,
  Trash2,
  Calendar,
  User,
  Tag
} from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface DocumentCenterProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

interface Document {
  id: string;
  name: string;
  type: 'contract' | 'invoice' | 'po' | 'certificate' | 'image' | 'spreadsheet' | 'other';
  category: string;
  size: number;
  uploadDate: string;
  uploadedBy: string;
  tags: string[];
  starred: boolean;
  fileUrl: string;
  description?: string;
  relatedTo?: string;
}

interface Folder {
  id: string;
  name: string;
  documentCount: number;
  icon: string;
}

export default function DocumentCenter({ onBack, onNavigate }: DocumentCenterProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);

  // Mock data
  const mockDocuments: Document[] = [
    {
      id: '1',
      name: 'Manufacturing Agreement - Acme Corp.pdf',
      type: 'contract',
      category: 'Contracts',
      size: 2048576,
      uploadDate: '2025-10-01',
      uploadedBy: 'Sarah Johnson',
      tags: ['vendor', 'manufacturing', 'acme'],
      starred: true,
      fileUrl: '/docs/contract-acme.pdf',
      description: 'Annual manufacturing contract',
      relatedTo: 'Acme Manufacturing Co.'
    },
    {
      id: '2',
      name: 'Invoice - September 2025.xlsx',
      type: 'spreadsheet',
      category: 'Invoices',
      size: 512000,
      uploadDate: '2025-10-05',
      uploadedBy: 'Michael Chen',
      tags: ['invoice', 'september', 'billing'],
      starred: false,
      fileUrl: '/docs/invoice-sep-2025.xlsx',
      description: 'Monthly invoicing report',
      relatedTo: 'Multiple Vendors'
    },
    {
      id: '3',
      name: 'Purchase Order - PO-2025-089.pdf',
      type: 'po',
      category: 'Purchase Orders',
      size: 156789,
      uploadDate: '2025-10-07',
      uploadedBy: 'Emily Davis',
      tags: ['po', 'electronics', 'q4'],
      starred: false,
      fileUrl: '/docs/po-2025-089.pdf',
      description: 'Q4 electronics purchase order',
      relatedTo: 'Electronics Supplier Inc.'
    },
    {
      id: '4',
      name: 'Product Certificate - CE Mark.pdf',
      type: 'certificate',
      category: 'Certifications',
      size: 891234,
      uploadDate: '2025-09-28',
      uploadedBy: 'John Smith',
      tags: ['certification', 'ce-mark', 'compliance'],
      starred: true,
      fileUrl: '/docs/ce-certificate.pdf',
      description: 'CE marking certification for EU',
      relatedTo: 'Product Line A'
    },
    {
      id: '5',
      name: 'Product Images - Fall Collection.zip',
      type: 'image',
      category: 'Marketing',
      size: 15728640,
      uploadDate: '2025-10-03',
      uploadedBy: 'Marketing Team',
      tags: ['images', 'fall', 'marketing'],
      starred: false,
      fileUrl: '/docs/fall-collection.zip',
      description: 'High-res product images for listings',
      relatedTo: 'Fall 2025 Collection'
    },
    {
      id: '6',
      name: 'Brand Guidelines.pdf',
      type: 'other',
      category: 'Brand Assets',
      size: 3145728,
      uploadDate: '2025-09-15',
      uploadedBy: 'Sarah Johnson',
      tags: ['brand', 'guidelines', 'design'],
      starred: true,
      fileUrl: '/docs/brand-guidelines.pdf',
      description: 'Official brand style guide',
      relatedTo: 'TechBrand'
    },
  ];

  const folders: Folder[] = [
    { id: '1', name: 'Contracts', documentCount: 12, icon: '📄' },
    { id: '2', name: 'Invoices', documentCount: 48, icon: '💰' },
    { id: '3', name: 'Purchase Orders', documentCount: 156, icon: '🛒' },
    { id: '4', name: 'Certifications', documentCount: 8, icon: '✅' },
    { id: '5', name: 'Marketing', documentCount: 34, icon: '📸' },
    { id: '6', name: 'Brand Assets', documentCount: 15, icon: '🎨' },
  ];

  const [documents, setDocuments] = useState<Document[]>(mockDocuments);

  const getFileIcon = (type: string) => {
    const icons: Record<string, any> = {
      contract: FileText,
      invoice: FileText,
      po: FileText,
      certificate: FileText,
      image: FileText,
      spreadsheet: FileText,
      other: FileText,
    };
    return icons[type] || FileText;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      contract: 'bg-blue-100 text-blue-800',
      invoice: 'bg-green-100 text-green-800',
      po: 'bg-purple-100 text-purple-800',
      certificate: 'bg-orange-100 text-orange-800',
      image: 'bg-pink-100 text-pink-800',
      spreadsheet: 'bg-teal-100 text-teal-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return (
      <Badge variant="outline" className={colors[type] || ''}>
        {type.toUpperCase()}
      </Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const toggleStar = (docId: string) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === docId ? { ...doc, starred: !doc.starred } : doc
    ));
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = searchTerm === '' || 
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const totalDocuments = documents.length;
  const totalSize = documents.reduce((sum, doc) => sum + doc.size, 0);
  const starredDocuments = documents.filter(doc => doc.starred).length;

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Document Center"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export All
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setShowUploadDialog(true)}>
              <Plus className="h-4 w-4" />
              Upload Document
            </Button>
          </>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Documents</CardDescription>
            <CardTitle className="text-3xl">{totalDocuments}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <FileText className="h-4 w-4" />
              <span>All categories</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Storage Used</CardDescription>
            <CardTitle className="text-3xl">{formatFileSize(totalSize)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Upload className="h-4 w-4" />
              <span>Cloud storage</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Starred Documents</CardDescription>
            <CardTitle className="text-3xl">{starredDocuments}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-yellow-600">
              <Star className="h-4 w-4" />
              <span>Quick access</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Categories</CardDescription>
            <CardTitle className="text-3xl">{folders.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <Folder className="h-4 w-4" />
              <span>Organized folders</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Folders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            Quick Access Folders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {folders.map((folder) => (
              <button
                key={folder.id}
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors text-left"
                onClick={() => setSelectedCategory(folder.name)}
              >
                <div className="text-3xl mb-2">{folder.icon}</div>
                <p className="text-sm mb-1">{folder.name}</p>
                <p className="text-sm text-gray-600">{folder.documentCount} docs</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Search Documents</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name or tag..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label>Category</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                {folders.map(folder => (
                  <option key={folder.id} value={folder.name}>{folder.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>File Type</Label>
              <select 
                className="w-full p-2 border rounded-md"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="contract">Contracts</option>
                <option value="invoice">Invoices</option>
                <option value="po">Purchase Orders</option>
                <option value="certificate">Certificates</option>
                <option value="image">Images</option>
                <option value="spreadsheet">Spreadsheets</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
          <CardDescription>
            All uploaded documents and files
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((doc) => {
                const Icon = getFileIcon(doc.type);
                return (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <button onClick={() => toggleStar(doc.id)}>
                        <Star 
                          className={`h-4 w-4 ${doc.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`}
                        />
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{doc.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(doc.type)}</TableCell>
                    <TableCell>{doc.category}</TableCell>
                    <TableCell className="text-sm text-gray-600">{formatFileSize(doc.size)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p className="text-gray-600">{doc.uploadDate}</p>
                        <p className="text-gray-500 text-xs">{doc.uploadedBy}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {doc.tags.slice(0, 2).map((tag, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {doc.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{doc.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedDocument(doc)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>{doc.name}</DialogTitle>
                              <DialogDescription>
                                Document details and metadata
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>File Name</Label>
                                  <p className="text-sm">{doc.name}</p>
                                </div>
                                <div>
                                  <Label>Type</Label>
                                  <div>{getTypeBadge(doc.type)}</div>
                                </div>
                                <div>
                                  <Label>Category</Label>
                                  <p>{doc.category}</p>
                                </div>
                                <div>
                                  <Label>File Size</Label>
                                  <p>{formatFileSize(doc.size)}</p>
                                </div>
                                <div>
                                  <Label>Upload Date</Label>
                                  <p className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-400" />
                                    {doc.uploadDate}
                                  </p>
                                </div>
                                <div>
                                  <Label>Uploaded By</Label>
                                  <p className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-gray-400" />
                                    {doc.uploadedBy}
                                  </p>
                                </div>
                              </div>

                              {doc.description && (
                                <div>
                                  <Label>Description</Label>
                                  <p className="text-sm text-gray-600">{doc.description}</p>
                                </div>
                              )}

                              {doc.relatedTo && (
                                <div>
                                  <Label>Related To</Label>
                                  <p className="text-sm">{doc.relatedTo}</p>
                                </div>
                              )}

                              <div>
                                <Label className="flex items-center gap-2 mb-2">
                                  <Tag className="h-4 w-4" />
                                  Tags
                                </Label>
                                <div className="flex gap-2 flex-wrap">
                                  {doc.tags.map((tag, idx) => (
                                    <Badge key={idx} variant="outline">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="flex gap-2 pt-4 border-t">
                                <Button className="flex-1 gap-2">
                                  <Download className="h-4 w-4" />
                                  Download
                                </Button>
                                <Button variant="outline" className="gap-2">
                                  <Share2 className="h-4 w-4" />
                                  Share
                                </Button>
                                <Button variant="outline" className="gap-2">
                                  <Eye className="h-4 w-4" />
                                  View
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Share2 className="h-4 w-4" />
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

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>
              Add a new document to the document center
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Document Name</Label>
              <Input placeholder="e.g., Contract Agreement.pdf" />
            </div>

            <div>
              <Label>Category</Label>
              <select className="w-full p-2 border rounded-md">
                {folders.map(folder => (
                  <option key={folder.id} value={folder.name}>{folder.name}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>File Type</Label>
              <select className="w-full p-2 border rounded-md">
                <option value="contract">Contract</option>
                <option value="invoice">Invoice</option>
                <option value="po">Purchase Order</option>
                <option value="certificate">Certificate</option>
                <option value="image">Image</option>
                <option value="spreadsheet">Spreadsheet</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <Label>Description (Optional)</Label>
              <Textarea placeholder="Brief description of the document" />
            </div>

            <div>
              <Label>Tags (comma separated)</Label>
              <Input placeholder="e.g., contract, vendor, 2025" />
            </div>

            <div>
              <Label>Related To (Optional)</Label>
              <Input placeholder="e.g., Vendor Name, Brand, Project" />
            </div>

            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-gray-600">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (max. 50MB)</p>
              <Input type="file" className="hidden" />
              <Button variant="outline" className="mt-4">
                Choose File
              </Button>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1">Upload Document</Button>
              <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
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
