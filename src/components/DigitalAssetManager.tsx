import { useState, useCallback, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { toast } from "sonner@2.0.3";
import { 
  ArrowLeft, 
  Upload, 
  Image as ImageIcon, 
  Video, 
  File, 
  Search,
  Grid3x3,
  List,
  Download,
  Trash2,
  Edit2,
  Tag,
  Filter,
  FolderOpen,
  Plus,
  X,
  Check,
  AlertCircle,
  Eye,
  Copy,
  ExternalLink,
  Sparkles
} from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { damService } from "../utils/damService";

interface Asset {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document';
  url: string;
  thumbnail: string;
  size: number;
  dimensions?: { width: number; height: number };
  format: string;
  uploadedDate: string;
  tags: string[];
  usedIn: string[]; // Product SKUs using this asset
  marketplace?: string; // Optimized for specific marketplace
  altText?: string;
  folder?: string;
}

interface AssetFolder {
  id: string;
  name: string;
  assetCount: number;
  color?: string;
}

interface DigitalAssetManagerProps {
  onBack: () => void;
  onSelectAsset?: (asset: Asset) => void;
  mode?: 'standalone' | 'picker';
  preSelectedAssets?: string[];
}

export default function DigitalAssetManager({ 
  onBack, 
  onSelectAsset,
  mode = 'standalone',
  preSelectedAssets = []
}: DigitalAssetManagerProps) {
  const [assets, setAssets] = useState<Asset[]>([
    {
      id: 'img-001',
      name: 'samsung-65-tv-main.jpg',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800',
      thumbnail: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      size: 2456789,
      dimensions: { width: 3000, height: 2000 },
      format: 'JPG',
      uploadedDate: '2024-03-15',
      tags: ['samsung', 'tv', 'electronics', 'lifestyle'],
      usedIn: ['SAMSQ65-4K', 'SAMSQ55-4K'],
      marketplace: 'Amazon',
      altText: 'Samsung 65" 4K Smart TV in modern living room',
      folder: 'samsung-products'
    },
    {
      id: 'img-002',
      name: 'samsung-tv-lifestyle-1.jpg',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=800',
      thumbnail: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=200',
      size: 1234567,
      dimensions: { width: 2000, height: 2000 },
      format: 'JPG',
      uploadedDate: '2024-03-15',
      tags: ['samsung', 'tv', 'lifestyle', 'square'],
      usedIn: ['SAMSQ65-4K'],
      marketplace: 'Amazon',
      folder: 'samsung-products'
    },
    {
      id: 'img-003',
      name: 'phone-case-clear.jpg',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800',
      thumbnail: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400',
      size: 876543,
      dimensions: { width: 1500, height: 1500 },
      format: 'JPG',
      uploadedDate: '2024-03-14',
      tags: ['phone-case', 'iphone', 'protective'],
      usedIn: ['SPC-IP15P-001'],
      marketplace: 'eBay',
      folder: 'accessories'
    },
    {
      id: 'vid-001',
      name: 'samsung-tv-demo.mp4',
      type: 'video',
      url: 'https://example.com/video.mp4',
      thumbnail: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
      size: 45678901,
      format: 'MP4',
      uploadedDate: '2024-03-10',
      tags: ['samsung', 'tv', 'demo', 'video'],
      usedIn: ['SAMSQ65-4K'],
      folder: 'samsung-products'
    }
  ]);

  const [folders, setFolders] = useState<AssetFolder[]>([
    { id: 'all', name: 'All Assets', assetCount: 4 },
    { id: 'samsung-products', name: 'Samsung Products', assetCount: 3, color: '#3b82f6' },
    { id: 'accessories', name: 'Accessories', assetCount: 1, color: '#10b981' },
    { id: 'uncategorized', name: 'Uncategorized', assetCount: 0, color: '#6b7280' }
  ]);

  const [selectedAssets, setSelectedAssets] = useState<string[]>(preSelectedAssets);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video' | 'document'>('all');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [showAITagDialog, setShowAITagDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load data from DAM service on mount
  useEffect(() => {
    const loadedAssets = damService.getAllAssets();
    const loadedFolders = damService.getFolders();
    
    if (loadedAssets.length > 0) {
      setAssets(loadedAssets);
    }
    
    // Recalculate folder counts based on actual assets
    const updatedFolders = loadedFolders.map(folder => ({
      ...folder,
      assetCount: loadedAssets.filter(asset => 
        asset.folder === folder.id || asset.brandId === folder.brandId
      ).length
    }));
    
    if (loadedFolders.length > 0) {
      setFolders([
        { id: 'all', name: 'All Assets', assetCount: loadedAssets.length },
        ...updatedFolders
      ]);
    }
  }, []);

  // Recalculate folder counts when assets change
  useEffect(() => {
    const updatedFolders = folders.map(folder => {
      if (folder.id === 'all') {
        return { ...folder, assetCount: assets.length };
      }
      return {
        ...folder,
        assetCount: assets.filter(asset => 
          asset.folder === folder.id || asset.brandId === folder.brandId
        ).length
      };
    });
    
    // Only update if counts actually changed
    const countsChanged = updatedFolders.some((f, i) => f.assetCount !== folders[i]?.assetCount);
    if (countsChanged) {
      setFolders(updatedFolders);
    }
  }, [assets]);

  // Filter assets
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || asset.type === filterType;
    const matchesFolder = selectedFolder === 'all' || asset.folder === selectedFolder;
    return matchesSearch && matchesType && matchesFolder;
  });

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const url = e.target?.result as string;
        
        const newAsset: Asset = {
          id: `asset-${Date.now()}-${Math.random()}`,
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : 
                file.type.startsWith('video/') ? 'video' : 'document',
          url: url,
          thumbnail: url,
          size: file.size,
          format: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
          uploadedDate: new Date().toISOString().split('T')[0],
          tags: [],
          usedIn: [],
          folder: selectedFolder === 'all' ? 'uncategorized' : selectedFolder
        };

        setAssets(prev => [...prev, newAsset]);
        toast.success(`Uploaded ${file.name}`);
      };
      reader.readAsDataURL(file);
    });

    setShowUploadDialog(false);
  }, [selectedFolder]);

  // Toggle asset selection
  const toggleAssetSelection = (assetId: string) => {
    setSelectedAssets(prev => 
      prev.includes(assetId) 
        ? prev.filter(id => id !== assetId)
        : [...prev, assetId]
    );
  };

  // AI Auto-tag simulation
  const handleAIAutoTag = (asset: Asset) => {
    // Simulate AI tagging
    const aiTags = ['product', 'professional', 'high-quality', 'optimized'];
    const updatedAsset = { ...asset, tags: [...new Set([...asset.tags, ...aiTags])] };
    
    setAssets(prev => prev.map(a => a.id === asset.id ? updatedAsset : a));
    toast.success('AI tags generated!');
    setShowAITagDialog(false);
  };

  // Delete asset
  const handleDeleteAsset = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (asset?.usedIn.length > 0) {
      toast.error(`Cannot delete asset used in ${asset.usedIn.length} products`);
      return;
    }

    setAssets(prev => prev.filter(a => a.id !== assetId));
    toast.success('Asset deleted');
  };

  // Bulk download
  const handleBulkDownload = () => {
    if (selectedAssets.length === 0) {
      toast.error('No assets selected');
      return;
    }
    toast.success(`Downloading ${selectedAssets.length} assets...`);
  };

  // Bulk delete
  const handleBulkDelete = () => {
    const canDelete = selectedAssets.every(id => {
      const asset = assets.find(a => a.id === id);
      return asset && asset.usedIn.length === 0;
    });

    if (!canDelete) {
      toast.error('Some assets are in use and cannot be deleted');
      return;
    }

    setAssets(prev => prev.filter(a => !selectedAssets.includes(a.id)));
    setSelectedAssets([]);
    toast.success(`Deleted ${selectedAssets.length} assets`);
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl">Digital Asset Manager</h1>
                <p className="text-sm text-muted-foreground">
                  Centralized media library for all product images, videos, and documents
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedAssets.length > 0 && (
                <div className="flex items-center gap-2 mr-4">
                  <Badge variant="secondary">{selectedAssets.length} selected</Badge>
                  <Button variant="outline" size="sm" onClick={handleBulkDownload}>
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              )}
              <Button onClick={() => setShowUploadDialog(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Assets
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar - Folders */}
        <div className="w-64 border-r bg-sidebar p-4">
          <div className="mb-4">
            <Label className="text-sm">Folders</Label>
          </div>
          <div className="space-y-1">
            {folders.map(folder => (
              <button
                key={folder.id}
                onClick={() => setSelectedFolder(folder.id)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                  selectedFolder === folder.id 
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                    : 'hover:bg-sidebar-accent/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4" style={{ color: folder.color }} />
                  <span className="text-sm">{folder.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {folder.assetCount}
                </Badge>
              </button>
            ))}
          </div>

          <Button 
            variant="outline" 
            size="sm" 
            className="w-full mt-4"
            onClick={() => toast.info('Create folder feature coming soon')}
          >
            <Plus className="mr-2 h-4 w-4" />
            New Folder
          </Button>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Filters & Search */}
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assets by name or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger className="w-[160px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="video">Videos</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Asset Grid/List */}
          {filteredAssets.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg mb-2">No Assets Found</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload images, videos, or documents to get started
                </p>
                <Button onClick={() => setShowUploadDialog(true)}>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Assets
                </Button>
              </CardContent>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-4 gap-4">
              {filteredAssets.map(asset => (
                <Card 
                  key={asset.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedAssets.includes(asset.id) ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedAsset(asset)}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-square bg-muted">
                      {asset.type === 'image' ? (
                        <ImageWithFallback
                          src={asset.thumbnail}
                          alt={asset.altText || asset.name}
                          className="w-full h-full object-cover rounded-t-lg"
                        />
                      ) : asset.type === 'video' ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <Video className="h-12 w-12 text-muted-foreground" />
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <File className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                      
                      <Checkbox
                        checked={selectedAssets.includes(asset.id)}
                        onCheckedChange={() => toggleAssetSelection(asset.id)}
                        className="absolute top-2 left-2"
                        onClick={(e) => e.stopPropagation()}
                      />

                      {asset.usedIn.length > 0 && (
                        <Badge variant="secondary" className="absolute top-2 right-2 text-xs">
                          Used in {asset.usedIn.length}
                        </Badge>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm truncate mb-1">{asset.name}</p>
                      {asset.sku && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">
                          SKU: {asset.sku}
                        </p>
                      )}
                      {!asset.sku && asset.usedIn.length > 0 && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mb-1">
                          SKU: {asset.usedIn.join(', ')}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{asset.format}</span>
                        <span>{formatFileSize(asset.size)}</span>
                      </div>
                      {asset.dimensions && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {asset.dimensions.width} × {asset.dimensions.height}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {filteredAssets.map(asset => (
                    <div
                      key={asset.id}
                      className={`p-4 flex items-center gap-4 hover:bg-muted/50 cursor-pointer ${
                        selectedAssets.includes(asset.id) ? 'bg-muted' : ''
                      }`}
                      onClick={() => setSelectedAsset(asset)}
                    >
                      <Checkbox
                        checked={selectedAssets.includes(asset.id)}
                        onCheckedChange={() => toggleAssetSelection(asset.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      
                      <div className="w-16 h-16 bg-muted rounded flex-shrink-0">
                        {asset.type === 'image' && (
                          <ImageWithFallback
                            src={asset.thumbnail}
                            alt={asset.name}
                            className="w-full h-full object-cover rounded"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{asset.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {asset.format}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatFileSize(asset.size)}
                          </span>
                          {asset.dimensions && (
                            <span className="text-xs text-muted-foreground">
                              {asset.dimensions.width} × {asset.dimensions.height}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {asset.usedIn.length > 0 && (
                          <Badge variant="secondary">
                            Used in {asset.usedIn.length}
                          </Badge>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingAsset(asset);
                            setShowEditDialog(true);
                          }}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Asset Details Dialog */}
      {selectedAsset && (
        <Dialog open={!!selectedAsset} onOpenChange={() => setSelectedAsset(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{selectedAsset.name}</DialogTitle>
              <DialogDescription>
                Asset details and usage information
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-4">
                  {selectedAsset.type === 'image' && (
                    <ImageWithFallback
                      src={selectedAsset.url}
                      alt={selectedAsset.altText || selectedAsset.name}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Format</span>
                    <Badge>{selectedAsset.format}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Size</span>
                    <span className="text-sm">{formatFileSize(selectedAsset.size)}</span>
                  </div>
                  {selectedAsset.dimensions && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Dimensions</span>
                      <span className="text-sm">
                        {selectedAsset.dimensions.width} × {selectedAsset.dimensions.height}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Uploaded</span>
                    <span className="text-sm">{selectedAsset.uploadedDate}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="mb-2">Tags</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {selectedAsset.tags.map(tag => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowAITagDialog(true)}
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI Auto-Tag
                  </Button>
                </div>

                <div>
                  <Label className="mb-2">Used In Products</Label>
                  {selectedAsset.usedIn.length > 0 ? (
                    <div className="space-y-1">
                      {selectedAsset.usedIn.map(sku => (
                        <div key={sku} className="flex items-center gap-2 text-sm p-2 bg-muted rounded">
                          <ExternalLink className="h-3 w-3" />
                          {sku}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not used in any products</p>
                  )}
                </div>

                {selectedAsset.marketplace && (
                  <div>
                    <Label className="mb-2">Optimized For</Label>
                    <Badge variant="outline">{selectedAsset.marketplace}</Badge>
                  </div>
                )}

                {selectedAsset.altText && (
                  <div>
                    <Label className="mb-2">Alt Text (SEO)</Label>
                    <p className="text-sm text-muted-foreground">{selectedAsset.altText}</p>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => navigator.clipboard.writeText(selectedAsset.url)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy URL
              </Button>
              <Button variant="outline" onClick={() => window.open(selectedAsset.url, '_blank')}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button 
                variant="outline"
                onClick={() => {
                  setEditingAsset(selectedAsset);
                  setShowEditDialog(true);
                  setSelectedAsset(null);
                }}
              >
                <Edit2 className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <Button 
                variant="destructive"
                onClick={() => {
                  handleDeleteAsset(selectedAsset.id);
                  setSelectedAsset(null);
                }}
                disabled={selectedAsset.usedIn.length > 0}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Assets</DialogTitle>
            <DialogDescription>
              Upload images, videos, or documents to your media library
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div
              className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm mb-2">Drag and drop files here, or click to browse</p>
              <p className="text-xs text-muted-foreground">
                Supports: JPG, PNG, GIF, MP4, MOV, PDF, DOCX
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*,.pdf,.doc,.docx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
