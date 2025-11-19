import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Edit, Save, Download, Upload, Search, Filter, Globe, Languages,
  CheckCircle, XCircle, AlertTriangle, Copy, Trash2, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ListingData {
  id: string;
  globalSKU: string;
  productName: string;
  marketplace: string;
  country: string;
  language: string;
  title: string;
  bulletPoints: string[];
  description: string;
  searchTerms: string[];
  price: number;
  status: 'draft' | 'pending' | 'published' | 'error';
  lastModified: string;
}

interface BulkListingEditorProps {
  brandId?: string;
  onSave?: (listings: ListingData[]) => void;
}

export default function BulkListingEditor({ brandId, onSave }: BulkListingEditorProps) {
  const [listings, setListings] = useState<ListingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedListings, setSelectedListings] = useState<string[]>([]);

  // Fetch real listings from database
  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/listings`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setListings(data.listings);
            console.log('✅ Loaded', data.listings.length, 'listings');
          }
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
        toast.error('Failed to load listings');
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [brandId]);
  const [bulkEditMode, setBulkEditMode] = useState<'title' | 'bullets' | 'description' | 'price' | null>(null);
  const [bulkEditValue, setBulkEditValue] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMarketplace, setFilterMarketplace] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showImportDialog, setShowImportDialog] = useState(false);

  // Filter listings
  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.globalSKU.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMarketplace = filterMarketplace === 'all' || listing.marketplace === filterMarketplace;
    const matchesStatus = filterStatus === 'all' || listing.status === filterStatus;
    
    return matchesSearch && matchesMarketplace && matchesStatus;
  });

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectedListings.length === filteredListings.length) {
      setSelectedListings([]);
    } else {
      setSelectedListings(filteredListings.map(l => l.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedListings(prev =>
      prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
    );
  };

  // Bulk operations
  const applyBulkEdit = () => {
    if (!bulkEditMode || selectedListings.length === 0) return;

    const updatedListings = listings.map(listing => {
      if (!selectedListings.includes(listing.id)) return listing;

      switch (bulkEditMode) {
        case 'title':
          return { ...listing, title: bulkEditValue };
        case 'description':
          return { ...listing, description: bulkEditValue };
        case 'price':
          return { ...listing, price: parseFloat(bulkEditValue) };
        default:
          return listing;
      }
    });

    setListings(updatedListings);
    toast.success(`Updated ${selectedListings.length} listings`);
    setBulkEditMode(null);
    setBulkEditValue('');
  };

  const bulkFind = Replace = (find: string, replace: string, field: 'title' | 'description') => {
    const updatedListings = listings.map(listing => {
      if (!selectedListings.includes(listing.id)) return listing;

      if (field === 'title') {
        return { ...listing, title: listing.title.replace(new RegExp(find, 'g'), replace) };
      } else {
        return { ...listing, description: listing.description.replace(new RegExp(find, 'g'), replace) };
      }
    });

    setListings(updatedListings);
    toast.success(`Find & replace applied to ${selectedListings.length} listings`);
  };

  const bulkAppendText = (text: string, field: 'title' | 'description', position: 'start' | 'end') => {
    const updatedListings = listings.map(listing => {
      if (!selectedListings.includes(listing.id)) return listing;

      if (field === 'title') {
        return {
          ...listing,
          title: position === 'start' ? `${text} ${listing.title}` : `${listing.title} ${text}`
        };
      } else {
        return {
          ...listing,
          description: position === 'start' ? `${text}\n\n${listing.description}` : `${listing.description}\n\n${text}`
        };
      }
    });

    setListings(updatedListings);
    toast.success(`Text appended to ${selectedListings.length} listings`);
  };

  const bulkUpdatePrice = (operation: 'increase' | 'decrease', amount: number, type: 'fixed' | 'percent') => {
    const updatedListings = listings.map(listing => {
      if (!selectedListings.includes(listing.id)) return listing;

      let newPrice = listing.price;
      if (type === 'fixed') {
        newPrice = operation === 'increase' ? listing.price + amount : listing.price - amount;
      } else {
        const multiplier = operation === 'increase' ? (1 + amount / 100) : (1 - amount / 100);
        newPrice = listing.price * multiplier;
      }

      return { ...listing, price: Math.max(0.01, parseFloat(newPrice.toFixed(2))) };
    });

    setListings(updatedListings);
    toast.success(`Prices updated for ${selectedListings.length} listings`);
  };

  const bulkPublish = () => {
    const updatedListings = listings.map(listing =>
      selectedListings.includes(listing.id) ? { ...listing, status: 'pending' as const } : listing
    );
    setListings(updatedListings);
    toast.success(`${selectedListings.length} listings queued for publishing`);
  };

  const bulkDelete = () => {
    if (!confirm(`Delete ${selectedListings.length} listings? This cannot be undone.`)) return;
    
    const updatedListings = listings.filter(l => !selectedListings.includes(l.id));
    setListings(updatedListings);
    setSelectedListings([]);
    toast.success(`${selectedListings.length} listings deleted`);
  };

  // Import/Export
  const exportToCSV = () => {
    const headers = ['Global SKU', 'Product Name', 'Marketplace', 'Country', 'Language', 'Title', 'Bullet Points', 'Description', 'Price', 'Status'];
    const rows = (selectedListings.length > 0 ? filteredListings.filter(l => selectedListings.includes(l.id)) : filteredListings)
      .map(l => [
        l.globalSKU,
        l.productName,
        l.marketplace,
        l.country,
        l.language,
        l.title,
        l.bulletPoints.join(' | '),
        l.description,
        l.price,
        l.status
      ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `listings-export-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Listings exported to CSV');
  };

  const importFromCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').slice(1); // Skip header
      
      const importedListings: ListingData[] = rows.map((row, index) => {
        const cells = row.split(',').map(cell => cell.replace(/^"|"$/g, ''));
        return {
          id: `imported-${Date.now()}-${index}`,
          globalSKU: cells[0] || '',
          productName: cells[1] || '',
          marketplace: cells[2] || '',
          country: cells[3] || '',
          language: cells[4] || '',
          title: cells[5] || '',
          bulletPoints: (cells[6] || '').split(' | '),
          description: cells[7] || '',
          price: parseFloat(cells[8]) || 0,
          status: (cells[9] as any) || 'draft',
          lastModified: new Date().toISOString().split('T')[0]
        };
      });

      setListings(prev => [...prev, ...importedListings]);
      setShowImportDialog(false);
      toast.success(`Imported ${importedListings.length} listings`);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Edit className="h-5 w-5" />
            Bulk Listing Editor
          </h2>
          <p className="text-sm text-muted-foreground">
            Edit multiple marketplace listings at once
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Listings from CSV</DialogTitle>
                <DialogDescription>
                  Upload a CSV file with listing data
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  type="file"
                  accept=".csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) importFromCSV(file);
                  }}
                />
                <p className="text-sm text-muted-foreground">
                  CSV should include: Global SKU, Product Name, Marketplace, Country, Language, Title, Bullet Points, Description, Price, Status
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by SKU or product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label>Marketplace</Label>
              <Select value={filterMarketplace} onValueChange={setFilterMarketplace}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Marketplaces</SelectItem>
                  <SelectItem value="Amazon US">Amazon US</SelectItem>
                  <SelectItem value="Amazon UK">Amazon UK</SelectItem>
                  <SelectItem value="Walmart US">Walmart US</SelectItem>
                  <SelectItem value="eBay US">eBay US</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selection Summary and Bulk Actions */}
      {selectedListings.length > 0 && (
        <Card className="border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Badge variant="default" className="text-base px-4 py-1">
                  {selectedListings.length} Selected
                </Badge>
                <Button variant="ghost" size="sm" onClick={() => setSelectedListings([])}>
                  Clear Selection
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setBulkEditMode('title')}>
                  Edit Titles
                </Button>
                <Button variant="outline" size="sm" onClick={() => setBulkEditMode('description')}>
                  Edit Descriptions
                </Button>
                <Button variant="outline" size="sm" onClick={() => setBulkEditMode('price')}>
                  Update Prices
                </Button>
                <Button variant="default" size="sm" onClick={bulkPublish}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Publish
                </Button>
                <Button variant="destructive" size="sm" onClick={bulkDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bulk Edit Panel */}
      {bulkEditMode && (
        <Card className="border-orange-500">
          <CardHeader>
            <CardTitle>Bulk Edit: {bulkEditMode.charAt(0).toUpperCase() + bulkEditMode.slice(1)}</CardTitle>
            <CardDescription>
              Changes will apply to {selectedListings.length} selected listings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs defaultValue="replace">
              <TabsList>
                <TabsTrigger value="replace">Replace All</TabsTrigger>
                <TabsTrigger value="findreplace">Find & Replace</TabsTrigger>
                <TabsTrigger value="append">Append Text</TabsTrigger>
                {bulkEditMode === 'price' && <TabsTrigger value="adjust">Adjust Price</TabsTrigger>}
              </TabsList>

              <TabsContent value="replace" className="space-y-4">
                <Textarea
                  placeholder={`Enter new ${bulkEditMode} for all selected listings...`}
                  value={bulkEditValue}
                  onChange={(e) => setBulkEditValue(e.target.value)}
                  rows={4}
                />
                <div className="flex gap-2">
                  <Button onClick={applyBulkEdit}>
                    <Save className="h-4 w-4 mr-2" />
                    Apply to {selectedListings.length} Listings
                  </Button>
                  <Button variant="outline" onClick={() => setBulkEditMode(null)}>
                    Cancel
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="findreplace" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Find</Label>
                    <Input placeholder="Text to find..." id="find-input" />
                  </div>
                  <div>
                    <Label>Replace with</Label>
                    <Input placeholder="Replacement text..." id="replace-input" />
                  </div>
                </div>
                <Button onClick={() => {
                  const find = (document.getElementById('find-input') as HTMLInputElement)?.value;
                  const replace = (document.getElementById('replace-input') as HTMLInputElement)?.value;
                  if (find) bulkFindReplace(find, replace, bulkEditMode as 'title' | 'description');
                }}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Find & Replace
                </Button>
              </TabsContent>

              <TabsContent value="append" className="space-y-4">
                <Textarea
                  placeholder="Text to append..."
                  rows={3}
                  id="append-text"
                />
                <div className="flex gap-2">
                  <Button onClick={() => {
                    const text = (document.getElementById('append-text') as HTMLTextAreaElement)?.value;
                    if (text) bulkAppendText(text, bulkEditMode as 'title' | 'description', 'end');
                  }}>
                    Append to End
                  </Button>
                  <Button variant="outline" onClick={() => {
                    const text = (document.getElementById('append-text') as HTMLTextAreaElement)?.value;
                    if (text) bulkAppendText(text, bulkEditMode as 'title' | 'description', 'start');
                  }}>
                    Prepend to Start
                  </Button>
                </div>
              </TabsContent>

              {bulkEditMode === 'price' && (
                <TabsContent value="adjust" className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Operation</Label>
                      <Select defaultValue="increase">
                        <SelectTrigger id="price-operation">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="increase">Increase</SelectItem>
                          <SelectItem value="decrease">Decrease</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Amount</Label>
                      <Input type="number" placeholder="10" id="price-amount" />
                    </div>
                    <div>
                      <Label>Type</Label>
                      <Select defaultValue="percent">
                        <SelectTrigger id="price-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percent">Percent (%)</SelectItem>
                          <SelectItem value="fixed">Fixed ($)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={() => {
                    const operation = (document.getElementById('price-operation') as HTMLSelectElement)?.value as 'increase' | 'decrease';
                    const amount = parseFloat((document.getElementById('price-amount') as HTMLInputElement)?.value);
                    const type = (document.getElementById('price-type') as HTMLSelectElement)?.value as 'fixed' | 'percent';
                    if (amount) bulkUpdatePrice(operation, amount, type);
                  }}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Adjust Prices
                  </Button>
                </TabsContent>
              )}
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Listings Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedListings.length === filteredListings.length}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Marketplace</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Modified</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredListings.map(listing => (
                  <TableRow key={listing.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedListings.includes(listing.id)}
                        onCheckedChange={() => toggleSelect(listing.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{listing.productName}</p>
                        <p className="text-xs text-muted-foreground">{listing.globalSKU}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Globe className="h-3 w-3" />
                        <span className="text-sm">{listing.marketplace}</span>
                        <Badge variant="outline" className="text-xs ml-1">
                          {listing.language.toUpperCase()}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{listing.title}</TableCell>
                    <TableCell>${listing.price}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          listing.status === 'published' ? 'default' :
                          listing.status === 'pending' ? 'secondary' :
                          listing.status === 'error' ? 'destructive' : 'outline'
                        }
                      >
                        {listing.status === 'published' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {listing.status === 'error' && <XCircle className="h-3 w-3 mr-1" />}
                        {listing.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {listing.lastModified}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {loading && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading listings...</p>
            </div>
          )}
          {!loading && filteredListings.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No listings found. Create products first, then generate listings.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
