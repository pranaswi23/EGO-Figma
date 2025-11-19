import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { damService, fileToAsset } from "../utils/damService";
import { toast } from "sonner@2.0.3";
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Upload, 
  Link, 
  FolderOpen, 
  Cloud, 
  Save,
  Globe,
  Store,
  Package,
  BarChart3,
  Settings,
  AlertCircle
} from "lucide-react";
import { centralProductService } from "../utils/centralProductService";
import { skuHierarchyService } from "../utils/skuHierarchyService";

interface EditListingProps {
  listingId: string;
  selectedRegion: string;
  onBack: () => void;
}

interface BulletPoint {
  id: string;
  text: string;
}

interface ListingData {
  globalSku: string;
  regionalSku: string;
  mfsku: string;
  marketplace: string;
  marketplaceIdentifier: string;
  individualSku: string;
  title: string;
  description: string;
  bulletPoints: BulletPoint[];
  images: string[];
  price: number;
  quantity: number;
  allocationPercentages: { [marketplace: string]: number };
  // Additional product fields
  brand: string;
  brandId?: string;
  category: string;
  subcategory: string;
  upc?: string;
  ean?: string;
  isbn?: string;
  asin?: string;
  manufacturer?: string;
  manufacturerPartNumber?: string;
  modelNumber?: string;
  condition: string;
  weight?: number;
  weightUnit?: string;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    unit?: string;
  };
  color?: string;
  size?: string;
  material?: string;
  cogs?: number;
  msrp?: number;
  listPrice?: number;
  salePrice?: number;
  minAdvertisedPrice?: number;
}

const MARKETPLACES = [
  'Amazon', 'Walmart', 'eBay', 'TikTok', 'Rakuten', 'Lazada', 'Shopee', 'JD', 'Coupang', 'Coupang Wing'
];

const REGIONS = [
  { value: 'global', label: 'Global' },
  { value: 'us', label: 'US' },
  { value: 'canada', label: 'Canada' },
  { value: 'mexico', label: 'Mexico' },
  { value: 'uk-eu', label: 'UK & EU' },
  { value: 'australia', label: 'Australia' },
  { value: 'japan', label: 'Japan' },
  { value: 'india', label: 'India' },
  { value: 'korea', label: 'Korea' },
  { value: 'philippines', label: 'Philippines' },
  { value: 'china', label: 'China' }
];

export function EditListing({ listingId, selectedRegion, onBack }: EditListingProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [allocationDialog, setAllocationDialog] = useState(false);
  const [updateScope, setUpdateScope] = useState<'marketplace' | 'region' | 'global'>('region');
  const [selectedMarketplace, setSelectedMarketplace] = useState<string>('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);

  // Real data loaded from Central Product Service
  const [listingData, setListingData] = useState<ListingData>({
    globalSku: '',
    regionalSku: '',
    mfsku: '',
    marketplace: 'Amazon',
    marketplaceIdentifier: '',
    individualSku: '',
    title: '',
    description: '',
    bulletPoints: [],
    images: [],
    price: 0,
    quantity: 0,
    allocationPercentages: {
      'Amazon': 40,
      'Walmart': 25,
      'eBay': 20,
      'TikTok': 15
    },
    brand: '',
    category: '',
    subcategory: '',
    condition: 'New',
    cogs: 0,
    msrp: 0
  });

  // Load product data from Central Product Service
  useEffect(() => {
    const loadProductData = async () => {
      try {
        setLoading(true);
        
        // Initialize central product service
        await centralProductService.initialize();
        
        // Get product by SKU (listingId is the SKU)
        const product = await centralProductService.getProductWithFetch(listingId);
        
        if (!product) {
          toast.error(`Product ${listingId} not found`);
          return;
        }

        // Extract bullet points from description or use existing bulletPoints array
        const bullets = product.bulletPoints || [];
        const bulletPointsFormatted: BulletPoint[] = bullets.map((text: string, idx: number) => ({
          id: idx.toString(),
          text: text
        }));

        // If no bullet points, create one empty one
        if (bulletPointsFormatted.length === 0) {
          bulletPointsFormatted.push({ id: '1', text: '' });
        }

        // Try to load SKU hierarchy to get proper Global/Regional/MFSKU structure
        let globalSku = product.sku;
        let regionalSku = '';
        let mfsku = '';
        let marketplace = 'Amazon';
        let marketplaceIdentifier = '';
        let individualSku = product.fnSku || '';
        
        try {
          // Attempt to find hierarchy data for this product
          const hierarchyResult = await skuHierarchyService.getHierarchy(product.sku);
          
          if (hierarchyResult.success && hierarchyResult.hierarchy) {
            const hierarchy = hierarchyResult.hierarchy;
            globalSku = hierarchy.sku;
            
            // Extract first regional SKU if available
            if (hierarchy.regionalSkus && hierarchy.regionalSkus.length > 0) {
              const firstRegional = hierarchy.regionalSkus[0];
              regionalSku = firstRegional.sku;
              mfsku = firstRegional.sku; // MFSKU is the regional SKU in this hierarchy
              
              // Extract marketplace data
              if (firstRegional.marketplaceIds && firstRegional.marketplaceIds.length > 0) {
                const firstMarketplace = firstRegional.marketplaceIds[0];
                marketplace = firstMarketplace.marketplace;
                marketplaceIdentifier = firstMarketplace.marketplaceId;
                
                // Extract individual SKU
                if (firstMarketplace.marketplaceSkus && firstMarketplace.marketplaceSkus.length > 0) {
                  individualSku = firstMarketplace.marketplaceSkus[0].sku;
                }
              }
            }
          } else {
            // No hierarchy found, use product data directly
            regionalSku = product.sku;
            mfsku = product.mfrSku || product.manufacturerPartNumber || '';
            
            if (product.marketplaceIds) {
              const firstMarketplace = Object.keys(product.marketplaceIds)[0];
              if (firstMarketplace) {
                marketplace = firstMarketplace;
                marketplaceIdentifier = product.marketplaceIds[firstMarketplace];
              }
            } else if (product.asin) {
              marketplace = 'Amazon';
              marketplaceIdentifier = product.asin;
            }
          }
        } catch (hierarchyError) {
          console.warn('Could not load hierarchy, using product data:', hierarchyError);
          // Fall back to basic product data
          regionalSku = product.sku;
          mfsku = product.mfrSku || product.manufacturerPartNumber || '';
          
          if (product.marketplaceIds) {
            const firstMarketplace = Object.keys(product.marketplaceIds)[0];
            if (firstMarketplace) {
              marketplace = firstMarketplace;
              marketplaceIdentifier = product.marketplaceIds[firstMarketplace];
            }
          } else if (product.asin) {
            marketplace = 'Amazon';
            marketplaceIdentifier = product.asin;
          }
        }

        setListingData({
          globalSku: globalSku,
          regionalSku: regionalSku,
          mfsku: mfsku,
          marketplace: marketplace,
          marketplaceIdentifier: marketplaceIdentifier,
          individualSku: individualSku,
          title: product.title,
          description: product.description || '',
          bulletPoints: bulletPointsFormatted,
          images: product.images || (product.image ? [product.image] : []),
          price: product.price || 0,
          quantity: product.quantity || product.totalInventory || 0,
          allocationPercentages: {
            'Amazon': 40,
            'Walmart': 25,
            'eBay': 20,
            'TikTok': 15
          },
          // Additional product fields from Central Product Service
          brand: product.brand || product.brandName || '',
          brandId: product.brandId,
          category: product.category || '',
          subcategory: product.subcategory || '',
          upc: product.upc,
          ean: product.ean,
          isbn: product.isbn,
          asin: product.asin,
          manufacturer: product.manufacturer,
          manufacturerPartNumber: product.manufacturerPartNumber,
          modelNumber: product.modelNumber,
          condition: product.condition || 'New',
          weight: typeof product.weight === 'number' ? product.weight : undefined,
          weightUnit: product.weightUnit || 'lbs',
          dimensions: product.dimensions,
          color: product.color,
          size: product.size,
          material: product.material,
          cogs: product.cogs || product.costOfGoodsSold,
          msrp: product.msrp,
          listPrice: product.listPrice,
          salePrice: product.salePrice,
          minAdvertisedPrice: product.minAdvertisedPrice
        });

        console.log('✅ Loaded product data:', product);
      } catch (error) {
        console.error('❌ Error loading product:', error);
        toast.error('Failed to load product data');
      } finally {
        setLoading(false);
      }
    };

    if (listingId) {
      loadProductData();
    }
  }, [listingId]);

  const addBulletPoint = () => {
    const newBullet: BulletPoint = {
      id: Date.now().toString(),
      text: ''
    };
    setListingData(prev => ({
      ...prev,
      bulletPoints: [...prev.bulletPoints, newBullet]
    }));
  };

  const removeBulletPoint = (id: string) => {
    setListingData(prev => ({
      ...prev,
      bulletPoints: prev.bulletPoints.filter(bp => bp.id !== id)
    }));
  };

  const updateBulletPoint = (id: string, text: string) => {
    setListingData(prev => ({
      ...prev,
      bulletPoints: prev.bulletPoints.map(bp => 
        bp.id === id ? { ...bp, text } : bp
      )
    }));
  };

  const removeImage = (index: number) => {
    setListingData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addImageUrl = (url: string) => {
    if (url.trim()) {
      setListingData(prev => ({
        ...prev,
        images: [...prev.images, url.trim()]
      }));
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          toast.error('Please upload image files only');
          continue;
        }

        try {
          // Extract brand from SKU (e.g., SAMSQ65-4K -> samsung)
          const brandId = listingData.globalSku.substring(0, 4).toLowerCase();
          const sku = listingData.globalSku;
          
          // Convert file to asset and save to DAM
          const assetData = await fileToAsset(file, brandId, sku, 'product-editor');
          const savedAsset = damService.addAsset(assetData);
          
          // Add to listing images
          addImageUrl(savedAsset.url);
          
          toast.success(`Image saved to Digital Asset Manager!`);
        } catch (error) {
          console.error('Error uploading to DAM:', error);
          // Fallback to local URL
          const url = URL.createObjectURL(file);
          addImageUrl(url);
        }
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        if (files[i].type.startsWith('image/')) {
          const url = URL.createObjectURL(files[i]);
          addImageUrl(url);
        }
      }
    }
  };

  const updateAllocationPercentage = (marketplace: string, percentage: number) => {
    setListingData(prev => ({
      ...prev,
      allocationPercentages: {
        ...prev.allocationPercentages,
        [marketplace]: percentage
      }
    }));
  };

  const handleSave = () => {
    // Here you would implement the save logic based on updateScope
    console.log('Saving with scope:', updateScope);
    console.log('Data:', listingData);
    
    if (updateScope === 'global') {
      // Update all regions and marketplaces
      console.log('Updating globally - all regions and marketplaces affected');
    } else if (updateScope === 'region') {
      // Update all marketplaces in the current region
      console.log('Updating region:', selectedRegion);
    } else {
      // Update only the selected marketplace
      console.log('Updating marketplace:', selectedMarketplace);
    }
    
    // Show success message and go back
    onBack();
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading product data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Inventory
            </Button>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold">Edit Listing</h1>
              <Badge variant="outline">{selectedRegion.toUpperCase()}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={updateScope} onValueChange={(value: 'marketplace' | 'region' | 'global') => setUpdateScope(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="marketplace">
                  <div className="flex items-center gap-2">
                    <Store className="h-4 w-4" />
                    Update Marketplace Only
                  </div>
                </SelectItem>
                <SelectItem value="region">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Update Region
                  </div>
                </SelectItem>
                <SelectItem value="global">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Update Globally
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            
            {updateScope === 'marketplace' && (
              <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Marketplace" />
                </SelectTrigger>
                <SelectContent>
                  {MARKETPLACES.map(marketplace => (
                    <SelectItem key={marketplace} value={marketplace}>
                      {marketplace}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content */}
          <div className="col-span-8 overflow-y-auto max-h-[calc(100vh-200px)]">
            <Tabs defaultValue="basic" className="space-y-6">
              <TabsList>
                <TabsTrigger value="basic">Basic Information</TabsTrigger>
                <TabsTrigger value="images">Images</TabsTrigger>
                <TabsTrigger value="skus">SKU Management</TabsTrigger>
                <TabsTrigger value="allocation">Inventory Allocation</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Product Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Product Title</Label>
                        <Input
                          id="title"
                          value={listingData.title}
                          onChange={(e) => setListingData(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          rows={4}
                          value={listingData.description}
                          onChange={(e) => setListingData(prev => ({ ...prev, description: e.target.value }))}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="brand">Brand</Label>
                          <Input
                            id="brand"
                            value={listingData.brand}
                            onChange={(e) => setListingData(prev => ({ ...prev, brand: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="manufacturer">Manufacturer</Label>
                          <Input
                            id="manufacturer"
                            value={listingData.manufacturer || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, manufacturer: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Category & Classification */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Category & Classification</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Input
                            id="category"
                            value={listingData.category}
                            onChange={(e) => setListingData(prev => ({ ...prev, category: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="subcategory">Subcategory</Label>
                          <Input
                            id="subcategory"
                            value={listingData.subcategory}
                            onChange={(e) => setListingData(prev => ({ ...prev, subcategory: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="condition">Condition</Label>
                          <Select 
                            value={listingData.condition} 
                            onValueChange={(value) => setListingData(prev => ({ ...prev, condition: value }))}
                          >
                            <SelectTrigger id="condition">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="New">New</SelectItem>
                              <SelectItem value="Used">Used</SelectItem>
                              <SelectItem value="Refurbished">Refurbished</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="color">Color</Label>
                          <Input
                            id="color"
                            value={listingData.color || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, color: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="size">Size</Label>
                          <Input
                            id="size"
                            value={listingData.size || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, size: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="material">Material</Label>
                        <Input
                          id="material"
                          value={listingData.material || ''}
                          onChange={(e) => setListingData(prev => ({ ...prev, material: e.target.value }))}
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Identifiers */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Product Identifiers</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="upc">UPC</Label>
                          <Input
                            id="upc"
                            value={listingData.upc || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, upc: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="ean">EAN</Label>
                          <Input
                            id="ean"
                            value={listingData.ean || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, ean: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="asin">ASIN</Label>
                          <Input
                            id="asin"
                            value={listingData.asin || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, asin: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="isbn">ISBN</Label>
                          <Input
                            id="isbn"
                            value={listingData.isbn || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, isbn: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="manufacturerPartNumber">Manufacturer Part Number</Label>
                          <Input
                            id="manufacturerPartNumber"
                            value={listingData.manufacturerPartNumber || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, manufacturerPartNumber: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="modelNumber">Model Number</Label>
                          <Input
                            id="modelNumber"
                            value={listingData.modelNumber || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, modelNumber: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Physical Attributes */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Physical Attributes</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="weight">Weight</Label>
                          <div className="flex gap-2">
                            <Input
                              id="weight"
                              type="number"
                              step="0.01"
                              value={listingData.weight || ''}
                              onChange={(e) => setListingData(prev => ({ ...prev, weight: parseFloat(e.target.value) || undefined }))}
                              className="flex-1"
                            />
                            <Select 
                              value={listingData.weightUnit || 'lbs'} 
                              onValueChange={(value) => setListingData(prev => ({ ...prev, weightUnit: value }))}
                            >
                              <SelectTrigger className="w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="lbs">lbs</SelectItem>
                                <SelectItem value="kg">kg</SelectItem>
                                <SelectItem value="oz">oz</SelectItem>
                                <SelectItem value="g">g</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label>Dimensions</Label>
                        <div className="grid grid-cols-4 gap-2">
                          <Input
                            placeholder="Length"
                            type="number"
                            step="0.01"
                            value={listingData.dimensions?.length || ''}
                            onChange={(e) => setListingData(prev => ({ 
                              ...prev, 
                              dimensions: { 
                                ...prev.dimensions, 
                                length: parseFloat(e.target.value) || undefined 
                              } 
                            }))}
                          />
                          <Input
                            placeholder="Width"
                            type="number"
                            step="0.01"
                            value={listingData.dimensions?.width || ''}
                            onChange={(e) => setListingData(prev => ({ 
                              ...prev, 
                              dimensions: { 
                                ...prev.dimensions, 
                                width: parseFloat(e.target.value) || undefined 
                              } 
                            }))}
                          />
                          <Input
                            placeholder="Height"
                            type="number"
                            step="0.01"
                            value={listingData.dimensions?.height || ''}
                            onChange={(e) => setListingData(prev => ({ 
                              ...prev, 
                              dimensions: { 
                                ...prev.dimensions, 
                                height: parseFloat(e.target.value) || undefined 
                              } 
                            }))}
                          />
                          <Select 
                            value={listingData.dimensions?.unit || 'in'} 
                            onValueChange={(value) => setListingData(prev => ({ 
                              ...prev, 
                              dimensions: { 
                                ...prev.dimensions, 
                                unit: value 
                              } 
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in">in</SelectItem>
                              <SelectItem value="cm">cm</SelectItem>
                              <SelectItem value="ft">ft</SelectItem>
                              <SelectItem value="m">m</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Pricing & Inventory */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Pricing & Inventory</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="price">Current Price ($)</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            value={listingData.price}
                            onChange={(e) => setListingData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="quantity">Quantity</Label>
                          <Input
                            id="quantity"
                            type="number"
                            value={listingData.quantity}
                            onChange={(e) => setListingData(prev => ({ ...prev, quantity: parseInt(e.target.value) }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="cogs">Cost of Goods Sold (COGS) ($)</Label>
                          <Input
                            id="cogs"
                            type="number"
                            step="0.01"
                            value={listingData.cogs || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, cogs: parseFloat(e.target.value) || undefined }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="msrp">MSRP ($)</Label>
                          <Input
                            id="msrp"
                            type="number"
                            step="0.01"
                            value={listingData.msrp || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, msrp: parseFloat(e.target.value) || undefined }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="listPrice">List Price ($)</Label>
                          <Input
                            id="listPrice"
                            type="number"
                            step="0.01"
                            value={listingData.listPrice || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, listPrice: parseFloat(e.target.value) || undefined }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="salePrice">Sale Price ($)</Label>
                          <Input
                            id="salePrice"
                            type="number"
                            step="0.01"
                            value={listingData.salePrice || ''}
                            onChange={(e) => setListingData(prev => ({ ...prev, salePrice: parseFloat(e.target.value) || undefined }))}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="minAdvertisedPrice">Minimum Advertised Price (MAP) ($)</Label>
                        <Input
                          id="minAdvertisedPrice"
                          type="number"
                          step="0.01"
                          value={listingData.minAdvertisedPrice || ''}
                          onChange={(e) => setListingData(prev => ({ ...prev, minAdvertisedPrice: parseFloat(e.target.value) || undefined }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Bullet Points</CardTitle>
                      <Button variant="outline" size="sm" onClick={addBulletPoint}>
                        <Plus className="mr-2 h-4 w-4 text-green-600" />
                        Add Bullet Point
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {listingData.bulletPoints.map((bullet, index) => (
                      <div key={bullet.id} className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground w-6">•</span>
                        <Input
                          value={bullet.text}
                          onChange={(e) => updateBulletPoint(bullet.id, e.target.value)}
                          placeholder={`Bullet point ${index + 1}`}
                        />
                        {listingData.bulletPoints.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeBulletPoint(bullet.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="images" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Product Images</CardTitle>
                      <Dialog open={uploadDialog} onOpenChange={setUploadDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Images
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Product Images</DialogTitle>
                            <DialogDescription>
                              Choose how you'd like to add images to your listing
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <Button
                                variant="outline"
                                className="h-20 flex-col"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                <Upload className="h-6 w-6 mb-2" />
                                Computer Upload
                              </Button>
                              <div className="space-y-2">
                                <Label htmlFor="imageUrl">Image URL</Label>
                                <div className="flex gap-2">
                                  <Input
                                    id="imageUrl"
                                    placeholder="https://example.com/image.jpg"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                  />
                                  <Button
                                    variant="outline"
                                    onClick={() => {
                                      addImageUrl(imageUrl);
                                      setImageUrl('');
                                    }}
                                    disabled={!imageUrl.trim()}
                                  >
                                    Add
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <Button variant="outline" className="h-20 flex-col">
                                <FolderOpen className="h-6 w-6 mb-2" />
                                Dropbox
                              </Button>
                              <Button variant="outline" className="h-20 flex-col">
                                <Cloud className="h-6 w-6 mb-2" />
                                Google Drive
                              </Button>
                            </div>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {listingData.images.length === 0 ? (
                      <div 
                        className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                      >
                        <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground mb-2">Drag and drop images here, or click to upload</p>
                        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                          Choose Files
                        </Button>
                      </div>
                    ) : (
                      <div 
                        className="grid grid-cols-3 gap-4"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                      >
                        {listingData.images.map((image, index) => (
                          <div key={index} className="relative group">
                            <ImageWithFallback
                              src={image}
                              alt={`Product image ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border"
                            />
                            <Button
                              variant="destructive"
                              size="sm"
                              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => removeImage(index)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            {index === 0 && (
                              <Badge className="absolute bottom-2 left-2" variant="secondary">
                                Main
                              </Badge>
                            )}
                          </div>
                        ))}
                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 flex items-center justify-center">
                          <Button 
                            variant="ghost" 
                            className="h-full w-full flex-col"
                            onClick={() => setUploadDialog(true)}
                          >
                            <Plus className="h-6 w-6 mb-2" />
                            Add More
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="skus" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>SKU Hierarchy (6 Levels)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="globalSku">1. Global SKU</Label>
                        <Input
                          id="globalSku"
                          value={listingData.globalSku}
                          onChange={(e) => setListingData(prev => ({ ...prev, globalSku: e.target.value }))}
                          placeholder="GLB-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="regionalSku">2. Regional SKU</Label>
                        <Input
                          id="regionalSku"
                          value={listingData.regionalSku}
                          onChange={(e) => setListingData(prev => ({ ...prev, regionalSku: e.target.value }))}
                          placeholder="US-001"
                        />
                      </div>
                      <div>
                        <Label htmlFor="mfsku">3. MFSKU (Multi-fulfillment SKU)</Label>
                        <Input
                          id="mfsku"
                          value={listingData.mfsku}
                          onChange={(e) => setListingData(prev => ({ ...prev, mfsku: e.target.value }))}
                          placeholder="MF-001-BUNDLE"
                        />
                        <p className="text-xs text-muted-foreground mt-1">For bundles and different pack sizes</p>
                      </div>
                      <div>
                        <Label htmlFor="marketplace">4. Marketplace</Label>
                        <Select
                          value={listingData.marketplace}
                          onValueChange={(value) => setListingData(prev => ({ ...prev, marketplace: value }))}
                        >
                          <SelectTrigger id="marketplace">
                            <SelectValue placeholder="Select marketplace" />
                          </SelectTrigger>
                          <SelectContent>
                            {MARKETPLACES.map((mp) => (
                              <SelectItem key={mp} value={mp}>
                                {mp}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="marketplaceIdentifier">5. Marketplace Identifier</Label>
                        <Input
                          id="marketplaceIdentifier"
                          value={listingData.marketplaceIdentifier}
                          onChange={(e) => setListingData(prev => ({ ...prev, marketplaceIdentifier: e.target.value }))}
                          placeholder="ASIN / Item ID / etc."
                        />
                        <p className="text-xs text-muted-foreground mt-1">ASIN (Amazon), Item ID (eBay/Walmart), etc.</p>
                      </div>
                      <div>
                        <Label htmlFor="individualSku">6. Individual SKU</Label>
                        <Input
                          id="individualSku"
                          value={listingData.individualSku}
                          onChange={(e) => setListingData(prev => ({ ...prev, individualSku: e.target.value }))}
                          placeholder="FBA-AMZ-001"
                        />
                        <p className="text-xs text-muted-foreground mt-1">FBA / FBM / WFS per identifier</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="allocation" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Inventory Allocation Percentages</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Set automatic allocation percentages for incoming inventory across marketplaces
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(listingData.allocationPercentages).map(([marketplace, percentage]) => (
                      <div key={marketplace} className="flex items-center gap-4">
                        <Label className="w-20">{marketplace}</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={percentage}
                          onChange={(e) => updateAllocationPercentage(marketplace, parseInt(e.target.value))}
                          className="w-20"
                        />
                        <span className="text-sm text-muted-foreground">%</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t">
                      <p className="text-sm text-muted-foreground">
                        Total: {Object.values(listingData.allocationPercentages).reduce((a, b) => a + b, 0)}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Update Scope
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  {updateScope === 'global' && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-md">
                      <p className="font-medium text-blue-900 dark:text-blue-100">Global Update</p>
                      <p className="text-blue-700 dark:text-blue-300">
                        Changes will affect all regions and marketplaces
                      </p>
                    </div>
                  )}
                  {updateScope === 'region' && (
                    <div className="p-3 bg-green-50 dark:bg-green-950 rounded-md">
                      <p className="font-medium text-green-900 dark:text-green-100">Region Update</p>
                      <p className="text-green-700 dark:text-green-300">
                        Changes will affect all marketplaces in {selectedRegion}
                      </p>
                    </div>
                  )}
                  {updateScope === 'marketplace' && (
                    <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-md">
                      <p className="font-medium text-orange-900 dark:text-orange-100">Marketplace Update</p>
                      <p className="text-orange-700 dark:text-orange-300">
                        Changes will only affect {selectedMarketplace || 'selected marketplace'}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Analytics
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Package className="mr-2 h-4 w-4" />
                  Inventory History
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Settings className="mr-2 h-4 w-4" />
                  Advanced Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}