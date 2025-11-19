import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { 
  ArrowLeft, TrendingUp, TrendingDown, DollarSign, Package, 
  Users, ShoppingCart, BarChart3, Download, Calendar,
  Target, Zap, Globe, Award, AlertTriangle, CheckCircle2
} from "lucide-react";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from "recharts";

interface AdvancedReportingProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
  selectedSellerAccount?: string | 'all';
}

export default function AdvancedReporting({ onBack, selectedRegion, selectedMarketplaces, selectedSellerAccount = 'all' }: AdvancedReportingProps) {
  const [activeTab, setActiveTab] = useState("executive");
  const [dateRange, setDateRange] = useState("30days");

  // Mock data for reporting
  const revenueData = [
    { month: "Jan", revenue: 124500, profit: 45600, orders: 342 },
    { month: "Feb", revenue: 138200, profit: 52100, orders: 389 },
    { month: "Mar", revenue: 156800, profit: 61200, orders: 425 },
    { month: "Apr", revenue: 145600, profit: 54800, orders: 398 },
    { month: "May", revenue: 167900, profit: 68900, orders: 456 },
    { month: "Jun", revenue: 189200, profit: 78400, orders: 512 },
  ];

  const categoryData = [
    { name: "Electronics", value: 345000, margin: 28.5 },
    { name: "Home & Kitchen", value: 234000, margin: 35.2 },
    { name: "Sports", value: 156000, margin: 42.1 },
    { name: "Clothing", value: 123000, margin: 31.8 },
    { name: "Other", value: 89000, margin: 25.6 },
  ];

  const marketplacePerformance = [
    { marketplace: "Amazon", revenue: 456000, orders: 3421, avgOrder: 133.33, fees: 68400, margin: 25.2 },
    { marketplace: "Walmart", revenue: 234000, orders: 1856, avgOrder: 126.08, fees: 28080, margin: 32.1 },
    { marketplace: "eBay", revenue: 178000, orders: 1432, avgOrder: 124.30, fees: 21360, margin: 28.9 },
    { marketplace: "TikTok", revenue: 89000, orders: 892, avgOrder: 99.78, fees: 8900, margin: 38.5 },
  ];

  const inventoryTurnover = [
    { category: "Fast Movers", turnover: 12.5, daysToSell: 29, value: 234000 },
    { category: "Normal", turnover: 6.2, daysToSell: 59, value: 456000 },
    { category: "Slow Movers", turnover: 2.1, daysToSell: 174, value: 123000 },
    { category: "Dead Stock", turnover: 0.3, daysToSell: 365, value: 45000 },
  ];

  const regionalBreakdown = [
    { region: "US", revenue: 567000, growth: 23.4, customers: 4523 },
    { region: "Canada", revenue: 234000, growth: 18.7, customers: 1876 },
    { region: "UK & EU", revenue: 189000, growth: 31.2, customers: 1534 },
    { region: "APAC", revenue: 67000, growth: 45.6, customers: 678 },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-lg">Advanced Reporting & Analytics</h1>
                <p className="text-sm text-muted-foreground">
                  Region: {selectedRegion === "global" ? "Global" : selectedRegion.toUpperCase()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="90days">Last 90 Days</SelectItem>
                  <SelectItem value="year">Year to Date</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 max-w-[1600px] mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="executive">Executive Dashboard</TabsTrigger>
            <TabsTrigger value="sales">Sales Analytics</TabsTrigger>
            <TabsTrigger value="profitability">Profitability</TabsTrigger>
            <TabsTrigger value="inventory">Inventory Analytics</TabsTrigger>
            <TabsTrigger value="forecasting">AI Forecasting</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace Comparison</TabsTrigger>
          </TabsList>

          {/* Executive Dashboard */}
          <TabsContent value="executive" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Revenue</p>
                      <p className="text-2xl font-semibold">$1,057,200</p>
                      <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                        <TrendingUp className="h-3 w-3" />
                        <span>+24.3% vs last period</span>
                      </div>
                    </div>
                    <DollarSign className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-semibold">7,601</p>
                      <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                        <TrendingUp className="h-3 w-3" />
                        <span>+18.7%</span>
                      </div>
                    </div>
                    <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Order Value</p>
                      <p className="text-2xl font-semibold">$139.12</p>
                      <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                        <TrendingUp className="h-3 w-3" />
                        <span>+4.8%</span>
                      </div>
                    </div>
                    <BarChart3 className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Profit Margin</p>
                      <p className="text-2xl font-semibold">29.8%</p>
                      <div className="flex items-center gap-1 text-sm text-green-600 mt-1">
                        <TrendingUp className="h-3 w-3" />
                        <span>+2.3pp</span>
                      </div>
                    </div>
                    <Target className="h-8 w-8 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Revenue Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue & Profit Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8884d8" fill="#8884d8" name="Revenue" />
                    <Area type="monotone" dataKey="profit" stackId="2" stroke="#82ca9d" fill="#82ca9d" name="Profit" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-6">
              {/* Category Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry) => `${entry.name}: $${(entry.value / 1000).toFixed(0)}K`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Top Products */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { name: '65" Samsung TV', revenue: 156000, units: 195, margin: 18.8 },
                      { name: 'Bluetooth Headphones', revenue: 134000, units: 670, margin: 40.3 },
                      { name: 'Gaming Keyboard', revenue: 98000, units: 754, margin: 35.2 },
                      { name: 'Fitness Tracker', revenue: 87000, units: 967, margin: 42.1 },
                    ].map((product, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>{product.name}</span>
                          <Badge variant="outline">${(product.revenue / 1000).toFixed(0)}K</Badge>
                        </div>
                        <Progress value={(product.revenue / 156000) * 100} className="h-2" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{product.units} units</span>
                          <span>{product.margin}% margin</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Sales Analytics */}
          <TabsContent value="sales" className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Conversion Rate</p>
                      <p className="text-2xl font-semibold">4.8%</p>
                      <p className="text-xs text-muted-foreground mt-1">158,354 visitors</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Cart Abandonment</p>
                      <p className="text-2xl font-semibold">32.5%</p>
                      <p className="text-xs text-muted-foreground mt-1">Recovery opportunity: $45K</p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Return Rate</p>
                      <p className="text-2xl font-semibold">2.3%</p>
                      <p className="text-xs text-muted-foreground mt-1">Below industry avg</p>
                    </div>
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Regional Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Regional Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {regionalBreakdown.map((region, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span>{region.region}</span>
                        </div>
                        <Badge variant="outline" className="text-green-600">
                          +{region.growth}% growth
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Revenue</p>
                          <p className="font-semibold">${(region.revenue / 1000).toFixed(0)}K</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Customers</p>
                          <p className="font-semibold">{region.customers.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Avg Order</p>
                          <p className="font-semibold">${(region.revenue / region.customers).toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profitability Analysis */}
          <TabsContent value="profitability" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profitability Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-4 gap-4">
                    <div className="border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">Gross Revenue</p>
                      <p className="text-xl font-semibold">$1,057,200</p>
                    </div>
                    <div className="border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">COGS</p>
                      <p className="text-xl font-semibold text-red-600">-$634,320</p>
                    </div>
                    <div className="border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">Operating Expenses</p>
                      <p className="text-xl font-semibold text-red-600">-$127,544</p>
                    </div>
                    <div className="border rounded-lg p-4">
                      <p className="text-sm text-muted-foreground">Net Profit</p>
                      <p className="text-xl font-semibold text-green-600">$295,336</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4">Cost Breakdown</h4>
                    <div className="space-y-3">
                      {[
                        { label: "Product Costs (COGS)", amount: 634320, percentage: 60.0 },
                        { label: "Marketplace Fees", amount: 127000, percentage: 12.0 },
                        { label: "Shipping & Fulfillment", amount: 84600, percentage: 8.0 },
                        { label: "Storage & Warehouse", amount: 31716, percentage: 3.0 },
                        { label: "Marketing & Advertising", amount: 52860, percentage: 5.0 },
                        { label: "Operating Expenses", amount: 42300, percentage: 4.0 },
                        { label: "Other", amount: 21144, percentage: 2.0 },
                      ].map((item, index) => (
                        <div key={index}>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span>{item.label}</span>
                            <span className="font-semibold">
                              ${item.amount.toLocaleString()} ({item.percentage}%)
                            </span>
                          </div>
                          <Progress value={item.percentage * 1.67} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Margin Analysis by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="margin" fill="#82ca9d" name="Margin %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory Analytics */}
          <TabsContent value="inventory" className="space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Avg Turnover Rate</p>
                  <p className="text-2xl font-semibold">7.2x</p>
                  <p className="text-xs text-green-600 mt-1">Above target (6x)</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Days to Sell</p>
                  <p className="text-2xl font-semibold">51 days</p>
                  <p className="text-xs text-muted-foreground mt-1">Weighted average</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Dead Stock Value</p>
                  <p className="text-2xl font-semibold text-red-600">$45,000</p>
                  <p className="text-xs text-muted-foreground mt-1">4.2% of inventory</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Stock-Out Events</p>
                  <p className="text-2xl font-semibold">23</p>
                  <p className="text-xs text-yellow-600 mt-1">Lost sales: ~$18K</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Inventory Turnover Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventoryTurnover.map((item, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span>{item.category}</span>
                        <Badge 
                          variant={
                            item.category === "Fast Movers" ? "default" :
                            item.category === "Dead Stock" ? "destructive" : "secondary"
                          }
                        >
                          {item.turnover}x turnover
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Days to Sell</p>
                          <p className="font-semibold">{item.daysToSell} days</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Inventory Value</p>
                          <p className="font-semibold">${(item.value / 1000).toFixed(0)}K</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Action</p>
                          <p className="text-xs">
                            {item.category === "Dead Stock" && "Clearance sale"}
                            {item.category === "Slow Movers" && "Reduce orders"}
                            {item.category === "Fast Movers" && "Increase stock"}
                            {item.category === "Normal" && "Maintain"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Forecasting */}
          <TabsContent value="forecasting" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  AI-Powered Demand Forecasting
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Zap className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold mb-2">Predictive Insights</p>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          <li>• Next 30 days: Expected 2,345 orders ($326,000 revenue)</li>
                          <li>• High demand products: 12 items require immediate reorder</li>
                          <li>• Seasonal trend: 23% increase expected in Q4</li>
                          <li>• Stock-out risk: 5 products projected to run out in 14 days</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-4">Recommended Purchase Orders</h4>
                    <div className="space-y-3">
                      {[
                        { product: "Samsung 65\" TV", current: 2, forecast: 45, reorder: 50, urgency: "high" },
                        { product: "Bluetooth Headphones", current: 23, forecast: 120, reorder: 150, urgency: "medium" },
                        { product: "Gaming Keyboard", current: 8, forecast: 78, reorder: 100, urgency: "high" },
                        { product: "Fitness Tracker", current: 45, forecast: 95, reorder: 80, urgency: "low" },
                      ].map((item, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span>{item.product}</span>
                            <Badge 
                              variant={
                                item.urgency === "high" ? "destructive" :
                                item.urgency === "medium" ? "secondary" : "outline"
                              }
                            >
                              {item.urgency} priority
                            </Badge>
                          </div>
                          <div className="grid grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Current Stock</p>
                              <p className="font-semibold">{item.current} units</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">30-Day Forecast</p>
                              <p className="font-semibold">{item.forecast} units</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Recommended Order</p>
                              <p className="font-semibold text-green-600">{item.reorder} units</p>
                            </div>
                            <div>
                              <Button size="sm" className="w-full">Create PO</Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Marketplace Comparison */}
          <TabsContent value="marketplace" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Marketplace Performance Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {marketplacePerformance.map((mp, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-muted-foreground" />
                          <span className="font-semibold">{mp.marketplace}</span>
                        </div>
                        <Badge variant="outline">{mp.margin}% margin</Badge>
                      </div>
                      <div className="grid grid-cols-5 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Revenue</p>
                          <p className="font-semibold">${(mp.revenue / 1000).toFixed(0)}K</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Orders</p>
                          <p className="font-semibold">{mp.orders.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Avg Order</p>
                          <p className="font-semibold">${mp.avgOrder.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Fees Paid</p>
                          <p className="font-semibold text-red-600">${(mp.fees / 1000).toFixed(0)}K</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Fee Rate</p>
                          <p className="font-semibold">{((mp.fees / mp.revenue) * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fee Comparison Chart</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={marketplacePerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="marketplace" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                    <Bar dataKey="fees" fill="#ff8042" name="Fees" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
