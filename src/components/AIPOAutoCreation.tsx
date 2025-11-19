import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  Bot, 
  Settings, 
  ChevronRight,
  ArrowLeft,
  TrendingUp,
  DollarSign,
  Package,
  AlertTriangle,
  Search,
  Filter,
  Play,
  Pause,
  CheckCircle2,
  Clock,
  Sparkles,
  Info,
  Brain,
  Eye,
  FileText
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface AIPOAutoCreationProps {
  onBack: () => void;
}

interface BrandAISetting {
  id: string;
  brandName: string;
  enabled: boolean;
  autoPOsCreated: number;
  totalValue: number;
  productsMonitored: number;
  lastCheck: string;
  pendingReview: number;
}

const mockBrandSettings: BrandAISetting[] = [
  {
    id: 'brand-1',
    brandName: 'Samsung Electronics',
    enabled: true,
    autoPOsCreated: 12,
    totalValue: 145200,
    productsMonitored: 156,
    lastCheck: '2 minutes ago',
    pendingReview: 1
  },
  {
    id: 'brand-2',
    brandName: 'LG Corporation',
    enabled: true,
    autoPOsCreated: 8,
    totalValue: 92100,
    productsMonitored: 98,
    lastCheck: '5 minutes ago',
    pendingReview: 1
  },
  {
    id: 'brand-3',
    brandName: 'Sony Interactive',
    enabled: false,
    autoPOsCreated: 0,
    totalValue: 0,
    productsMonitored: 67,
    lastCheck: 'Never',
    pendingReview: 0
  },
  {
    id: 'brand-4',
    brandName: 'Apple Inc.',
    enabled: true,
    autoPOsCreated: 15,
    totalValue: 289500,
    productsMonitored: 203,
    lastCheck: '1 minute ago',
    pendingReview: 0
  },
  {
    id: 'brand-5',
    brandName: 'Dell Technologies',
    enabled: false,
    autoPOsCreated: 3,
    totalValue: 12400,
    productsMonitored: 45,
    lastCheck: '2 days ago',
    pendingReview: 0
  },
  {
    id: 'brand-6',
    brandName: 'HP Inc.',
    enabled: true,
    autoPOsCreated: 6,
    totalValue: 43800,
    productsMonitored: 72,
    lastCheck: '8 minutes ago',
    pendingReview: 0
  }
];

export default function AIPOAutoCreation({ onBack }: AIPOAutoCreationProps) {
  const [brands, setBrands] = useState<BrandAISetting[]>(mockBrandSettings);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused'>('all');

  const handleToggleBrand = (brandId: string, currentState: boolean) => {
    setBrands(prev => prev.map(brand => {
      if (brand.id === brandId) {
        const newState = !currentState;
        toast.success(
          newState ? "AI Auto-Creation Enabled" : "AI Auto-Creation Disabled",
          {
            description: `${brand.brandName}: AI will ${newState ? 'automatically create P.O.s when products hit reorder point' : 'NOT auto-create P.O.s (manual creation only)'}`
          }
        );
        return {
          ...brand,
          enabled: newState,
          lastCheck: newState ? 'Just now' : brand.lastCheck
        };
      }
      return brand;
    }));
  };

  const filteredBrands = brands.filter(brand => {
    const matchesSearch = brand.brandName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && brand.enabled) ||
                         (filterStatus === 'paused' && !brand.enabled);
    return matchesSearch && matchesFilter;
  });

  const totalStats = brands.reduce((acc, brand) => ({
    activeBrands: acc.activeBrands + (brand.enabled ? 1 : 0),
    totalAutoPos: acc.totalAutoPos + brand.autoPOsCreated,
    totalValue: acc.totalValue + brand.totalValue,
    totalPendingReview: acc.totalPendingReview + brand.pendingReview
  }), { activeBrands: 0, totalAutoPos: 0, totalValue: 0, totalPendingReview: 0 });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="flex items-center gap-2">
                    AI P.O. Auto-Creation Settings
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Enable AI to automatically create P.O.s when products hit reorder point
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 space-y-6 h-[calc(100vh-80px)] overflow-y-auto">
        {/* Info Banner */}
        <Alert className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
          <Info className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <p className="font-semibold mb-2">How AI P.O. Auto-Creation Works:</p>
            <div className="space-y-1 text-sm">
              <div className="flex items-start gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 flex-shrink-0 mt-0.5">
                  <span className="text-xs">1</span>
                </span>
                <p><strong>AI Monitors Inventory 24/7</strong> - Checks stock levels using sales history, lead times, and reorder points</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 flex-shrink-0 mt-0.5">
                  <span className="text-xs">2</span>
                </span>
                <p><strong>Auto-Creates P.O. Draft</strong> - When product hits reorder point, AI creates a P.O. with optimal quantity</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 flex-shrink-0 mt-0.5">
                  <span className="text-xs">3</span>
                </span>
                <p><strong>Humans Review & Approve</strong> - P.O. appears in "Review P.O." section for your team to approve</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 flex-shrink-0 mt-0.5">
                  <span className="text-xs">4</span>
                </span>
                <p><strong>Normal Workflow Continues</strong> - After approval, P.O. follows standard workflow (financial → vendor → shipping)</p>
              </div>
            </div>
            <p className="text-xs mt-3 text-muted-foreground">
              💡 AI only creates P.O. drafts - all approvals remain manual. You stay in control!
            </p>
          </AlertDescription>
        </Alert>

        {/* Overall Statistics */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Brands</p>
                  <p className="text-2xl font-mono mt-1">
                    {totalStats.activeBrands}/{brands.length}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10">
                  <Play className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">AI-Created P.O.s</p>
                  <p className="text-2xl font-mono mt-1">{totalStats.totalAutoPos}</p>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10">
                  <Bot className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Combined Value</p>
                  <p className="text-2xl font-mono mt-1">
                    ${(totalStats.totalValue / 1000).toFixed(1)}K
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-500/10">
                  <DollarSign className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                  <p className="text-2xl font-mono mt-1">{totalStats.totalPendingReview}</p>
                </div>
                <div className="p-3 rounded-lg bg-orange-500/10">
                  <FileText className="h-6 w-6 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('all')}
                >
                  All
                </Button>
                <Button
                  variant={filterStatus === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('active')}
                >
                  Active
                </Button>
                <Button
                  variant={filterStatus === 'paused' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('paused')}
                >
                  Paused
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Brand List */}
        <div className="space-y-3">
          {filteredBrands.map((brand) => (
            <Card key={brand.id} className={brand.enabled ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-gray-300'}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  {/* Left: Brand Info & Toggle */}
                  <div className="flex items-center gap-6 flex-1">
                    {/* Brand Name & Status */}
                    <div className="min-w-[250px]">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <h3 className="font-semibold">{brand.brandName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant={brand.enabled ? "default" : "secondary"} className="text-xs">
                              {brand.enabled ? (
                                <>
                                  <Play className="h-3 w-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <Pause className="h-3 w-3 mr-1" />
                                  Disabled
                                </>
                              )}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {brand.productsMonitored} products
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Master Toggle */}
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className="flex flex-col">
                        <p className="text-sm font-medium mb-1">AI Auto-Creation</p>
                        <div className="flex items-center gap-3">
                          <Switch
                            checked={brand.enabled}
                            onCheckedChange={() => handleToggleBrand(brand.id, brand.enabled)}
                            className="scale-125"
                          />
                          <span className="text-sm font-medium">
                            {brand.enabled ? 'ENABLED' : 'DISABLED'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    {brand.enabled ? (
                      <div className="flex items-center gap-6 flex-1">
                        <div>
                          <p className="text-xs text-muted-foreground">AI P.O.s Created</p>
                          <p className="font-mono">{brand.autoPOsCreated}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Total Value</p>
                          <p className="font-mono">${(brand.totalValue / 1000).toFixed(1)}K</p>
                        </div>
                        {brand.pendingReview > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground">Pending Review</p>
                            <p className="font-mono text-orange-600">{brand.pendingReview} P.O.s ⏳</p>
                          </div>
                        )}
                        <div>
                          <p className="text-xs text-muted-foreground">Last Check</p>
                          <p className="text-sm">{brand.lastCheck}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-1 text-muted-foreground">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="text-sm">AI auto-creation disabled - P.O.s must be created manually</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Details (when enabled) */}
                {brand.enabled && (
                  <div className="mt-4 pt-4 border-t">
                    <Alert className="bg-background/50">
                      <Brain className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        <p className="font-semibold mb-1">How it works for this brand:</p>
                        <p>AI monitors {brand.productsMonitored} products. When any product hits its reorder point, AI automatically creates a P.O. draft with optimal quantity (based on lead time + sales rate) and sends it to "Review P.O." section for your approval.</p>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBrands.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No brands found</h3>
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'Try adjusting your search query' : 'Create a brand to enable AI auto-creation'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
