import React, { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import {
  ArrowLeft,
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Package,
  Calendar,
  Target,
  Zap,
  BarChart3,
  DollarSign,
  Clock,
  ShoppingCart,
  Activity,
  Sparkles,
  RefreshCw,
  Download,
  Filter,
  Search,
  Info,
  ArrowRight,
  FileText
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { AIForecastingService, ForecastResult, PORecommendation } from "../utils/aiForecastingService";

interface AIDemandForecastingProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
  onTriggerPO?: (productInfo: any) => void;
}

// Mock product data with case quantities
const mockProducts = [
  { sku: 'SAMSQ65-4K', name: 'Samsung 65" 4K TV', currentStock: 120, price: 899, category: 'Electronics', avgDailySales: 15, caseQuantity: 2 },
  { sku: 'SONY-WH1000XM5', name: 'Sony WH-1000XM5 Headphones', currentStock: 45, price: 399, category: 'Audio', avgDailySales: 8, caseQuantity: 10 },
  { sku: 'APPLE-AIRPODS-PRO', name: 'Apple AirPods Pro', currentStock: 8, price: 249, category: 'Audio', avgDailySales: 12, caseQuantity: 12 },
  { sku: 'NINTENDO-SW-OLED', name: 'Nintendo Switch OLED', currentStock: 200, price: 349, category: 'Gaming', avgDailySales: 10, caseQuantity: 4 },
  { sku: 'APPLE-IPAD-AIR5', name: 'iPad Air 5th Gen', currentStock: 75, price: 599, category: 'Tablets', avgDailySales: 6, caseQuantity: 5 },
  { sku: 'CANON-EOS-R5', name: 'Canon EOS R5', currentStock: 15, price: 3899, category: 'Cameras', avgDailySales: 2, caseQuantity: 1 },
  { sku: 'DJI-MINI3-PRO', name: 'DJI Mini 3 Pro Drone', currentStock: 30, price: 759, category: 'Drones', avgDailySales: 4, caseQuantity: 3 },
  { sku: 'LG-C2-55OLED', name: 'LG C2 OLED 55"', currentStock: 50, price: 1299, category: 'TVs', avgDailySales: 7, caseQuantity: 2 },
  { sku: 'DYSON-V15', name: 'Dyson V15 Vacuum', currentStock: 90, price: 649, category: 'Home Appliances', avgDailySales: 9, caseQuantity: 6 },
  { sku: 'AMZ-KINDLE-PW', name: 'Kindle Paperwhite', currentStock: 180, price: 139, category: 'E-readers', avgDailySales: 20, caseQuantity: 24 },
];

export default function AIDemandForecasting({ onBack, onNavigate, onTriggerPO }: AIDemandForecastingProps) {
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Generate forecasts for all products
  const forecasts = useMemo(() => {
    return mockProducts.map(product => 
      AIForecastingService.predictDemand(
        product.sku,
        product.name,
        product.currentStock,
        Array(30).fill(0).map(() => product.avgDailySales + Math.random() * 5 - 2.5),
        {
          marketplace: 'Amazon',
          seasonalPattern: 'medium',
          competitorStatus: Math.random() > 0.7 ? 'out-of-stock' : 'in-stock',
          upcomingEvents: Math.random() > 0.85 ? ['Prime Day'] : [],
          caseQuantity: product.caseQuantity,
        }
      )
    );
  }, []);

  // Generate PO recommendations
  const poRecommendations = useMemo(() => {
    return mockProducts
      .map(product =>
        AIForecastingService.shouldTriggerPO(
          product.sku,
          product.name,
          product.currentStock,
          100,
          7,
          product.price,
          product.caseQuantity
        )
      )
      .filter(Boolean) as PORecommendation[];
  }, []);

  // Filter recommendations by urgency
  const filteredRecommendations = useMemo(() => {
    let filtered = poRecommendations;
    
    if (urgencyFilter !== 'all') {
      filtered = filtered.filter(rec => rec.urgency === urgencyFilter);
    }

    if (searchQuery) {
      filtered = filtered.filter(rec =>
        rec.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.sku.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered.sort((a, b) => {
      const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    });
  }, [poRecommendations, urgencyFilter, searchQuery]);

  // Overall statistics
  const stats = useMemo(() => {
    const totalForecasted30Day = forecasts.reduce((sum, f) => sum + f.predictedDemand.next30Days, 0);
    const criticalItems = poRecommendations.filter(r => r.urgency === 'critical').length;
    const avgConfidence = forecasts.reduce((sum, f) => sum + f.confidence, 0) / forecasts.length;
    const potentialRevenue = forecasts.reduce((sum, f) => {
      const product = mockProducts.find(p => p.sku === f.sku);
      return sum + (f.predictedDemand.next30Days * (product?.price || 0));
    }, 0);

    return {
      totalForecasted30Day,
      criticalItems,
      avgConfidence: Math.round(avgConfidence * 100),
      potentialRevenue,
      productsAtRisk: poRecommendations.filter(r => r.urgency === 'critical' || r.urgency === 'high').length,
    };
  }, [forecasts, poRecommendations]);

  const handleRefreshForecasts = () => {
    setIsRefreshing(true);
    toast.info('Refreshing AI forecasts...');
    
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Forecasts updated successfully!');
    }, 2000);
  };

  const handleCreatePO = (recommendation: PORecommendation) => {
    const product = mockProducts.find(p => p.sku === recommendation.sku);
    if (onTriggerPO && product) {
      onTriggerPO({
        sku: recommendation.sku,
        productName: recommendation.productName,
        reorderQuantity: recommendation.recommendedQty,
        currentStock: product.currentStock,
        reorderPoint: 100,
      });
      toast.success(`Navigating to PO Workflow for ${recommendation.productName}`);
    }
  };

  const getUrgencyBadge = (urgency: PORecommendation['urgency']) => {
    switch (urgency) {
      case 'critical':
        return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Critical</Badge>;
      case 'high':
        return <Badge variant="outline" className="gap-1 bg-orange-50 text-orange-700 border-orange-300"><Clock className="h-3 w-3" />High</Badge>;
      case 'medium':
        return <Badge variant="outline" className="gap-1 bg-amber-50 text-amber-700 border-amber-300"><Info className="h-3 w-3" />Medium</Badge>;
      case 'low':
        return <Badge variant="outline" className="gap-1"><CheckCircle className="h-3 w-3" />Low</Badge>;
    }
  };

  const getTrendIcon = (trend: ForecastResult['trend']) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'decreasing':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'volatile':
        return <Activity className="h-4 w-4 text-orange-600" />;
      case 'stable':
        return <Target className="h-4 w-4 text-blue-600" />;
    }
  };

  const selectedForecast = forecasts.find(f => f.sku === selectedProduct);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Brain className="h-6 w-6 text-purple-600" />
                  <h1 className="text-2xl">AI Demand Forecasting</h1>
                  <Badge variant="outline" className="gap-1 bg-purple-50 text-purple-700 border-purple-300">
                    <Sparkles className="h-3 w-3" />
                    AI Powered
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Intelligent demand predictions and automated inventory replenishment recommendations
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleRefreshForecasts} disabled={isRefreshing}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh Forecasts
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-5 gap-4 mt-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">30-Day Forecast</p>
                    <p className="text-2xl mt-1">{stats.totalForecasted30Day.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground mt-1">units</p>
                  </div>
                  <Package className="h-8 w-8 text-blue-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Critical Items</p>
                    <p className="text-2xl mt-1 text-red-600">{stats.criticalItems}</p>
                    <p className="text-xs text-muted-foreground mt-1">needs immediate action</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-red-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                    <p className="text-2xl mt-1 text-green-600">{stats.avgConfidence}%</p>
                    <p className="text-xs text-muted-foreground mt-1">forecast accuracy</p>
                  </div>
                  <Target className="h-8 w-8 text-green-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Potential Revenue</p>
                    <p className="text-2xl mt-1">${(stats.potentialRevenue / 1000).toFixed(0)}K</p>
                    <p className="text-xs text-muted-foreground mt-1">next 30 days</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-purple-600 opacity-50" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Products at Risk</p>
                    <p className="text-2xl mt-1 text-orange-600">{stats.productsAtRisk}</p>
                    <p className="text-xs text-muted-foreground mt-1">low stock alert</p>
                  </div>
                  <Zap className="h-8 w-8 text-orange-600 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs defaultValue="recommendations" className="space-y-6">
          <TabsList>
            <TabsTrigger value="recommendations">
              <Zap className="h-4 w-4 mr-2" />
              PO Recommendations
            </TabsTrigger>
            <TabsTrigger value="forecasts">
              <BarChart3 className="h-4 w-4 mr-2" />
              All Forecasts
            </TabsTrigger>
            <TabsTrigger value="accuracy">
              <Target className="h-4 w-4 mr-2" />
              Model Accuracy
            </TabsTrigger>
          </TabsList>

          {/* PO Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Alert className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30 border-purple-200">
              <Brain className="h-5 w-5 text-purple-600" />
              <AlertDescription>
                <p className="text-sm text-purple-900 dark:text-purple-100">
                  <strong>AI Analysis Complete</strong> - Found {filteredRecommendations.length} products requiring attention.
                  {stats.criticalItems > 0 && ` ${stats.criticalItems} items need immediate action to prevent stockouts.`}
                </p>
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Automated PO Recommendations</CardTitle>
                    <CardDescription>AI-powered purchase order suggestions based on demand forecasts</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Urgency</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by SKU or product name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="max-w-md"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredRecommendations.map((recommendation) => {
                    const product = mockProducts.find(p => p.sku === recommendation.sku);
                    return (
                      <Card key={recommendation.sku} className="border-l-4" style={{
                        borderLeftColor: recommendation.urgency === 'critical' ? '#ef4444' :
                                        recommendation.urgency === 'high' ? '#f97316' :
                                        recommendation.urgency === 'medium' ? '#eab308' : '#22c55e'
                      }}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {getUrgencyBadge(recommendation.urgency)}
                                <div>
                                  <p className="font-medium">{recommendation.productName}</p>
                                  <p className="text-sm text-muted-foreground">SKU: {recommendation.sku}</p>
                                </div>
                              </div>
                              
                              <div className="grid grid-cols-5 gap-4 mt-3">
                                <div>
                                  <p className="text-xs text-muted-foreground">Current Stock</p>
                                  <p className="font-semibold">{product?.currentStock} units</p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Recommended Order</p>
                                  <p className="font-semibold text-blue-600">{recommendation.recommendedQty} units</p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Case Quantity</p>
                                  <div className="flex items-center gap-1">
                                    <Package className="h-3 w-3 text-muted-foreground" />
                                    <p className="font-semibold">{product?.caseQuantity || 1} units/case</p>
                                  </div>
                                  <p className="text-xs text-blue-600 mt-1">
                                    {Math.ceil((recommendation.recommendedQty || 0) / (product?.caseQuantity || 1))} cases = {Math.ceil((recommendation.recommendedQty || 0) / (product?.caseQuantity || 1)) * (product?.caseQuantity || 1)} units
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Est. Cost</p>
                                  <p className="font-semibold">${recommendation.estimatedCost.toLocaleString()}</p>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground">Confidence</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={recommendation.confidence * 100} className="h-2 flex-1" />
                                    <span className="text-sm font-semibold">{Math.round(recommendation.confidence * 100)}%</span>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm">
                                  <strong>Reason:</strong> {recommendation.reason}
                                </p>
                                {recommendation.estimatedStockoutDate && (
                                  <p className="text-sm mt-1 text-red-600">
                                    <AlertTriangle className="h-3 w-3 inline mr-1" />
                                    Predicted stockout: {new Date(recommendation.estimatedStockoutDate).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col gap-2 ml-4">
                              <Button onClick={() => handleCreatePO(recommendation)} size="sm">
                                <FileText className="h-4 w-4 mr-2" />
                                Create PO
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => setSelectedProduct(recommendation.sku)}>
                                <BarChart3 className="h-4 w-4 mr-2" />
                                View Forecast
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}

                  {filteredRecommendations.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-600 opacity-50" />
                      <p>No purchase orders needed at this time</p>
                      <p className="text-sm mt-1">All inventory levels are healthy</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Forecasts Tab */}
          <TabsContent value="forecasts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Demand Forecast by Product</CardTitle>
                <CardDescription>30-day demand predictions for all products</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Current Stock</TableHead>
                        <TableHead>7-Day Forecast</TableHead>
                        <TableHead>30-Day Forecast</TableHead>
                        <TableHead>Trend</TableHead>
                        <TableHead>Days to Stockout</TableHead>
                        <TableHead className="text-center">Confidence</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {forecasts.map((forecast) => {
                        const product = mockProducts.find(p => p.sku === forecast.sku);
                        return (
                          <TableRow key={forecast.sku}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{forecast.productName}</div>
                                <div className="text-xs text-muted-foreground">{forecast.sku}</div>
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold">{forecast.currentStock}</TableCell>
                            <TableCell className="text-blue-600">{forecast.predictedDemand.next7Days}</TableCell>
                            <TableCell className="text-purple-600 font-semibold">{forecast.predictedDemand.next30Days}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getTrendIcon(forecast.trend)}
                                <span className="text-sm capitalize">{forecast.trend}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {forecast.daysUntilStockout !== null ? (
                                <Badge variant={forecast.daysUntilStockout < 7 ? 'destructive' : forecast.daysUntilStockout < 14 ? 'outline' : 'outline'}
                                  className={forecast.daysUntilStockout < 7 ? '' : forecast.daysUntilStockout < 14 ? 'bg-amber-50 text-amber-700 border-amber-300' : 'bg-green-50 text-green-700 border-green-300'}>
                                  {forecast.daysUntilStockout} days
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">N/A</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Progress value={forecast.confidence * 100} className="h-2 w-16" />
                                <span className="text-sm">{Math.round(forecast.confidence * 100)}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" onClick={() => setSelectedProduct(forecast.sku)}>
                                <ArrowRight className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Selected Product Detail */}
            {selectedForecast && (
              <Card className="border-2 border-purple-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{selectedForecast.productName}</CardTitle>
                      <CardDescription>Detailed forecast breakdown</CardDescription>
                    </div>
                    <Button variant="ghost" onClick={() => setSelectedProduct(null)}>
                      Close
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Forecast Timeline</p>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                          <span className="text-sm">7 Days</span>
                          <span className="font-semibold">{selectedForecast.predictedDemand.next7Days} units</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                          <span className="text-sm">14 Days</span>
                          <span className="font-semibold">{selectedForecast.predictedDemand.next14Days} units</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                          <span className="text-sm">30 Days</span>
                          <span className="font-semibold text-blue-600">{selectedForecast.predictedDemand.next30Days} units</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                          <span className="text-sm">60 Days</span>
                          <span className="font-semibold">{selectedForecast.predictedDemand.next60Days} units</span>
                        </div>
                        <div className="flex justify-between items-center p-2 bg-muted/50 rounded">
                          <span className="text-sm">90 Days</span>
                          <span className="font-semibold">{selectedForecast.predictedDemand.next90Days} units</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Key Metrics</p>
                      <div className="space-y-3">
                        <div className="p-3 bg-muted/50 rounded">
                          <p className="text-xs text-muted-foreground">Trend</p>
                          <div className="flex items-center gap-2 mt-1">
                            {getTrendIcon(selectedForecast.trend)}
                            <p className="font-semibold capitalize">{selectedForecast.trend}</p>
                          </div>
                        </div>
                        <div className="p-3 bg-muted/50 rounded">
                          <p className="text-xs text-muted-foreground">Seasonality Factor</p>
                          <p className="font-semibold mt-1">{selectedForecast.seasonalityFactor.toFixed(2)}x</p>
                        </div>
                        <div className="p-3 bg-muted/50 rounded">
                          <p className="text-xs text-muted-foreground">Reorder Point</p>
                          <p className="font-semibold mt-1">{selectedForecast.reorderPoint} units</p>
                        </div>
                        <div className="p-3 bg-blue-50 rounded">
                          <p className="text-xs text-muted-foreground">Recommended Order</p>
                          <p className="font-semibold text-blue-600 mt-1">{selectedForecast.recommendedOrderQty} units</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Influencing Factors</p>
                      <div className="space-y-2">
                        {selectedForecast.factors.map((factor, index) => (
                          <div key={index} className="p-3 bg-muted/50 rounded">
                            <div className="flex items-start gap-2">
                              <Badge variant="outline" className={
                                factor.impact === 'high' ? 'bg-red-50 text-red-700 border-red-300' :
                                factor.impact === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-300' :
                                'bg-blue-50 text-blue-700 border-blue-300'
                              }>
                                {factor.impact}
                              </Badge>
                              <div className="flex-1">
                                <p className="text-sm font-medium">{factor.name}</p>
                                <p className="text-xs text-muted-foreground mt-1">{factor.description}</p>
                                {factor.value && (
                                  <p className="text-xs font-semibold mt-1">{factor.value}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        {selectedForecast.factors.length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">No special factors detected</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Model Accuracy Tab */}
          <TabsContent value="accuracy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Forecast Model Performance</CardTitle>
                <CardDescription>Historical accuracy and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-6 mb-6">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-muted-foreground mb-1">Overall Accuracy</p>
                    <p className="text-3xl text-green-600 mb-1">87%</p>
                    <p className="text-xs text-muted-foreground">Last 90 days</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-muted-foreground mb-1">MAPE</p>
                    <p className="text-3xl text-blue-600 mb-1">13.2%</p>
                    <p className="text-xs text-muted-foreground">Mean Abs % Error</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <p className="text-sm text-muted-foreground mb-1">Data Points</p>
                    <p className="text-3xl text-purple-600 mb-1">2,847</p>
                    <p className="text-xs text-muted-foreground">Training samples</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="text-sm text-muted-foreground mb-1">Model Version</p>
                    <p className="text-3xl text-orange-600 mb-1">v2.4</p>
                    <p className="text-xs text-muted-foreground">Updated Oct 2025</p>
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>About Accuracy:</strong> Our AI model is trained on historical sales data, marketplace trends, and external factors.
                    The model continuously learns and improves with each prediction. An 87% accuracy rate means that 87% of our predictions
                    are within ±10% of actual sales.
                  </AlertDescription>
                </Alert>

                <div className="mt-6 space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Electronics Category</span>
                      <span className="text-sm font-semibold">92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Home & Kitchen</span>
                      <span className="text-sm font-semibold">85%</span>
                    </div>
                    <Progress value={85} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Gaming</span>
                      <span className="text-sm font-semibold">89%</span>
                    </div>
                    <Progress value={89} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">Audio Equipment</span>
                      <span className="text-sm font-semibold">83%</span>
                    </div>
                    <Progress value={83} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
