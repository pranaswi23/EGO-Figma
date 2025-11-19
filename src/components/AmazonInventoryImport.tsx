import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";
import { ScrollArea } from "./ui/scroll-area";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import {
  Download, CheckCircle, AlertTriangle, Package, RefreshCw,
  Filter, Search, ShoppingCart, Info, Zap, Database, ArrowRight, Globe
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface AmazonProduct {
  asin: string;
  sku: string;
  fnsku?: string;
  title: string;
  condition: string;
  price?: number;
  quantity: number;
  availableQuantity?: number;
  reservedQuantity?: number;
  inboundQuantity?: number;
  fulfillmentChannel: 'FBA' | 'FBM';
  imageUrl?: string;
  category?: string;
  listingStatus: 'Active' | 'Inactive' | 'Incomplete';
}

interface AmazonInventoryImportProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connectedAccounts: Array<{
    id: string;
    marketplace: string;
    accountName: string;
    sellerName: string;
    connectionType: string;
  }>;
  onImportComplete: (products: any[]) => void;
}

export default function AmazonInventoryImport({
  open,
  onOpenChange,
  connectedAccounts,
  onImportComplete
}: AmazonInventoryImportProps) {
  const [step, setStep] = useState<'select-account' | 'fetching' | 'preview' | 'importing' | 'complete'>('select-account');
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('north-america');
  const [fetchedProducts, setFetchedProducts] = useState<AmazonProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);
  const [importStats, setImportStats] = useState({ 
    total: 0, 
    success: 0, 
    failed: 0,
    created: 0,
    updated: 0,
    skipped: 0
  });
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterFulfillment, setFilterFulfillment] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get Amazon accounts only - if none, create a demo account for testing
  let amazonAccounts = connectedAccounts.filter(acc => acc.marketplace === 'Amazon');
  
  // Add demo account if no real accounts exist
  if (amazonAccounts.length === 0) {
    amazonAccounts = [{
      id: 'demo_amazon_account',
      marketplace: 'Amazon',
      accountName: 'Demo Amazon Account',
      sellerName: 'Demo Seller (SP-API Not Configured)',
      connectionType: 'manual'
    }];
  }

  // Mock Amazon SP-API data - simulates real Amazon inventory
  const mockAmazonInventory: AmazonProduct[] = [
    {
      asin: 'B08N5WRWNW',
      sku: 'ECHO-DOT-4-BLK',
      title: 'Echo Dot (4th Gen) | Smart speaker with Alexa | Charcoal',
      condition: 'New',
      price: 49.99,
      quantity: 847,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=400'
    },
    {
      asin: 'B09B8RRQTY',
      sku: 'FIRE-TV-STICK-4K',
      title: 'Fire TV Stick 4K Max streaming device, Wi-Fi 6, Alexa Voice Remote',
      condition: 'New',
      price: 54.99,
      quantity: 1245,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400'
    },
    {
      asin: 'B0BSHF7WHW',
      sku: 'KINDLE-PW-11-BLK',
      title: 'Kindle Paperwhite (16 GB) – Now with a 6.8" display and adjustable warm light',
      condition: 'New',
      price: 139.99,
      quantity: 623,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1592853611307-fea750fdbe1d?w=400'
    },
    {
      asin: 'B09HS5KMMZ',
      sku: 'WLSS-EARBUDS-PRO',
      title: 'Wireless Earbuds, Bluetooth 5.3 Headphones In Ear with 4 ENC Mic',
      condition: 'New',
      price: 29.99,
      quantity: 2841,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400'
    },
    {
      asin: 'B08L5VMP2P',
      sku: 'USB-C-CBL-6FT-2PK',
      title: 'USB C Cable, [2-Pack 6ft] Nylon Braided Fast Charging Cord',
      condition: 'New',
      price: 12.99,
      quantity: 5624,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=400'
    },
    {
      asin: 'B09K76VB9L',
      sku: 'PHN-HLDR-CAR-MNT',
      title: 'Phone Holder for Car, [Military-Grade] Car Phone Mount Dashboard',
      condition: 'New',
      price: 19.99,
      quantity: 1832,
      fulfillmentChannel: 'FBM',
      category: 'Automotive',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1601524909162-ae8725290836?w=400'
    },
    {
      asin: 'B0B7QNXM7V',
      sku: 'YOGA-MAT-6MM-PRP',
      title: 'Yoga Mat, Premium 6mm Thick Exercise Mat with Carrying Strap',
      condition: 'New',
      price: 24.99,
      quantity: 432,
      fulfillmentChannel: 'FBM',
      category: 'Sports & Outdoors',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400'
    },
    {
      asin: 'B09JQST463',
      sku: 'LED-STRIP-16FT-RGB',
      title: 'LED Strip Lights 16.4ft, RGB Color Changing Light Strips with Remote',
      condition: 'New',
      price: 16.99,
      quantity: 3241,
      fulfillmentChannel: 'FBA',
      category: 'Home & Kitchen',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1621951753910-2d0a309ef4f0?w=400'
    },
    {
      asin: 'B08XYJ894D',
      sku: 'BACKPACK-LPTOP-17',
      title: 'Laptop Backpack, Travel Backpack for Men Women with USB Charging Port',
      condition: 'New',
      price: 34.99,
      quantity: 0,
      fulfillmentChannel: 'FBA',
      category: 'Luggage',
      listingStatus: 'Inactive',
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'
    },
    {
      asin: 'B0BW7M2XQZ',
      sku: 'WATER-BTTLE-32OZ-BL',
      title: 'Water Bottle with Straw, 32oz Motivational Water Bottle with Time Marker',
      condition: 'New',
      price: 18.99,
      quantity: 1547,
      fulfillmentChannel: 'FBA',
      category: 'Sports & Outdoors',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'
    },
    {
      asin: 'B09NPXG7F3',
      sku: 'SCRN-PRTCTR-IPH14',
      title: 'Screen Protector for iPhone 14 / iPhone 13, [3-Pack] Tempered Glass',
      condition: 'New',
      price: 7.99,
      quantity: 8432,
      fulfillmentChannel: 'FBA',
      category: 'Cell Phones & Accessories',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400'
    },
    {
      asin: 'B08HLTHSJM',
      sku: 'BT-SPKR-WTPROOF-BLK',
      title: 'Bluetooth Speaker, IPX7 Waterproof Portable Wireless Speaker',
      condition: 'New',
      price: 39.99,
      quantity: 672,
      fulfillmentChannel: 'FBA',
      category: 'Electronics',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'
    },
    {
      asin: 'B0BVYY8MNK',
      sku: 'DESK-LAMP-LED-WHT',
      title: 'LED Desk Lamp, Eye-Caring Table Lamp with USB Charging Port',
      condition: 'New',
      price: 27.99,
      quantity: 234,
      fulfillmentChannel: 'FBM',
      category: 'Home & Kitchen',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=400'
    },
    {
      asin: 'B09M3SZQFG',
      sku: 'GMG-MOUSE-RGB-WRL',
      title: 'Gaming Mouse Wireless, Rechargeable RGB Gaming Mice with 6 DPI',
      condition: 'New',
      price: 22.99,
      quantity: 1456,
      fulfillmentChannel: 'FBA',
      category: 'Computers',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'
    },
    {
      asin: 'B0B3VR8JC7',
      sku: 'AIR-PURIFIER-HM-WHT',
      title: 'Air Purifier for Home, HEPA Filter Air Cleaner for Large Room',
      condition: 'New',
      price: 89.99,
      quantity: 156,
      fulfillmentChannel: 'FBM',
      category: 'Home & Kitchen',
      listingStatus: 'Active',
      imageUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400'
    }
  ];

  const handleFetchInventory = async () => {
    if (!selectedAccount) {
      toast.error('Please select an Amazon account');
      return;
    }

    setStep('fetching');
    setProgress(0);

    toast.loading('Connecting to Amazon SP-API...', { id: 'fetch' });
    
    try {
      // Import Supabase credentials
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      console.log('Fetching from:', `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/inventory/${selectedAccount}`);
      
      setProgress(30);
      
      // Call backend to get REAL Amazon inventory
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/inventory/${selectedAccount}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      setProgress(70);
      
      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`Failed to fetch inventory: ${response.statusText} - ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Received data:', data);
      
      setProgress(100);
      
      if (data.products && data.products.length > 0) {
        // Got REAL data from Amazon!
        setFetchedProducts(data.products);
        setSelectedProducts(new Set(data.products.map((p: any) => p.sku)));
        toast.success(`✅ Found ${data.products.length} products from your Amazon account!`, { id: 'fetch' });
      } else {
        // No products or demo mode - fall back to mock data
        console.log('No products from Amazon, using demo data');
        setFetchedProducts(mockAmazonInventory);
        setSelectedProducts(new Set(mockAmazonInventory.map(p => p.sku)));
        toast.warning('Using demo data. Configure SP-API credentials to see real products.', { id: 'fetch' });
      }
      
      setStep('preview');
      
    } catch (error) {
      console.error('Amazon import error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Full error details:', errorMessage);
      
      toast.error(`Failed to fetch from Amazon: ${errorMessage}. Using demo data.`, { id: 'fetch' });
      
      // Fallback to demo data on error
      setFetchedProducts(mockAmazonInventory);
      setSelectedProducts(new Set(mockAmazonInventory.map(p => p.sku)));
      setStep('preview');
    }
  };

  const handleImport = async () => {
    if (selectedProducts.size === 0) {
      toast.error('Please select at least one product to import');
      return;
    }

    setStep('importing');
    setProgress(0);
    setImportStats({ total: selectedProducts.size, success: 0, failed: 0 });

    const productsToImport = fetchedProducts.filter(p => selectedProducts.has(p.sku));
    
    toast.loading(`Importing ${productsToImport.length} products to database...`, { id: 'import' });

    try {
      // Import Supabase credentials
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      setProgress(20);

      // Convert to Epic Global format with region assignment
      const formattedProducts = productsToImport.map(product => ({
        sku: product.sku,
        asin: product.asin,
        fnsku: product.fnsku || undefined,
        title: product.title,
        brand: 'Imported from Amazon',
        category: product.category || 'General',
        price: product.price,
        cost: product.price * 0.6, // Estimate 40% margin
        quantity: product.quantity,
        availableQuantity: product.quantity,
        reservedQuantity: 0,
        inboundQuantity: 0,
        location: product.fulfillmentChannel === 'FBA' ? 'Amazon FBA' : 'Merchant',
        region: selectedRegion, // ✅ Assign selected region
        fulfillmentChannel: product.fulfillmentChannel,
        condition: product.condition,
        status: product.listingStatus === 'Active' ? 'Active' : 'Inactive',
        imageUrl: product.imageUrl,
        marketplace: 'Amazon',
        importSource: 'Amazon SP-API Import'
      }));

      setProgress(40);

      // Call backend to save products with deduplication
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/amazon/import`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            products: formattedProducts,
            accountId: selectedAccount
          })
        }
      );

      setProgress(80);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to import products');
      }

      const result = await response.json();
      
      setProgress(100);
      
      console.log('Import results:', result);

      // Update stats based on backend response
      setImportStats({
        total: result.results.total,
        success: result.results.created + result.results.updated,
        failed: result.results.failed + result.results.skipped
      });

      // Show detailed results
      if (result.results.created > 0 || result.results.updated > 0) {
        toast.success(
          `✅ Import complete! ${result.results.created} new products, ${result.results.updated} updated`,
          { id: 'import', duration: 5000 }
        );
      } else {
        toast.warning(
          `Import complete: ${result.results.skipped} skipped, ${result.results.failed} failed`,
          { id: 'import', duration: 5000 }
        );
      }

      setStep('complete');
      
      // Pass the formatted products to parent for UI refresh
      onImportComplete(formattedProducts);

    } catch (error) {
      console.error('Import error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Import failed: ${errorMessage}`, { id: 'import' });
      setImportStats(prev => ({ ...prev, failed: prev.total - prev.success }));
    }
  };

  const toggleProduct = (sku: string) => {
    const newSet = new Set(selectedProducts);
    if (newSet.has(sku)) {
      newSet.delete(sku);
    } else {
      newSet.add(sku);
    }
    setSelectedProducts(newSet);
  };

  const toggleAll = () => {
    if (selectedProducts.size === filteredProducts.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(filteredProducts.map(p => p.sku)));
    }
  };

  // Filter products
  const filteredProducts = fetchedProducts.filter(product => {
    const matchesSearch = searchQuery === '' || 
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.asin.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || product.listingStatus === filterStatus;
    const matchesFulfillment = filterFulfillment === 'all' || product.fulfillmentChannel === filterFulfillment;
    
    return matchesSearch && matchesStatus && matchesFulfillment;
  });

  const resetAndClose = () => {
    setStep('select-account');
    setSelectedAccount('');
    setSelectedRegion('north-america');
    setFetchedProducts([]);
    setSelectedProducts(new Set());
    setProgress(0);
    setImportStats({ total: 0, success: 0, failed: 0 });
    setFilterStatus('all');
    setFilterFulfillment('all');
    setSearchQuery('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Import Inventory from Amazon
          </DialogTitle>
          <DialogDescription>
            Sync your existing Amazon catalog to Epic Global. <strong>Note:</strong> Currently showing demo data until SP-API integration is live.
          </DialogDescription>
        </DialogHeader>

        {/* Demo Data Notice */}
        <Alert className="border-yellow-500 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>Demo Mode:</strong> The products shown are example Amazon inventory data. Once you configure your SP-API credentials in <strong>Marketplace Connections</strong>, real product data will be imported from your Amazon Seller Central account.
          </AlertDescription>
        </Alert>

        {/* Step 1: Select Account */}
        {step === 'select-account' && (
          <div className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Select an Amazon seller account to import inventory from. Make sure the account is connected via OAuth.
              </AlertDescription>
            </Alert>

            {amazonAccounts.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold mb-2">No Amazon Accounts Connected</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Connect an Amazon seller account first to import inventory
                    </p>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                      Go to Marketplace Connections
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="space-y-3">
                  {amazonAccounts.map(account => (
                    <Card
                      key={account.id}
                      className={`cursor-pointer transition-all ${
                        selectedAccount === account.id ? 'border-primary ring-2 ring-primary' : 'hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedAccount(account.id)}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-[#FF9900] rounded flex items-center justify-center text-white">
                              A
                            </div>
                            <div>
                              <div className="font-semibold">{account.accountName}</div>
                              <p className="text-sm text-muted-foreground">{account.sellerName}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {account.connectionType === 'oauth' && (
                              <Badge variant="default" className="bg-green-600">
                                <Zap className="h-3 w-3 mr-1" />
                                OAuth
                              </Badge>
                            )}
                            {selectedAccount === account.id && (
                              <CheckCircle className="h-5 w-5 text-primary" />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleFetchInventory} disabled={!selectedAccount}>
                    <Database className="h-4 w-4 mr-2" />
                    Fetch Inventory
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 2: Fetching */}
        {step === 'fetching' && (
          <div className="space-y-4 py-8">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 mx-auto text-primary animate-spin mb-4" />
              <h3 className="font-semibold mb-2">Fetching your Amazon inventory...</h3>
              <p className="text-sm text-muted-foreground mb-6">
                This may take a minute depending on your catalog size
              </p>
              <Progress value={progress} className="max-w-md mx-auto" />
              <p className="text-xs text-muted-foreground mt-2">{progress}%</p>
            </div>
          </div>
        )}

        {/* Step 3: Preview & Select */}
        {step === 'preview' && (
          <div className="space-y-4">
            <Alert className="border-green-500 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600">
                <strong>Success!</strong> Found {fetchedProducts.length} products. Review and select which items to import.
              </AlertDescription>
            </Alert>

            {/* Region Selection */}
            <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
              <Label className="text-base mb-2 flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Import to Region *
              </Label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="north-america">🇺🇸 North America (US, CA, MX)</SelectItem>
                  <SelectItem value="europe">🇪🇺 Europe (UK, DE, FR, IT, ES)</SelectItem>
                  <SelectItem value="asia">🌏 Asia (JP, CN, SG, IN)</SelectItem>
                  <SelectItem value="oceania">🇦🇺 Oceania (AU, NZ)</SelectItem>
                  <SelectItem value="latin-america">🌎 Latin America (BR, MX, AR)</SelectItem>
                  <SelectItem value="middle-east">🕌 Middle East (UAE, SA, EG)</SelectItem>
                  <SelectItem value="global">🌍 Global</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-2">
                ⚠️ Products will be added to this region in your inventory
              </p>
            </div>

            {/* Filters */}
            <div className="grid gap-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <Label>Search</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by title, SKU, or ASIN..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Fulfillment</Label>
                <Select value={filterFulfillment} onValueChange={setFilterFulfillment}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="FBA">FBA</SelectItem>
                    <SelectItem value="FBM">FBM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Select All */}
            <div className="flex items-center justify-between p-3 bg-muted rounded">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                  onCheckedChange={toggleAll}
                />
                <span className="text-sm">
                  {selectedProducts.size} of {filteredProducts.length} selected
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={toggleAll}>
                {selectedProducts.size === filteredProducts.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>

            {/* Products List */}
            <ScrollArea className="h-[400px] border rounded-lg">
              <div className="space-y-2 p-4">
                {filteredProducts.map(product => (
                  <Card
                    key={product.sku}
                    className={`cursor-pointer transition-all ${
                      selectedProducts.has(product.sku) ? 'border-primary' : ''
                    }`}
                    onClick={() => toggleProduct(product.sku)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <Checkbox
                          checked={selectedProducts.has(product.sku)}
                          onCheckedChange={() => toggleProduct(product.sku)}
                        />
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{product.title}</div>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span>SKU: {product.sku}</span>
                            <span>•</span>
                            <span>ASIN: {product.asin}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant={product.listingStatus === 'Active' ? 'default' : 'secondary'}>
                              {product.listingStatus}
                            </Badge>
                            <Badge variant={product.fulfillmentChannel === 'FBA' ? 'default' : 'outline'}>
                              {product.fulfillmentChannel}
                            </Badge>
                            {product.quantity === 0 && (
                              <Badge variant="destructive">Out of Stock</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">${product.price.toFixed(2)}</div>
                          <div className="text-sm text-muted-foreground">Qty: {product.quantity}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStep('select-account')}>
                Back
              </Button>
              <Button onClick={handleImport} disabled={selectedProducts.size === 0}>
                <ArrowRight className="h-4 w-4 mr-2" />
                Import {selectedProducts.size} Products
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Importing */}
        {step === 'importing' && (
          <div className="space-y-4 py-8">
            <div className="text-center">
              <Package className="h-12 w-12 mx-auto text-primary mb-4" />
              <h3 className="font-semibold mb-2">Importing products...</h3>
              <p className="text-sm text-muted-foreground mb-6">
                {importStats.success} of {importStats.total} products imported
              </p>
              <Progress value={progress} className="max-w-md mx-auto" />
              <p className="text-xs text-muted-foreground mt-2">{Math.round(progress)}%</p>
            </div>
          </div>
        )}

        {/* Step 5: Complete */}
        {step === 'complete' && (
          <div className="space-y-4 py-8">
            <div className="text-center">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-xl mb-2">Import Complete!</h3>
              <p className="text-muted-foreground mb-6">
                {importStats.created > 0 && importStats.updated > 0 
                  ? `Created ${importStats.created} new products and updated ${importStats.updated} existing products`
                  : importStats.created > 0
                  ? `Successfully created ${importStats.created} new products from Amazon`
                  : importStats.updated > 0
                  ? `Updated ${importStats.updated} existing products with latest data`
                  : `Processed ${importStats.total} products from Amazon`}
              </p>
              
              <div className="grid gap-4 md:grid-cols-4 max-w-3xl mx-auto mb-6">
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl font-bold text-green-600">{importStats.created}</div>
                    <div className="text-sm text-muted-foreground">✨ Created</div>
                  </CardContent>
                </Card>
                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl font-bold text-blue-600">{importStats.updated}</div>
                    <div className="text-sm text-muted-foreground">🔄 Updated</div>
                  </CardContent>
                </Card>
                <Card className="border-yellow-200 bg-yellow-50">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl font-bold text-yellow-600">{importStats.skipped}</div>
                    <div className="text-sm text-muted-foreground">⏭️ Skipped</div>
                  </CardContent>
                </Card>
                <Card className="border-red-200 bg-red-50">
                  <CardContent className="pt-6 text-center">
                    <div className="text-3xl font-bold text-red-600">{importStats.failed}</div>
                    <div className="text-sm text-muted-foreground">❌ Failed</div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Deduplication notice */}
              {importStats.updated > 0 && (
                <Alert className="mb-6 max-w-2xl mx-auto border-blue-200 bg-blue-50">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>Smart Deduplication:</strong> {importStats.updated} products already existed and were updated with the latest quantities and prices. No duplicates created!
                  </AlertDescription>
                </Alert>
              )}

              <Alert className="max-w-2xl mx-auto">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Your Amazon products are now in Epic Global. You can view and manage them in the inventory page.
                </AlertDescription>
              </Alert>

              <div className="flex justify-center gap-2 mt-6">
                <Button onClick={resetAndClose}>
                  Done
                </Button>
                <Button variant="outline" onClick={() => {
                  resetAndClose();
                  // Navigate to inventory would happen here
                }}>
                  View Inventory
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
