import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { damService, Asset } from "../utils/damService";
import { Search, Grid3x3, List, Check, Image as ImageIcon, FolderOpen } from "lucide-react";

interface AssetPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (assets: Asset[]) => void;
  brandId?: string;
  sku?: string;
  multiSelect?: boolean;
  filterType?: 'image' | 'video' | 'document';
}

export function AssetPicker({ 
  open, 
  onClose, 
  onSelect, 
  brandId, 
  sku,
  multiSelect = false,
  filterType = 'image'
}: AssetPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string | 'all'>(brandId || 'all');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [folders, setFolders] = useState(damService.getFolders());

  useEffect(() => {
    if (open) {
      loadAssets();
    }
  }, [open, selectedFolder, searchQuery, brandId, sku]);

  const loadAssets = () => {
    let filteredAssets: Asset[] = [];

    if (searchQuery) {
      filteredAssets = damService.searchAssets(searchQuery);
    } else if (sku) {
      filteredAssets = damService.getAssetsBySKU(sku);
    } else if (selectedFolder !== 'all') {
      filteredAssets = damService.getAssetsByBrand(selectedFolder);
    } else {
      filteredAssets = damService.getAllAssets();
    }

    // Filter by type
    if (filterType) {
      filteredAssets = filteredAssets.filter(a => a.type === filterType);
    }

    setAssets(filteredAssets);
  };

  const toggleAssetSelection = (assetId: string) => {
    if (multiSelect) {
      const newSelection = new Set(selectedAssets);
      if (newSelection.has(assetId)) {
        newSelection.delete(assetId);
      } else {
        newSelection.add(assetId);
      }
      setSelectedAssets(newSelection);
    } else {
      setSelectedAssets(new Set([assetId]));
    }
  };

  const handleConfirm = () => {
    const selected = assets.filter(a => selectedAssets.has(a.id));
    onSelect(selected);
    setSelectedAssets(new Set());
    onClose();
  };

  const handleCancel = () => {
    setSelectedAssets(new Set());
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Select Images from Digital Asset Manager</DialogTitle>
          <DialogDescription>
            {sku ? `Showing images for ${sku}` : 
             brandId ? `Showing images from ${folders.find(f => f.id === brandId)?.name || 'brand'}` :
             'Browse all images'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and View Controls */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search images by name, tags, or SKU..."
                className="pl-10"
              />
            </div>
            <div className="flex gap-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Folder Filter */}
          {!sku && (
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant={selectedFolder === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedFolder('all')}
              >
                <FolderOpen className="mr-2 h-4 w-4" />
                All Brands
              </Button>
              {folders.map(folder => (
                <Button
                  key={folder.id}
                  variant={selectedFolder === folder.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedFolder(folder.id)}
                >
                  {folder.name}
                  <Badge variant="secondary" className="ml-2">
                    {folder.assetCount}
                  </Badge>
                </Button>
              ))}
            </div>
          )}

          {/* Assets Display */}
          <ScrollArea className="h-[400px] border rounded-lg p-4">
            {assets.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                <ImageIcon className="h-12 w-12 mb-2 opacity-50" />
                <p>No images found</p>
                <p className="text-sm">
                  {searchQuery ? 'Try a different search term' : 'Upload images to get started'}
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-4 gap-4">
                {assets.map(asset => (
                  <div
                    key={asset.id}
                    className={`relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                      selectedAssets.has(asset.id) 
                        ? 'border-primary ring-2 ring-primary ring-offset-2' 
                        : 'border-transparent hover:border-muted-foreground/50'
                    }`}
                    onClick={() => toggleAssetSelection(asset.id)}
                  >
                    <div className="aspect-square">
                      <ImageWithFallback
                        src={asset.thumbnail}
                        alt={asset.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {selectedAssets.has(asset.id) && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-4 w-4" />
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-2">
                      <p className="text-xs truncate">{asset.name}</p>
                      {asset.usedIn.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Used in {asset.usedIn.length} product{asset.usedIn.length !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {assets.map(asset => (
                  <div
                    key={asset.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${
                      selectedAssets.has(asset.id)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-muted-foreground/50'
                    }`}
                    onClick={() => toggleAssetSelection(asset.id)}
                  >
                    <ImageWithFallback
                      src={asset.thumbnail}
                      alt={asset.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate">{asset.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {asset.format}
                        </Badge>
                        {asset.dimensions && (
                          <span className="text-xs text-muted-foreground">
                            {asset.dimensions.width} × {asset.dimensions.height}
                          </span>
                        )}
                        {asset.usedIn.length > 0 && (
                          <span className="text-xs text-muted-foreground">
                            • {asset.usedIn.length} SKU{asset.usedIn.length !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                    {selectedAssets.has(asset.id) && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Selection Summary */}
          {selectedAssets.size > 0 && (
            <div className="flex items-center justify-between bg-muted p-3 rounded-lg">
              <p className="text-sm">
                {selectedAssets.size} image{selectedAssets.size !== 1 ? 's' : ''} selected
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedAssets(new Set())}
              >
                Clear Selection
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={selectedAssets.size === 0}
          >
            Add {selectedAssets.size > 0 ? `${selectedAssets.size} ` : ''}Selected
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
