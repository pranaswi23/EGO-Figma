import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Separator } from "./ui/separator";
import { Checkbox } from "./ui/checkbox";
import { 
  ArrowLeft, Plus, Save, Trash2, Edit, LayoutDashboard, 
  GripVertical, X, TrendingUp, DollarSign, Package, 
  ShoppingCart, BarChart3, PieChart, LineChart, Users,
  Copy, Download, Settings, Eye, Grid3x3, Filter,
  MousePointer, Activity, Target, TrendingDown
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { LineChart as RechartsLine, Line, BarChart as RechartsBar, Bar, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts";
import { loadLiveBrands } from "../utils/inventoryService";

interface CustomDashboardBuilderProps {
  onBack: () => void;
}

interface WidgetFilter {
  type: "global" | "region" | "brand" | "sku" | "marketplace";
  value?: string;
}

interface WidgetConfig {
  metric: string;
  filter: WidgetFilter;
  timeRange: "24h" | "7d" | "30d" | "90d" | "1y";
  comparison: boolean;
}

interface Widget {
  id: string;
  type: string;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: WidgetConfig;
}

interface Dashboard {
  id: string;
  name: string;
  description: string;
  widgets: Widget[];
  createdAt: string;
  lastModified: string;
}

// Available metrics for different widget types
const METRICS = {
  metric: [
    { id: "revenue", name: "Revenue", icon: DollarSign },
    { id: "orders", name: "Orders", icon: ShoppingCart },
    { id: "views", name: "Product Views", icon: Eye },
    { id: "ctr", name: "Click-Through Rate", icon: MousePointer },
    { id: "conversion", name: "Conversion Rate", icon: Target },
    { id: "units_sold", name: "Units Sold", icon: Package },
    { id: "sessions", name: "Sessions", icon: Activity },
    { id: "aov", name: "Average Order Value", icon: DollarSign },
  ],
  chart: [
    { id: "revenue_trend", name: "Revenue Trend", icon: LineChart },
    { id: "order_volume", name: "Order Volume", icon: BarChart3 },
    { id: "traffic", name: "Traffic", icon: TrendingUp },
    { id: "conversion_funnel", name: "Conversion Funnel", icon: Target },
    { id: "top_products", name: "Top Products", icon: Package },
    { id: "marketplace_split", name: "Marketplace Split", icon: PieChart },
    { id: "category_performance", name: "Category Performance", icon: BarChart3 },
  ]
};

// Mock data generator based on configuration
const generateMockData = (metric: string, filter: WidgetFilter, timeRange: string) => {
  const baseMultiplier = 
    filter.type === "global" ? 1 :
    filter.type === "region" ? 0.7 :
    filter.type === "brand" ? 0.4 :
    filter.type === "sku" ? 0.1 : 0.8;

  switch (metric) {
    case "revenue":
      return {
        value: `$${(125430 * baseMultiplier).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: "+12.5%",
        trend: "up" as const
      };
    case "orders":
      return {
        value: Math.floor(1245 * baseMultiplier).toLocaleString(),
        change: "+8.2%",
        trend: "up" as const
      };
    case "views":
      return {
        value: Math.floor(45680 * baseMultiplier).toLocaleString(),
        change: "+15.3%",
        trend: "up" as const
      };
    case "ctr":
      return {
        value: `${(3.45 * (baseMultiplier + 0.5)).toFixed(2)}%`,
        change: "+0.4%",
        trend: "up" as const
      };
    case "conversion":
      return {
        value: `${(2.8 * (baseMultiplier + 0.5)).toFixed(2)}%`,
        change: "-0.2%",
        trend: "down" as const
      };
    case "units_sold":
      return {
        value: Math.floor(2847 * baseMultiplier).toLocaleString(),
        change: "+18.9%",
        trend: "up" as const
      };
    case "sessions":
      return {
        value: Math.floor(38920 * baseMultiplier).toLocaleString(),
        change: "+22.1%",
        trend: "up" as const
      };
    case "aov":
      return {
        value: `$${(89.50 * (baseMultiplier + 0.3)).toFixed(2)}`,
        change: "+5.2%",
        trend: "up" as const
      };
    default:
      return { value: "0", change: "0%", trend: "up" as const };
  }
};

const generateChartData = (metric: string, filter: WidgetFilter) => {
  const baseMultiplier = 
    filter.type === "global" ? 1 :
    filter.type === "region" ? 0.7 :
    filter.type === "brand" ? 0.4 :
    filter.type === "sku" ? 0.1 : 0.8;

  if (metric === "revenue_trend" || metric === "order_volume" || metric === "traffic") {
    return [
      { name: "Jan", value: Math.floor(4000 * baseMultiplier), orders: Math.floor(240 * baseMultiplier) },
      { name: "Feb", value: Math.floor(3000 * baseMultiplier), orders: Math.floor(198 * baseMultiplier) },
      { name: "Mar", value: Math.floor(5000 * baseMultiplier), orders: Math.floor(320 * baseMultiplier) },
      { name: "Apr", value: Math.floor(4500 * baseMultiplier), orders: Math.floor(280 * baseMultiplier) },
      { name: "May", value: Math.floor(6000 * baseMultiplier), orders: Math.floor(390 * baseMultiplier) },
      { name: "Jun", value: Math.floor(5500 * baseMultiplier), orders: Math.floor(350 * baseMultiplier) },
    ];
  }

  if (metric === "top_products" || metric === "category_performance") {
    return [
      { name: "Product A", value: Math.floor(450 * baseMultiplier) },
      { name: "Product B", value: Math.floor(320 * baseMultiplier) },
      { name: "Product C", value: Math.floor(280 * baseMultiplier) },
      { name: "Product D", value: Math.floor(180 * baseMultiplier) },
      { name: "Product E", value: Math.floor(150 * baseMultiplier) },
    ];
  }

  if (metric === "marketplace_split") {
    return [
      { name: "Amazon", value: Math.floor(45 * baseMultiplier) },
      { name: "eBay", value: Math.floor(25 * baseMultiplier) },
      { name: "Walmart", value: Math.floor(20 * baseMultiplier) },
      { name: "Shopify", value: Math.floor(10 * baseMultiplier) },
    ];
  }

  return [];
};

export default function CustomDashboardBuilder({ onBack }: CustomDashboardBuilderProps) {
  const [dashboards, setDashboards] = useState<Dashboard[]>([
    {
      id: "dash-1",
      name: "Sales Overview",
      description: "Key sales metrics and performance",
      widgets: [
        {
          id: "w1",
          type: "metric",
          title: "Global Revenue",
          position: { x: 20, y: 20 },
          size: { width: 300, height: 180 },
          config: {
            metric: "revenue",
            filter: { type: "global" },
            timeRange: "30d",
            comparison: true
          }
        },
        {
          id: "w2",
          type: "metric",
          title: "Total Orders",
          position: { x: 340, y: 20 },
          size: { width: 300, height: 180 },
          config: {
            metric: "orders",
            filter: { type: "global" },
            timeRange: "30d",
            comparison: true
          }
        },
        {
          id: "w3",
          type: "chart-line",
          title: "Revenue Trend",
          position: { x: 20, y: 220 },
          size: { width: 620, height: 300 },
          config: {
            metric: "revenue_trend",
            filter: { type: "global" },
            timeRange: "30d",
            comparison: false
          }
        }
      ],
      createdAt: "2025-01-15",
      lastModified: "2025-01-15"
    }
  ]);

  const [selectedDashboard, setSelectedDashboard] = useState<Dashboard | null>(dashboards[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [showWidgetLibrary, setShowWidgetLibrary] = useState(false);
  const [showNewDashboardDialog, setShowNewDashboardDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [brands, setBrands] = useState<any[]>([]);

  // Load brands for filter dropdown
  useEffect(() => {
    const fetchBrands = async () => {
      const liveBrands = await loadLiveBrands();
      setBrands(liveBrands);
    };
    fetchBrands();
  }, []);

  const widgetTypes = [
    { id: "metric", name: "Metric Card", icon: TrendingUp, description: "Display a single KPI with trend" },
    { id: "chart-line", name: "Line Chart", icon: LineChart, description: "Time series data visualization" },
    { id: "chart-bar", name: "Bar Chart", icon: BarChart3, description: "Compare values across categories" },
    { id: "chart-pie", name: "Pie Chart", icon: PieChart, description: "Show proportions and percentages" },
    { id: "chart-area", name: "Area Chart", icon: LineChart, description: "Cumulative trends over time" },
  ];

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  const addWidget = (type: string) => {
    if (!selectedDashboard) return;

    const defaultMetric = type === "metric" ? "revenue" : "revenue_trend";

    const newWidget: Widget = {
      id: `w${Date.now()}`,
      type,
      title: `New ${type}`,
      position: { x: 50, y: 50 },
      size: { 
        width: type === "metric" ? 300 : 500, 
        height: type === "metric" ? 180 : 300 
      },
      config: {
        metric: defaultMetric,
        filter: { type: "global" },
        timeRange: "30d",
        comparison: true
      }
    };

    const updatedDashboard = {
      ...selectedDashboard,
      widgets: [...selectedDashboard.widgets, newWidget],
      lastModified: new Date().toISOString().split('T')[0]
    };

    setDashboards(dashboards.map(d => d.id === selectedDashboard.id ? updatedDashboard : d));
    setSelectedDashboard(updatedDashboard);
    setShowWidgetLibrary(false);
    
    // Auto-open config for new widget
    setSelectedWidget(newWidget);
    setShowConfigDialog(true);
    toast.success("Widget added - configure it now");
  };

  const removeWidget = (widgetId: string) => {
    if (!selectedDashboard) return;

    const updatedDashboard = {
      ...selectedDashboard,
      widgets: selectedDashboard.widgets.filter(w => w.id !== widgetId)
    };

    setDashboards(dashboards.map(d => d.id === selectedDashboard.id ? updatedDashboard : d));
    setSelectedDashboard(updatedDashboard);
    toast.success("Widget removed");
  };

  const updateWidget = (widgetId: string, updates: Partial<Widget>) => {
    if (!selectedDashboard) return;

    const updatedDashboard = {
      ...selectedDashboard,
      widgets: selectedDashboard.widgets.map(w =>
        w.id === widgetId ? { ...w, ...updates } : w
      ),
      lastModified: new Date().toISOString().split('T')[0]
    };

    setDashboards(dashboards.map(d => d.id === selectedDashboard.id ? updatedDashboard : d));
    setSelectedDashboard(updatedDashboard);
  };

  const handleMouseDown = (e: React.MouseEvent, widgetId: string) => {
    if (!isEditing) return;

    const widget = selectedDashboard?.widgets.find(w => w.id === widgetId);
    if (!widget) return;

    setDraggedWidget(widgetId);
    setDragOffset({
      x: e.clientX - widget.position.x,
      y: e.clientY - widget.position.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedWidget || !isEditing) return;

    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;

    updateWidget(draggedWidget, {
      position: { x: Math.max(0, newX), y: Math.max(0, newY) }
    });
  };

  const handleMouseUp = () => {
    setDraggedWidget(null);
  };

  const createNewDashboard = (name: string, description: string) => {
    const newDashboard: Dashboard = {
      id: `dash-${Date.now()}`,
      name,
      description,
      widgets: [],
      createdAt: new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString().split('T')[0]
    };

    setDashboards([...dashboards, newDashboard]);
    setSelectedDashboard(newDashboard);
    setShowNewDashboardDialog(false);
    toast.success("Dashboard created");
  };

  const deleteDashboard = (dashboardId: string) => {
    setDashboards(dashboards.filter(d => d.id !== dashboardId));
    if (selectedDashboard?.id === dashboardId) {
      setSelectedDashboard(dashboards.find(d => d.id !== dashboardId) || null);
    }
    toast.success("Dashboard deleted");
  };

  const duplicateDashboard = (dashboard: Dashboard) => {
    const newDashboard: Dashboard = {
      ...dashboard,
      id: `dash-${Date.now()}`,
      name: `${dashboard.name} (Copy)`,
      createdAt: new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString().split('T')[0],
      widgets: dashboard.widgets.map(w => ({ ...w, id: `w${Date.now()}-${Math.random()}` }))
    };

    setDashboards([...dashboards, newDashboard]);
    toast.success("Dashboard duplicated");
  };

  const getFilterLabel = (filter: WidgetFilter) => {
    if (filter.type === "global") return "Global";
    if (filter.type === "region") return `Region: ${filter.value || "All"}`;
    if (filter.type === "brand") return `Brand: ${filter.value || "All"}`;
    if (filter.type === "sku") return `SKU: ${filter.value || "All"}`;
    if (filter.type === "marketplace") return `Marketplace: ${filter.value || "All"}`;
    return "Global";
  };

  const renderWidget = (widget: Widget) => {
    const metricData = generateMockData(widget.config.metric, widget.config.filter, widget.config.timeRange);
    const chartData = generateChartData(widget.config.metric, widget.config.filter);

    switch (widget.type) {
      case "metric":
        const metricInfo = METRICS.metric.find(m => m.id === widget.config.metric);
        const MetricIcon = metricInfo?.icon || TrendingUp;

        return (
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <MetricIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{widget.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {getFilterLabel(widget.config.filter)} • {widget.config.timeRange}
                    </p>
                  </div>
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowConfigDialog(true);
                    }}
                  >
                    <Settings className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-3xl">{metricData.value}</div>
                <div className="flex items-center gap-2">
                  <Badge variant={metricData.trend === "up" ? "default" : "destructive"}>
                    {metricData.trend === "up" ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {metricData.change}
                  </Badge>
                  <span className="text-xs text-muted-foreground">vs last period</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case "chart-line":
        return (
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{widget.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {getFilterLabel(widget.config.filter)} • {widget.config.timeRange}
                  </p>
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowConfigDialog(true);
                    }}
                  >
                    <Settings className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={widget.size.height - 100}>
                <RechartsLine data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
                </RechartsLine>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );

      case "chart-bar":
        return (
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{widget.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {getFilterLabel(widget.config.filter)} • {widget.config.timeRange}
                  </p>
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowConfigDialog(true);
                    }}
                  >
                    <Settings className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={widget.size.height - 100}>
                <RechartsBar data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </RechartsBar>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );

      case "chart-pie":
        return (
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{widget.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {getFilterLabel(widget.config.filter)} • {widget.config.timeRange}
                  </p>
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowConfigDialog(true);
                    }}
                  >
                    <Settings className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={widget.size.height - 100}>
                <RechartsPie>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );

      case "chart-area":
        return (
          <Card className="h-full">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-sm">{widget.title}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {getFilterLabel(widget.config.filter)} • {widget.config.timeRange}
                  </p>
                </div>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowConfigDialog(true);
                    }}
                  >
                    <Settings className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={widget.size.height - 100}>
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Area type="monotone" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );

      default:
        return <div>Unknown widget type</div>;
    }
  };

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
                <h1 className="text-lg flex items-center gap-2">
                  <LayoutDashboard className="h-5 w-5" />
                  Custom Dashboard Builder
                </h1>
                <p className="text-sm text-muted-foreground">
                  Create and manage custom dashboards with drag-and-drop widgets
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowNewDashboardDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Dashboard
              </Button>
              {isEditing && (
                <Button onClick={() => setShowWidgetLibrary(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Widget
                </Button>
              )}
              {selectedDashboard && (
                <Button 
                  variant={isEditing ? "default" : "outline"}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? <Save className="mr-2 h-4 w-4" /> : <Edit className="mr-2 h-4 w-4" />}
                  {isEditing ? "Done Editing" : "Edit Dashboard"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar - Dashboard List */}
          <div className="col-span-3 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">My Dashboards</CardTitle>
                <CardDescription>
                  {dashboards.length} dashboard{dashboards.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {dashboards.map((dashboard) => (
                  <div
                    key={dashboard.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedDashboard?.id === dashboard.id
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                    onClick={() => setSelectedDashboard(dashboard)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{dashboard.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {dashboard.widgets.length} widget{dashboard.widgets.length !== 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Modified {dashboard.lastModified}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateDashboard(dashboard);
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDashboard(dashboard.id);
                          }}
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {isEditing && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Quick Add</CardTitle>
                  <CardDescription>Common widget types</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {widgetTypes.slice(0, 4).map((type) => {
                    const Icon = type.icon;
                    return (
                      <Button
                        key={type.id}
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => addWidget(type.id)}
                      >
                        <Icon className="mr-2 h-4 w-4" />
                        {type.name}
                      </Button>
                    );
                  })}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Canvas */}
          <div className="col-span-9">
            {selectedDashboard ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{selectedDashboard.name}</CardTitle>
                      <CardDescription>{selectedDashboard.description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isEditing && (
                        <>
                          <Button variant="outline" size="sm">
                            <Download className="mr-2 h-4 w-4" />
                            Export
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Dashboard Canvas */}
                  <div 
                    className="relative min-h-[600px] border-2 border-dashed rounded-lg p-4 bg-muted/20"
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    {selectedDashboard.widgets.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-[600px] text-center">
                        <LayoutDashboard className="h-16 w-16 text-muted-foreground mb-4" />
                        <h3 className="text-lg mb-2">No widgets yet</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Add widgets to start building your dashboard
                        </p>
                        <Button onClick={() => setShowWidgetLibrary(true)}>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Your First Widget
                        </Button>
                      </div>
                    ) : (
                      selectedDashboard.widgets.map((widget) => (
                        <div
                          key={widget.id}
                          className="absolute group"
                          style={{
                            left: widget.position.x,
                            top: widget.position.y,
                            width: widget.size.width,
                            height: widget.size.height,
                            cursor: isEditing ? (draggedWidget === widget.id ? 'grabbing' : 'grab') : 'default'
                          }}
                        >
                          {isEditing && (
                            <div 
                              className="absolute -top-8 left-0 right-0 flex items-center justify-between bg-primary text-primary-foreground px-2 py-1 rounded-t-md opacity-0 group-hover:opacity-100 transition-opacity z-10 cursor-grab"
                              onMouseDown={(e) => handleMouseDown(e, widget.id)}
                            >
                              <div className="flex items-center gap-2">
                                <GripVertical className="h-4 w-4" />
                                <span className="text-xs">{widget.title}</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 hover:bg-primary-foreground/20"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeWidget(widget.id);
                                }}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                          {renderWidget(widget)}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center h-[600px] text-center">
                  <LayoutDashboard className="h-16 w-16 text-muted-foreground mb-4" />
                  <h3 className="text-lg mb-2">No Dashboard Selected</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Select a dashboard from the sidebar or create a new one
                  </p>
                  <Button onClick={() => setShowNewDashboardDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Dashboard
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Widget Library Dialog */}
      <Dialog open={showWidgetLibrary} onOpenChange={setShowWidgetLibrary}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Widget Library</DialogTitle>
            <DialogDescription>
              Choose a widget type to add to your dashboard
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-4">
            {widgetTypes.map((type) => {
              const Icon = type.icon;
              return (
                <Card
                  key={type.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => addWidget(type.id)}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{type.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {type.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Widget Configuration Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Configure Widget</DialogTitle>
            <DialogDescription>
              Set up what metrics to track and how to filter data
            </DialogDescription>
          </DialogHeader>
          {selectedWidget && (
            <div className="space-y-6 mt-4">
              {/* Widget Title */}
              <div className="space-y-2">
                <Label>Widget Title</Label>
                <Input
                  value={selectedWidget.title}
                  onChange={(e) => setSelectedWidget({ ...selectedWidget, title: e.target.value })}
                  placeholder="Enter widget title"
                />
              </div>

              {/* Metric Selection */}
              <div className="space-y-2">
                <Label>Metric to Track</Label>
                <Select
                  value={selectedWidget.config.metric}
                  onValueChange={(value) =>
                    setSelectedWidget({
                      ...selectedWidget,
                      config: { ...selectedWidget.config, metric: value }
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(selectedWidget.type === "metric" ? METRICS.metric : METRICS.chart).map((metric) => {
                      const Icon = metric.icon;
                      return (
                        <SelectItem key={metric.id} value={metric.id}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {metric.name}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Filter Type */}
              <div className="space-y-2">
                <Label>Filter By</Label>
                <Select
                  value={selectedWidget.config.filter.type}
                  onValueChange={(value: any) =>
                    setSelectedWidget({
                      ...selectedWidget,
                      config: {
                        ...selectedWidget.config,
                        filter: { type: value, value: undefined }
                      }
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="global">Global (All Data)</SelectItem>
                    <SelectItem value="region">By Region</SelectItem>
                    <SelectItem value="brand">By Brand</SelectItem>
                    <SelectItem value="sku">By SKU</SelectItem>
                    <SelectItem value="marketplace">By Marketplace</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Filter Value */}
              {selectedWidget.config.filter.type !== "global" && (
                <div className="space-y-2">
                  <Label>
                    {selectedWidget.config.filter.type === "region" && "Select Region"}
                    {selectedWidget.config.filter.type === "brand" && "Select Brand"}
                    {selectedWidget.config.filter.type === "sku" && "Enter SKU"}
                    {selectedWidget.config.filter.type === "marketplace" && "Select Marketplace"}
                  </Label>
                  {selectedWidget.config.filter.type === "region" ? (
                    <Select
                      value={selectedWidget.config.filter.value}
                      onValueChange={(value) =>
                        setSelectedWidget({
                          ...selectedWidget,
                          config: {
                            ...selectedWidget.config,
                            filter: { ...selectedWidget.config.filter, value }
                          }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="us">United States</SelectItem>
                        <SelectItem value="canada">Canada</SelectItem>
                        <SelectItem value="uk-eu">UK & EU</SelectItem>
                        <SelectItem value="japan">Japan</SelectItem>
                        <SelectItem value="australia">Australia</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : selectedWidget.config.filter.type === "brand" ? (
                    <Select
                      value={selectedWidget.config.filter.value}
                      onValueChange={(value) =>
                        setSelectedWidget({
                          ...selectedWidget,
                          config: {
                            ...selectedWidget.config,
                            filter: { ...selectedWidget.config.filter, value }
                          }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.length === 0 ? (
                          <SelectItem value="no-brands" disabled>
                            No brands available
                          </SelectItem>
                        ) : (
                          brands.map((brand) => (
                            <SelectItem key={brand.id} value={brand.id}>
                              {brand.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  ) : selectedWidget.config.filter.type === "marketplace" ? (
                    <Select
                      value={selectedWidget.config.filter.value}
                      onValueChange={(value) =>
                        setSelectedWidget({
                          ...selectedWidget,
                          config: {
                            ...selectedWidget.config,
                            filter: { ...selectedWidget.config.filter, value }
                          }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select marketplace" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="amazon">Amazon</SelectItem>
                        <SelectItem value="walmart">Walmart</SelectItem>
                        <SelectItem value="ebay">eBay</SelectItem>
                        <SelectItem value="shopify">Shopify</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      value={selectedWidget.config.filter.value || ""}
                      onChange={(e) =>
                        setSelectedWidget({
                          ...selectedWidget,
                          config: {
                            ...selectedWidget.config,
                            filter: { ...selectedWidget.config.filter, value: e.target.value }
                          }
                        })
                      }
                      placeholder="Enter SKU"
                    />
                  )}
                </div>
              )}

              <Separator />

              {/* Time Range */}
              <div className="space-y-2">
                <Label>Time Range</Label>
                <Select
                  value={selectedWidget.config.timeRange}
                  onValueChange={(value: any) =>
                    setSelectedWidget({
                      ...selectedWidget,
                      config: { ...selectedWidget.config, timeRange: value }
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24h">Last 24 Hours</SelectItem>
                    <SelectItem value="7d">Last 7 Days</SelectItem>
                    <SelectItem value="30d">Last 30 Days</SelectItem>
                    <SelectItem value="90d">Last 90 Days</SelectItem>
                    <SelectItem value="1y">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Comparison Toggle */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="comparison"
                  checked={selectedWidget.config.comparison}
                  onCheckedChange={(checked) =>
                    setSelectedWidget({
                      ...selectedWidget,
                      config: { ...selectedWidget.config, comparison: checked as boolean }
                    })
                  }
                />
                <label htmlFor="comparison" className="text-sm cursor-pointer">
                  Show comparison to previous period
                </label>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-end pt-4">
                <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    updateWidget(selectedWidget.id, selectedWidget);
                    setShowConfigDialog(false);
                    toast.success("Widget configured");
                  }}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save Configuration
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* New Dashboard Dialog */}
      <Dialog open={showNewDashboardDialog} onOpenChange={setShowNewDashboardDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Dashboard</DialogTitle>
            <DialogDescription>
              Set up a new custom dashboard
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Dashboard Name</Label>
              <Input id="dash-name" placeholder="e.g., Sales Performance" />
            </div>
            <div>
              <Label>Description</Label>
              <Input id="dash-desc" placeholder="Brief description of this dashboard" />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowNewDashboardDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const name = (document.getElementById("dash-name") as HTMLInputElement)?.value || "New Dashboard";
                  const desc = (document.getElementById("dash-desc") as HTMLInputElement)?.value || "";
                  createNewDashboard(name, desc);
                }}
              >
                Create Dashboard
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
