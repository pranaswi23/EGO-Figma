import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { ArrowLeft, BarChart3, TrendingUp, TrendingDown, DollarSign, Eye, ShoppingCart, Target, Globe, Store, Calendar, Download } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AnalyticsProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
  selectedSellerAccount?: string | 'all';
}

interface AnalyticsData {
  period: string;
  sales: number;
  pageViews: number;
  conversionRate: number;
  revenue: number;
}

interface ProductAnalytics {
  id: string;
  title: string;
  sku: string;
  image: string;
  totalSales: number;
  totalRevenue: number;
  totalPageViews: number;
  conversionRate: number;
  regions: {
    [region: string]: {
      sales: number;
      revenue: number;
      pageViews: number;
      conversionRate: number;
      marketplaces: {
        [marketplace: string]: {
          sales: number;
          revenue: number;
          pageViews: number;
          conversionRate: number;
        };
      };
    };
  };
}

const mockAnalyticsData: AnalyticsData[] = [
  { period: 'Jan', sales: 845, pageViews: 12450, conversionRate: 6.8, revenue: 125670 },
  { period: 'Feb', sales: 1230, pageViews: 18200, conversionRate: 6.7, revenue: 189450 },
  { period: 'Mar', sales: 1580, pageViews: 22100, conversionRate: 7.1, revenue: 234800 },
  { period: 'Apr', sales: 1290, pageViews: 19800, conversionRate: 6.5, revenue: 198750 },
  { period: 'May', sales: 1670, pageViews: 24500, conversionRate: 6.8, revenue: 267890 },
  { period: 'Jun', sales: 1890, pageViews: 28900, conversionRate: 6.5, revenue: 312450 },
  { period: 'Jul', sales: 2100, pageViews: 31200, conversionRate: 6.7, revenue: 341200 },
  { period: 'Aug', sales: 1950, pageViews: 29800, conversionRate: 6.5, revenue: 324780 },
  { period: 'Sep', sales: 2250, pageViews: 34100, conversionRate: 6.6, revenue: 378900 },
  { period: 'Oct', sales: 2380, pageViews: 36200, conversionRate: 6.6, revenue: 398450 },
  { period: 'Nov', sales: 2890, pageViews: 42800, conversionRate: 6.8, revenue: 467890 },
  { period: 'Dec', sales: 3450, pageViews: 51200, conversionRate: 6.7, revenue: 556780 }
];

const marketplaceData = [
  { name: 'Amazon', value: 45, sales: 12450, revenue: 234500 },
  { name: 'Walmart', value: 23, sales: 6780, revenue: 123400 },
  { name: 'eBay', value: 18, sales: 5200, revenue: 89600 },
  { name: 'TikTok', value: 8, sales: 2340, revenue: 45600 },
  { name: 'Others', value: 6, sales: 1780, revenue: 34500 }
];

const regionData = [
  { name: 'US', value: 52, sales: 15670, revenue: 289400 },
  { name: 'Canada', value: 18, sales: 5230, revenue: 98600 },
  { name: 'UK & EU', value: 16, sales: 4890, revenue: 87300 },
  { name: 'Australia', value: 8, sales: 2340, revenue: 43200 },
  { name: 'Others', value: 6, sales: 1870, revenue: 34500 }
];

const mockProductAnalytics: ProductAnalytics[] = [
  {
    id: '1',
    title: '65" UHD Samsung Television Quantum 4K Pro WiFi Alexa Voice',
    sku: 'SAMSQ65-4K',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWxldmlzaW9uJTIwdGVjaHxlbnwxfHx8fDE3NTk0MTYxNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    totalSales: 234,
    totalRevenue: 187066,
    totalPageViews: 45670,
    conversionRate: 5.1,
    regions: {
      'US': {
        sales: 134,
        revenue: 107200,
        pageViews: 25400,
        conversionRate: 5.3,
        marketplaces: {
          'Amazon': { sales: 78, revenue: 62400, pageViews: 14200, conversionRate: 5.5 },
          'Walmart': { sales: 34, revenue: 27200, pageViews: 7800, conversionRate: 4.4 },
          'eBay': { sales: 22, revenue: 17600, pageViews: 3400, conversionRate: 6.5 }
        }
      },
      'Canada': {
        sales: 56,
        revenue: 44800,
        pageViews: 12300,
        conversionRate: 4.6,
        marketplaces: {
          'Amazon': { sales: 45, revenue: 36000, pageViews: 9800, conversionRate: 4.6 },
          'eBay': { sales: 11, revenue: 8800, pageViews: 2500, conversionRate: 4.4 }
        }
      }
    }
  },
  {
    id: '2',
    title: 'Wireless Bluetooth Headphones Premium Sound Quality',
    sku: 'WBH-PREM-001',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aXJlbGVzcyUyMGhlYWRwaG9uZXN8ZW58MXx8fHwxNzU5NDE2MTc2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    totalSales: 567,
    totalRevenue: 113400,
    totalPageViews: 89450,
    conversionRate: 6.3,
    regions: {
      'US': {
        sales: 324,
        revenue: 64800,
        pageViews: 51200,
        conversionRate: 6.3,
        marketplaces: {
          'Amazon': { sales: 189, revenue: 37800, pageViews: 28900, conversionRate: 6.5 },
          'eBay': { sales: 87, revenue: 17400, pageViews: 14200, conversionRate: 6.1 },
          'TikTok': { sales: 48, revenue: 9600, pageViews: 8100, conversionRate: 5.9 }
        }
      },
      'Canada': {
        sales: 143,
        revenue: 28600,
        pageViews: 22800,
        conversionRate: 6.3,
        marketplaces: {
          'Amazon': { sales: 98, revenue: 19600, pageViews: 15600, conversionRate: 6.3 },
          'eBay': { sales: 45, revenue: 9000, pageViews: 7200, conversionRate: 6.3 }
        }
      }
    }
  }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function Analytics({ onBack, selectedRegion, selectedMarketplaces, selectedSellerAccount = 'all' }: AnalyticsProps) {
  const [dateRange, setDateRange] = useState('last-12-months');
  const [viewType, setViewType] = useState('overview');
  const [selectedProduct, setSelectedProduct] = useState<string>('all');

  const exportData = () => {
    const csvContent = [
      ['Period', 'Sales', 'Revenue', 'Page Views', 'Conversion Rate'],
      ...mockAnalyticsData.map(item => [
        item.period,
        item.sales.toString(),
        `$${item.revenue.toFixed(2)}`,
        item.pageViews.toString(),
        `${item.conversionRate}%`
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_${selectedRegion}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const calculateTotals = () => {
    const totalSales = mockAnalyticsData.reduce((sum, item) => sum + item.sales, 0);
    const totalRevenue = mockAnalyticsData.reduce((sum, item) => sum + item.revenue, 0);
    const totalPageViews = mockAnalyticsData.reduce((sum, item) => sum + item.pageViews, 0);
    const avgConversionRate = mockAnalyticsData.reduce((sum, item) => sum + item.conversionRate, 0) / mockAnalyticsData.length;

    return { totalSales, totalRevenue, totalPageViews, avgConversionRate };
  };

  const totals = calculateTotals();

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
              <BarChart3 className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last-7-days">Last 7 Days</SelectItem>
                <SelectItem value="last-30-days">Last 30 Days</SelectItem>
                <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                <SelectItem value="last-12-months">Last 12 Months</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="mr-2 h-3 w-3" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.totalSales.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline h-3 w-3 mr-1" />
                +12.5% from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totals.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline h-3 w-3 mr-1" />
                +8.3% from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Page Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.totalPageViews.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline h-3 w-3 mr-1" />
                +15.2% from last period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totals.avgConversionRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                <TrendingDown className="inline h-3 w-3 mr-1" />
                -0.3% from last period
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="marketplaces">Marketplaces</TabsTrigger>
            <TabsTrigger value="regions">Regions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Sales Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Sales & Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={mockAnalyticsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="sales" fill="#8884d8" name="Sales (Units)" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={3} name="Revenue ($)" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-6">
              {/* Conversion Rate Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Rate Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockAnalyticsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="conversionRate" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Page Views */}
              <Card>
                <CardHeader>
                  <CardTitle>Page Views</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={mockAnalyticsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="pageViews" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  {mockProductAnalytics.map(product => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.title.substring(0, 50)}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Product Performance Cards */}
            <div className="grid gap-6">
              {mockProductAnalytics.map((product) => (
                <Card key={product.id}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1">{product.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mb-2">SKU: {product.sku}</p>
                        <div className="flex gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-semibold">{product.totalSales}</p>
                            <p className="text-xs text-muted-foreground">Sales</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-semibold">${product.totalRevenue.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">Revenue</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-semibold">{product.totalPageViews.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">Page Views</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-semibold">{product.conversionRate}%</p>
                            <p className="text-xs text-muted-foreground">Conversion</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="regions" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="regions">By Region</TabsTrigger>
                        <TabsTrigger value="marketplaces">By Marketplace</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="regions" className="space-y-4">
                        {Object.entries(product.regions).map(([region, data]) => (
                          <div key={region} className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-3">{region}</h4>
                            <div className="grid grid-cols-4 gap-4 mb-4">
                              <div className="text-center">
                                <p className="font-semibold">{data.sales}</p>
                                <p className="text-xs text-muted-foreground">Sales</p>
                              </div>
                              <div className="text-center">
                                <p className="font-semibold">${data.revenue.toLocaleString()}</p>
                                <p className="text-xs text-muted-foreground">Revenue</p>
                              </div>
                              <div className="text-center">
                                <p className="font-semibold">{data.pageViews.toLocaleString()}</p>
                                <p className="text-xs text-muted-foreground">Views</p>
                              </div>
                              <div className="text-center">
                                <p className="font-semibold">{data.conversionRate}%</p>
                                <p className="text-xs text-muted-foreground">Conversion</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                              {Object.entries(data.marketplaces).map(([marketplace, mpData]) => (
                                <div key={marketplace} className="text-center p-2 bg-muted rounded">
                                  <p className="font-medium text-sm">{marketplace}</p>
                                  <p className="text-xs">{mpData.sales} sales</p>
                                  <p className="text-xs text-muted-foreground">${mpData.revenue.toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="marketplaces" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Distribution by Marketplace</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={marketplaceData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {marketplaceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Marketplace Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-80">
                    <div className="space-y-4">
                      {marketplaceData.map((marketplace, index) => (
                        <div key={marketplace.name} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <div>
                              <p className="font-medium">{marketplace.name}</p>
                              <p className="text-sm text-muted-foreground">{marketplace.sales} sales</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${marketplace.revenue.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">{marketplace.value}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="regions" className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Distribution by Region</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={regionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {regionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Regional Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-80">
                    <div className="space-y-4">
                      {regionData.map((region, index) => (
                        <div key={region.name} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-4 h-4 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <div>
                              <p className="font-medium">{region.name}</p>
                              <p className="text-sm text-muted-foreground">{region.sales} sales</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${region.revenue.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">{region.value}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}