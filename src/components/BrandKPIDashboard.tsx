import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ArrowLeft, TrendingUp, TrendingDown, Package, DollarSign, ShoppingCart, AlertTriangle, Calendar as CalendarIcon, Eye, BarChart3, PieChart, Bot, Sparkles, Settings } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';
import { format } from 'date-fns';

interface BrandKPIDashboardProps {
  onBack: () => void;
  brandId?: string;
  userPermissions: string[];
  onNavigateToPO?: (brandId: string, reason?: string) => void;
}

interface ProductMetrics {
  sku: string;
  title: string;
  totalSales: number;
  salesGrowth: number;
  currentStock: number;
  stockValue: number;
  avgSellingPrice: number;
  totalFees: number;
  netProfit: number;
  conversionRate: number;
  reviews: number;
  avgRating: number;
  marketplace: string;
  region: string;
}

interface BrandMetrics {
  totalRevenue: number;
  revenueGrowth: number;
  totalOrders: number;
  orderGrowth: number;
  avgOrderValue: number;
  aovGrowth: number;
  totalProducts: number;
  activeProducts: number;
  outOfStock: number;
  lowStock: number;
  totalInventoryValue: number;
  totalFees: number;
  totalCOGS: number;
  grossProfit: number;
  netProfit: number;
  profitMargin: number;
}

// Mock data for demonstration
const mockBrandMetrics: BrandMetrics = {
  totalRevenue: 2456789.50,
  revenueGrowth: 15.3,
  totalOrders: 8923,
  orderGrowth: 12.8,
  avgOrderValue: 275.30,
  aovGrowth: 2.1,
  totalProducts: 156,
  activeProducts: 142,
  outOfStock: 8,
  lowStock: 23,
  totalInventoryValue: 1850000,
  totalFees: 295240.80,
  totalCOGS: 1456890.30,
  grossProfit: 1000000.20,
  netProfit: 704759.40,
  profitMargin: 28.7
};

const mockProductMetrics: ProductMetrics[] = [
  {
    sku: 'SAM-TV65-001',
    title: 'Samsung 65" QLED Smart TV',
    totalSales: 145890.50,
    salesGrowth: 23.5,
    currentStock: 45,
    stockValue: 67500,
    avgSellingPrice: 1299.99,
    totalFees: 17506.86,
    netProfit: 38945.20,
    conversionRate: 4.2,
    reviews: 128,
    avgRating: 4.6,
    marketplace: 'Amazon US',
    region: 'US'
  },
  {
    sku: 'SAM-PHONE-S24',
    title: 'Samsung Galaxy S24 Ultra',
    totalSales: 298750.30,
    salesGrowth: 18.7,
    currentStock: 23,
    stockValue: 27600,
    avgSellingPrice: 1199.99,
    totalFees: 35850.04,
    netProfit: 67485.90,
    conversionRate: 6.8,
    reviews: 94,
    avgRating: 4.8,
    marketplace: 'Amazon US',
    region: 'US'
  },
  {
    sku: 'SAM-WASH-001',
    title: 'Samsung Front Load Washer',
    totalSales: 89650.75,
    salesGrowth: -5.2,
    currentStock: 12,
    stockValue: 9600,
    avgSellingPrice: 799.99,
    totalFees: 10758.09,
    netProfit: 22890.45,
    conversionRate: 3.1,
    reviews: 67,
    avgRating: 4.3,
    marketplace: 'Amazon US',
    region: 'US'
  }
];

const salesChartData = [
  { month: 'Jan', revenue: 185000, orders: 650, profit: 45000 },
  { month: 'Feb', revenue: 202000, orders: 720, profit: 52000 },
  { month: 'Mar', revenue: 218000, orders: 780, profit: 58000 },
  { month: 'Apr', revenue: 195000, orders: 695, profit: 48000 },
  { month: 'May', revenue: 235000, orders: 845, profit: 65000 },
  { month: 'Jun', revenue: 258000, orders: 925, profit: 72000 }
];

const marketplaceData = [
  { name: 'Amazon US', value: 45.2, color: '#FF9500' },
  { name: 'eBay', value: 23.8, color: '#0064D2' },
  { name: 'Walmart', value: 18.5, color: '#004c91' },
  { name: 'Amazon UK', value: 12.5, color: '#FFA500' }
];

export function BrandKPIDashboard({ onBack, brandId = 'samsung', userPermissions, onNavigateToPO }: BrandKPIDashboardProps) {
  const [dateRange, setDateRange] = useState<{from: Date | undefined, to: Date | undefined}>({
    from: new Date(2024, 0, 1),
    to: new Date()
  });
  const [selectedPeriod, setSelectedPeriod] = useState('6m');
  const [selectedView, setSelectedView] = useState('overview');

  const hasKPIAccess = userPermissions.includes('brand_kpi_view') || userPermissions.includes('admin');

  if (!hasKPIAccess) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                <h1 className="text-xl font-semibold">Brand Dashboard</h1>
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
                <p className="text-muted-foreground">
                  You don't have permission to view brand KPI dashboard. Contact your administrator for access.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? <TrendingUp className="h-4 w-4 text-green-600" /> : <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Samsung Electronics - Brand Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1m">Last Month</SelectItem>
                <SelectItem value="3m">Last 3 Months</SelectItem>
                <SelectItem value="6m">Last 6 Months</SelectItem>
                <SelectItem value="1y">Last Year</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'products', label: 'Product Performance', icon: Package },
            { id: 'finances', label: 'Financial Analysis', icon: DollarSign },
            { id: 'marketplace', label: 'Marketplace Breakdown', icon: ShoppingCart }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={selectedView === id ? 'default' : 'outline'}
              onClick={() => setSelectedView(id)}
            >
              <Icon className="mr-2 h-4 w-4" />
              {label}
            </Button>
          ))}
        </div>

        {/* Overview Tab */}
        {selectedView === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(mockBrandMetrics.totalRevenue)}</div>
                  <div className="flex items-center gap-1 text-xs">
                    {getGrowthIcon(mockBrandMetrics.revenueGrowth)}
                    <span className={getGrowthColor(mockBrandMetrics.revenueGrowth)}>
                      {formatPercentage(mockBrandMetrics.revenueGrowth)} vs last period
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockBrandMetrics.totalOrders.toLocaleString()}</div>
                  <div className="flex items-center gap-1 text-xs">
                    {getGrowthIcon(mockBrandMetrics.orderGrowth)}
                    <span className={getGrowthColor(mockBrandMetrics.orderGrowth)}>
                      {formatPercentage(mockBrandMetrics.orderGrowth)} vs last period
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(mockBrandMetrics.avgOrderValue)}</div>
                  <div className="flex items-center gap-1 text-xs">
                    {getGrowthIcon(mockBrandMetrics.aovGrowth)}
                    <span className={getGrowthColor(mockBrandMetrics.aovGrowth)}>
                      {formatPercentage(mockBrandMetrics.aovGrowth)} vs last period
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                  <PieChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockBrandMetrics.profitMargin.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">
                    Net: {formatCurrency(mockBrandMetrics.netProfit)}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue & Orders Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip 
                          formatter={(value, name) => [
                            name === 'revenue' ? formatCurrency(Number(value)) : Number(value),
                            name === 'revenue' ? 'Revenue' : name === 'orders' ? 'Orders' : 'Profit'
                          ]}
                        />
                        <Bar yAxisId="left" dataKey="revenue" fill="#8884d8" />
                        <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Marketplace Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={marketplaceData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label={(entry) => `${entry.name}: ${entry.value}%`}
                        >
                          {marketplaceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Inventory Status */}
            <div className="grid grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockBrandMetrics.totalProducts}</div>
                  <div className="text-xs text-muted-foreground">
                    {mockBrandMetrics.activeProducts} active
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(mockBrandMetrics.totalInventoryValue)}</div>
                  <div className="text-xs text-muted-foreground">
                    Current stock value
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => onNavigateToPO?.('samsung', 'out-of-stock')}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{mockBrandMetrics.outOfStock}</div>
                  <div className="text-xs text-muted-foreground">
                    Requires attention
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{mockBrandMetrics.lowStock}</div>
                  <div className="text-xs text-muted-foreground">
                    Reorder soon
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Automated P.O. Status */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="h-5 w-5 text-primary" />
                    Automated Purchase Orders
                    <Badge variant="default" className="ml-2">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  </CardTitle>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      // This will be handled by App.tsx navigation
                      const event = new CustomEvent('navigate-to-auto-po', {
                        detail: { brandId: 'samsung', brandName: 'Samsung Electronics' }
                      });
                      window.dispatchEvent(event);
                    }}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Configure
                  </Button>
                </div>
                <CardDescription>
                  AI-powered automatic P.O. creation is monitoring your inventory 24/7
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-background/50">
                    <div className="text-2xl font-mono mb-1">12</div>
                    <div className="text-xs text-muted-foreground">Auto P.O.s This Month</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/50">
                    <div className="text-2xl font-mono mb-1">$45.2K</div>
                    <div className="text-xs text-muted-foreground">Total Value</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/50">
                    <div className="text-2xl font-mono mb-1">8</div>
                    <div className="text-xs text-muted-foreground">Stockouts Avoided</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-background/50">
                    <div className="text-2xl font-mono mb-1">99.8%</div>
                    <div className="text-xs text-muted-foreground">Automation Uptime</div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm">System is actively monitoring inventory</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Last check: 2 minutes ago</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Product Performance Tab */}
        {selectedView === 'products' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProductMetrics.map((product) => (
                    <div key={product.sku} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{product.title}</h4>
                          <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{product.marketplace}</Badge>
                          <Badge variant="secondary">{product.region}</Badge>
                        </div>
                      </div>
                      <div className="grid grid-cols-6 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Sales</p>
                          <p className="font-medium">{formatCurrency(product.totalSales)}</p>
                          <div className="flex items-center gap-1">
                            {getGrowthIcon(product.salesGrowth)}
                            <span className={getGrowthColor(product.salesGrowth)}>
                              {formatPercentage(product.salesGrowth)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Stock</p>
                          <p className="font-medium">{product.currentStock} units</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(product.stockValue)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Avg Price</p>
                          <p className="font-medium">{formatCurrency(product.avgSellingPrice)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Fees</p>
                          <p className="font-medium">{formatCurrency(product.totalFees)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Net Profit</p>
                          <p className="font-medium text-green-600">{formatCurrency(product.netProfit)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Conversion</p>
                          <p className="font-medium">{product.conversionRate}%</p>
                          <p className="text-xs text-muted-foreground">{product.reviews} reviews ({product.avgRating}★)</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Financial Analysis Tab */}
        {selectedView === 'finances' && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Gross Revenue</span>
                      <span className="font-medium">{formatCurrency(mockBrandMetrics.totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cost of Goods Sold</span>
                      <span className="font-medium text-red-600">-{formatCurrency(mockBrandMetrics.totalCOGS)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Marketplace Fees</span>
                      <span className="font-medium text-red-600">-{formatCurrency(mockBrandMetrics.totalFees)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between">
                      <span className="font-medium">Net Profit</span>
                      <span className="font-bold text-green-600">{formatCurrency(mockBrandMetrics.netProfit)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Profitability Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Gross Margin</span>
                      <span className="font-medium">
                        {((mockBrandMetrics.grossProfit / mockBrandMetrics.totalRevenue) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Net Margin</span>
                      <span className="font-medium">{mockBrandMetrics.profitMargin.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>COGS Ratio</span>
                      <span className="font-medium">
                        {((mockBrandMetrics.totalCOGS / mockBrandMetrics.totalRevenue) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fee Ratio</span>
                      <span className="font-medium">
                        {((mockBrandMetrics.totalFees / mockBrandMetrics.totalRevenue) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Profit Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Line 
                          type="monotone" 
                          dataKey="profit" 
                          stroke="#10b981" 
                          strokeWidth={3}
                          dot={{ fill: '#10b981' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Marketplace Breakdown Tab */}
        {selectedView === 'marketplace' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              {marketplaceData.map((marketplace) => (
                <Card key={marketplace.name}>
                  <CardHeader>
                    <CardTitle>{marketplace.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-3xl font-bold" style={{ color: marketplace.color }}>
                        {marketplace.value}%
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Revenue Share</span>
                          <span className="font-medium">
                            {formatCurrency(mockBrandMetrics.totalRevenue * (marketplace.value / 100))}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Orders</span>
                          <span className="font-medium">
                            {Math.round(mockBrandMetrics.totalOrders * (marketplace.value / 100)).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Avg Order Value</span>
                          <span className="font-medium">{formatCurrency(mockBrandMetrics.avgOrderValue)}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}