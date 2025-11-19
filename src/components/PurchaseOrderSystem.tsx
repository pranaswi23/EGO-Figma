import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { ArrowLeft, AlertCircle, Package, Calendar, Building2, FileText } from "lucide-react";
import BrandPOManagement from "./BrandPOManagement";

interface PurchaseOrderSystemProps {
  onBack: () => void;
  initialBrandId?: string;
  reason?: string;
  onNavigate?: (page: string) => void;
  productInfo?: {
    sku: string;
    productName: string;
    reorderQuantity: number;
    currentStock: number;
    reorderPoint: number;
  };
}

interface Brand {
  id: string;
  name: string;
  ein: string;
  totalPOs: number;
  pendingApproval: number;
  approved: number;
  totalValue: number;
  nextPODueDate: string;
  isOverdue: boolean;
  vendor: {
    name: string;
    email: string;
    phone: string;
  };
}

const mockBrands: Brand[] = [
  {
    id: '1',
    name: 'Samsung Electronics',
    ein: '12-3456789',
    totalPOs: 24,
    pendingApproval: 2,
    approved: 20,
    totalValue: 2450000,
    nextPODueDate: '2025-10-24',
    isOverdue: false,
    vendor: {
      name: 'Samsung Global Supply',
      email: 'orders@samsung.com',
      phone: '+82-2-2255-0114'
    }
  },
  {
    id: '2',
    name: 'LG Electronics',
    ein: '98-7654321',
    totalPOs: 18,
    pendingApproval: 1,
    approved: 15,
    totalValue: 1850000,
    nextPODueDate: '2025-10-18',
    isOverdue: true,
    vendor: {
      name: 'LG Supply Chain',
      email: 'procurement@lg.com',
      phone: '+82-2-3777-1114'
    }
  },
  {
    id: '3',
    name: 'Sony Corporation',
    ein: '45-6789012',
    totalPOs: 15,
    pendingApproval: 0,
    approved: 14,
    totalValue: 1200000,
    nextPODueDate: '2025-10-22',
    isOverdue: false,
    vendor: {
      name: 'Sony Global Logistics',
      email: 'orders@sony.com',
      phone: '+81-3-6748-2111'
    }
  },
  {
    id: '4',
    name: 'Panasonic',
    ein: '23-4567890',
    totalPOs: 12,
    pendingApproval: 3,
    approved: 8,
    totalValue: 980000,
    nextPODueDate: '2025-10-20',
    isOverdue: false,
    vendor: {
      name: 'Panasonic Supply Co.',
      email: 'supply@panasonic.com',
      phone: '+81-6-6908-1121'
    }
  },
  {
    id: '5',
    name: 'Canon Inc.',
    ein: '34-5678901',
    totalPOs: 10,
    pendingApproval: 1,
    approved: 9,
    totalValue: 750000,
    nextPODueDate: '2025-10-26',
    isOverdue: false,
    vendor: {
      name: 'Canon Global',
      email: 'orders@canon.com',
      phone: '+81-3-3758-2111'
    }
  },
  {
    id: '6',
    name: 'Nikon Corporation',
    ein: '56-7890123',
    totalPOs: 8,
    pendingApproval: 0,
    approved: 7,
    totalValue: 620000,
    nextPODueDate: '2025-10-28',
    isOverdue: false,
    vendor: {
      name: 'Nikon Supply Chain',
      email: 'procurement@nikon.com',
      phone: '+81-3-6433-3600'
    }
  }
];

export default function PurchaseOrderSystem({ onBack, initialBrandId, reason, onNavigate, productInfo }: PurchaseOrderSystemProps) {
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(
    initialBrandId ? mockBrands.find(b => b.id === initialBrandId) || null : null
  );
  const [initialTab, setInitialTab] = useState<string | undefined>(
    reason === 'low-stock' || reason === 'reorder-point' ? 'create' : undefined
  );

  if (selectedBrand) {
    return (
      <BrandPOManagement 
        brand={selectedBrand}
        onBack={() => {
          setSelectedBrand(null);
          setInitialTab(undefined);
        }}
        initialTab={initialTab}
        productInfo={productInfo}
      />
    );
  }

  const handleBrandClick = (brand: Brand) => {
    setSelectedBrand(brand);
    setInitialTab(undefined);
  };

  const handleAlertClick = (brand: Brand) => {
    // Navigate to P.O Workflow's Create section when alert is clicked
    onNavigate?.('po-workflow');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl">Purchase Order Management</h1>
                <p className="text-sm text-muted-foreground">Manage purchase orders across all brands</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => onNavigate?.('po-workflow')}>
                <FileText className="h-4 w-4 mr-2" />
                P.O Workflow
              </Button>
              <Badge variant="secondary" className="px-3 py-1">
                {mockBrands.length} Active Brands
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 h-[calc(100vh-80px)] overflow-y-auto">
        {/* Product Info Alert */}
        {productInfo && (
          <Alert className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-2 border-blue-400">
            <Package className="h-5 w-5 text-blue-600" />
            <AlertDescription>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    Quick P.O. from Inventory: {productInfo.productName}
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Select a brand below to create a purchase order for {productInfo.reorderQuantity} units of {productInfo.sku}
                  </p>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}
        
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground">Total Purchase Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">{mockBrands.reduce((sum, b) => sum + b.totalPOs, 0)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground">Pending Approval</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-amber-600">
                {mockBrands.reduce((sum, b) => sum + b.pendingApproval, 0)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground">Approved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl text-green-600">
                {mockBrands.reduce((sum, b) => sum + b.approved, 0)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground">Total Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl">
                ${(mockBrands.reduce((sum, b) => sum + b.totalValue, 0) / 1000000).toFixed(2)}M
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Brands Grid */}
        <div className="space-y-4">
          <h2 className="text-xl mb-4">Brands</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockBrands.map((brand) => (
              <Card 
                key={brand.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1" onClick={() => handleBrandClick(brand)}>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary" />
                        {brand.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        EIN: {brand.ein}
                      </CardDescription>
                    </div>
                    {brand.pendingApproval > 0 && (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        {brand.pendingApproval} Pending
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Alert for Next PO */}
                  <Alert 
                    className={`${brand.isOverdue ? 'border-destructive bg-destructive/5' : 'border-amber-500 bg-amber-50'} cursor-pointer hover:bg-amber-100 transition-colors`}
                    onClick={() => handleAlertClick(brand)}
                  >
                    <AlertCircle className={`h-4 w-4 ${brand.isOverdue ? 'text-destructive' : 'text-amber-600'}`} />
                    <AlertDescription className={brand.isOverdue ? 'text-destructive' : 'text-amber-800'}>
                      {brand.isOverdue ? (
                        <>
                          <span className="font-medium">Overdue:</span> Create P.O by {brand.nextPODueDate}
                        </>
                      ) : (
                        <>
                          <span className="font-medium">Upcoming:</span> Create P.O by {brand.nextPODueDate}
                        </>
                      )}
                      <div className="text-xs mt-1 opacity-80">
                        Bi-weekly P.O schedule • Click to create now
                      </div>
                    </AlertDescription>
                  </Alert>

                  {/* Brand Stats */}
                  <div className="grid grid-cols-2 gap-3 text-sm" onClick={() => handleBrandClick(brand)}>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-muted-foreground">Total POs</div>
                        <div className="font-medium">{brand.totalPOs}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="text-muted-foreground">Approved</div>
                        <div className="font-medium text-green-600">{brand.approved}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t" onClick={() => handleBrandClick(brand)}>
                    <div className="text-sm">
                      <div className="text-muted-foreground mb-1">Total Value</div>
                      <div className="text-xl">${(brand.totalValue / 1000).toFixed(0)}K</div>
                    </div>
                  </div>

                  {/* Vendor Info Preview */}
                  <div className="pt-2 border-t text-xs text-muted-foreground" onClick={() => handleBrandClick(brand)}>
                    <div className="font-medium mb-1">Primary Vendor</div>
                    <div>{brand.vendor.name}</div>
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full" 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBrandClick(brand);
                    }}
                  >
                    View PO Dashboard
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
