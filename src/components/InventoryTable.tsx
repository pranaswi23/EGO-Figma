import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { MoreHorizontal, Eye, Edit, Trash2, Package, TrendingUp, TrendingDown } from "lucide-react";

interface InventoryItem {
  id: string;
  image: string;
  title: string;
  sku: string;
  condition: string;
  status: 'Available' | 'Out of stock' | 'Suppressed' | 'Reserved';
  quantity: number;
  sales: number;
  price: number;
  shippingCost: number;
  estimatedFees: number;
  performance: 'good' | 'poor' | 'neutral';
  region: string;
}

interface InventoryTableProps {
  selectedRegion: string;
}

const mockItems: InventoryItem[] = [
  // Global/US items
  {
    id: "1",
    image: "https://images.unsplash.com/photo-1674027392842-29f8354e236c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXRhaWwlMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTkzMDYzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "65\" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice",
    sku: "SAMSQ65-4K",
    condition: "New",
    status: "Available",
    quantity: 5,
    sales: 23,
    price: 799.99,
    shippingCost: 0,
    estimatedFees: 119.99,
    performance: 'good',
    region: 'global'
  },
  {
    id: "2", 
    image: "https://images.unsplash.com/photo-1645684084216-b52ba9e12aaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMGdhZGdldHN8ZW58MXx8fHwxNzU5MzM0OTk5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Wireless Bluetooth Headphones Premium Sound Quality",
    sku: "WBH-PREM-001",
    condition: "New",
    status: "Available", 
    quantity: 12,
    sales: 45,
    price: 199.99,
    shippingCost: 9.99,
    estimatedFees: 29.99,
    performance: 'good',
    region: 'global'
  },
  {
    id: "3",
    image: "https://images.unsplash.com/photo-1707715156900-3a7f6ae5c01a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxyZXRhaWwlMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTkzMDYzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Smart Home Security Camera System WiFi Indoor/Outdoor",
    sku: "SHSC-WIFI-HD",
    condition: "Refurbished",
    status: "Out of stock",
    quantity: 0,
    sales: 8,
    price: 149.99,
    shippingCost: 12.99,
    estimatedFees: 22.49,
    performance: 'poor',
    region: 'global'
  },
  // US-specific items
  {
    id: "4",
    image: "https://images.unsplash.com/photo-1674027392842-29f8354e236c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXRhaWwlMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTkzMDYzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "iPhone 15 Pro Max 256GB Space Black - US Model",
    sku: "IPHONE15-256-US",
    condition: "New",
    status: "Available",
    quantity: 25,
    sales: 67,
    price: 1199.99,
    shippingCost: 0,
    estimatedFees: 179.99,
    performance: 'good',
    region: 'us'
  },
  {
    id: "5",
    image: "https://images.unsplash.com/photo-1645684084216-b52ba9e12aaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMGdhZGdldHN8ZW58MXx8fHwxNzU5MzM0OTk5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Nike Air Force 1 '07 White Sneakers - US Exclusive",
    sku: "NIKE-AF1-US",
    condition: "New",
    status: "Available",
    quantity: 15,
    sales: 34,
    price: 110.00,
    shippingCost: 7.99,
    estimatedFees: 16.50,
    performance: 'good',
    region: 'us'
  },
  // Canada-specific items
  {
    id: "6",
    image: "https://images.unsplash.com/photo-1626572984283-bad747be3144?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYW5hZGlhbiUyMHByb2R1Y3RzfGVufDF8fHx8MTc1OTM0MTY5NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Canadian Maple Syrup Premium Grade A - 500ml",
    sku: "MAPLE-SYRUP-CA",
    condition: "New",
    status: "Available",
    quantity: 50,
    sales: 89,
    price: 24.99,
    shippingCost: 5.99,
    estimatedFees: 3.75,
    performance: 'good',
    region: 'canada'
  },
  {
    id: "7",
    image: "https://images.unsplash.com/photo-1626572984283-bad747be3144?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYW5hZGlhbiUyMHByb2R1Y3RzfGVufDF8fHx8MTc1OTM0MTY5NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Winter Parka Jacket - Canadian Weather Rated",
    sku: "PARKA-WINTER-CA",
    condition: "New",
    status: "Available",
    quantity: 8,
    sales: 12,
    price: 189.99,
    shippingCost: 12.99,
    estimatedFees: 28.50,
    performance: 'neutral',
    region: 'canada'
  },
  // Japan-specific items
  {
    id: "8",
    image: "https://images.unsplash.com/photo-1574901200090-ca061722bdb9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqYXBhbmVzZSUyMGVsZWN0cm9uaWNzfGVufDF8fHx8MTc1OTM0MTY5Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Sony PlayStation 5 Console - Japan Import",
    sku: "PS5-CONSOLE-JP",
    condition: "New",
    status: "Available",
    quantity: 3,
    sales: 15,
    price: 499.99,
    shippingCost: 25.00,
    estimatedFees: 75.00,
    performance: 'good',
    region: 'japan'
  },
  {
    id: "9",
    image: "https://images.unsplash.com/photo-1574901200090-ca061722bdb9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxqYXBhbmVzZSUyMGVsZWN0cm9uaWNzfGVufDF8fHx8MTc1OTM0MTY5Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Nintendo Switch OLED - Japan Exclusive Color",
    sku: "NSW-OLED-JP",
    condition: "New",
    status: "Available",
    quantity: 7,
    sales: 23,
    price: 349.99,
    shippingCost: 18.00,
    estimatedFees: 52.50,
    performance: 'good',
    region: 'japan'
  },
  // UK & EU items
  {
    id: "10",
    image: "https://images.unsplash.com/photo-1563717042882-c452c3b484f9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1ayUyMHByb2R1Y3RzJTIwZ29vZHN8ZW58MXx8fHwxNzU5MzQxNjk4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "British Tea Collection Premium Earl Grey - 100 Bags",
    sku: "TEA-EARL-UK",
    condition: "New",
    status: "Available",
    quantity: 75,
    sales: 156,
    price: 15.99,
    shippingCost: 4.99,
    estimatedFees: 2.40,
    performance: 'good',
    region: 'uk-eu'
  },
  {
    id: "11",
    image: "https://images.unsplash.com/photo-1563717042882-c452c3b484f9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1ayUyMHByb2R1Y3RzJTIwZ29vZHN8ZW58MXx8fHwxNzU5MzQxNjk4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    title: "Burberry Classic Trench Coat - EU Size Chart",
    sku: "BURBERRY-TRENCH-EU",
    condition: "New",
    status: "Available",
    quantity: 2,
    sales: 5,
    price: 1890.00,
    shippingCost: 0,
    estimatedFees: 283.50,
    performance: 'neutral',
    region: 'uk-eu'
  }
];

export function InventoryTable({ selectedRegion }: InventoryTableProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("title");

  // Filter items based on selected region
  const regionFilteredItems = selectedRegion === "global" 
    ? mockItems.filter(item => item.region === "global")
    : mockItems.filter(item => item.region === selectedRegion || item.region === "global");

  const handleSelectAll = (checked: boolean) => {
    setSelectedItems(checked ? regionFilteredItems.map(item => item.id) : []);
  };

  const handleSelectItem = (itemId: string, checked: boolean) => {
    setSelectedItems(prev => 
      checked 
        ? [...prev, itemId]
        : prev.filter(id => id !== itemId)
    );
  };

  const filteredItems = regionFilteredItems.filter(item => 
    statusFilter === "all" || item.status.toLowerCase() === statusFilter
  );

  // Reset selected items when region changes
  useEffect(() => {
    setSelectedItems([]);
  }, [selectedRegion]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Available': return 'default';
      case 'Out of stock': return 'destructive';
      case 'Suppressed': return 'secondary';
      case 'Reserved': return 'outline';
      default: return 'default';
    }
  };

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'good': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'poor': return <TrendingDown className="h-4 w-4 text-red-500" />;
      default: return <TrendingUp className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Bulk Actions and Filters */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={selectedItems.length === 0}>
                Complete action ({selectedItems.length} selected)
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <Package className="mr-2 h-4 w-4" />
                Update Inventory
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Listings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Items
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="out of stock">Out of Stock</SelectItem>
              <SelectItem value="suppressed">Suppressed</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="quantity">Quantity</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="performance">Performance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline">Add a Listing</Button>
          <Button>Add a Product</Button>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-4 text-left">
                  <Checkbox 
                    checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 text-left">Listing details</th>
                <th className="p-4 text-left">Product details</th>
                <th className="p-4 text-left">Performance</th>
                <th className="p-4 text-left">Inventory</th>
                <th className="p-4 text-left">Price and shipping cost</th>
                <th className="p-4 text-left">Estimated fees</th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id} className="border-b hover:bg-muted/30">
                  <td className="p-4">
                    <Checkbox 
                      checked={selectedItems.includes(item.id)}
                      onCheckedChange={(checked) => handleSelectItem(item.id, checked as boolean)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback 
                        src={item.image} 
                        alt={item.title}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div>
                        <p className="max-w-xs truncate">{item.title}</p>
                        <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>{item.condition}</p>
                      <Badge variant={getStatusBadgeVariant(item.status)} className="mt-1">
                        {item.status}
                      </Badge>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getPerformanceIcon(item.performance)}
                      <span>{item.sales} sales</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>{item.quantity} available</p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity > 5 ? 'In stock' : item.quantity === 0 ? 'Out of stock' : 'Low stock'}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p>${item.price.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.shippingCost === 0 ? 'Free shipping' : `+$${item.shippingCost.toFixed(2)} shipping`}
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <p>${item.estimatedFees.toFixed(2)}</p>
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Listing
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Package className="mr-2 h-4 w-4" />
                          Update Inventory
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No items found matching the current filters.
        </div>
      )}
    </div>
  );
}