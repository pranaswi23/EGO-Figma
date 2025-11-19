import { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { ArrowLeft, DollarSign, Package, Users, FileText, TrendingUp, AlertCircle, CheckCircle, Clock, Building2 } from "lucide-react";
import { PurchaseOrders } from "./erp/PurchaseOrders";
import { SupplierManagement } from "./erp/SupplierManagement";
import { FinancialManagement } from "./erp/FinancialManagement";
import { ProductionPlanning } from "./erp/ProductionPlanning";
import { SalesManagement } from "./erp/SalesManagement";
import { ERPReports } from "./erp/ERPReports";

interface ERPProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
}

interface ERPMetrics {
  openPOs: number;
  pendingApprovals: number;
  totalSpend: number;
  activeSuppliers: number;
  pendingInvoices: number;
  overduePayments: number;
  productionOrders: number;
  salesOrders: number;
}

const mockERPMetrics: ERPMetrics = {
  openPOs: 23,
  pendingApprovals: 5,
  totalSpend: 245678.50,
  activeSuppliers: 34,
  pendingInvoices: 12,
  overduePayments: 3,
  productionOrders: 8,
  salesOrders: 45
};

const recentActivities = [
  { id: 1, type: 'po', title: 'PO-2024-001 approved', description: 'Samsung TV purchase order approved by Finance', time: '2 hours ago', status: 'success' },
  { id: 2, type: 'invoice', title: 'Invoice INV-2024-156 received', description: 'Invoice from TechSupply Co for $15,430', time: '4 hours ago', status: 'pending' },
  { id: 3, type: 'supplier', title: 'New supplier onboarded', description: 'AudioTech Solutions added to supplier database', time: '6 hours ago', status: 'success' },
  { id: 4, type: 'payment', title: 'Payment overdue', description: 'Payment to Global Electronics is 5 days overdue', time: '1 day ago', status: 'warning' },
  { id: 5, type: 'production', title: 'Production order completed', description: 'WO-2024-045 for Bluetooth headphones completed', time: '2 days ago', status: 'success' }
];

export function ERP({ onBack, selectedRegion, selectedMarketplaces }: ERPProps) {
  const [activeTab, setActiveTab] = useState('dashboard');

  const getActivityIcon = useMemo(() => (type: string) => {
    switch (type) {
      case 'po': return <FileText className="h-4 w-4" />;
      case 'invoice': return <DollarSign className="h-4 w-4" />;
      case 'supplier': return <Building2 className="h-4 w-4" />;
      case 'payment': return <AlertCircle className="h-4 w-4" />;
      case 'production': return <Package className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  }, []);

  const getActivityStatusColor = useMemo(() => (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'warning': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400';
      case 'pending': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20 dark:text-gray-400';
    }
  }, []);

  if (activeTab !== 'dashboard') {
    switch (activeTab) {
      case 'purchase-orders':
        return <PurchaseOrders onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
      case 'suppliers':
        return <SupplierManagement onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
      case 'finance':
        return <FinancialManagement onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
      case 'production':
        return <ProductionPlanning onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
      case 'sales':
        return <SalesManagement onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
      case 'reports':
        return <ERPReports onBack={() => setActiveTab('dashboard')} selectedRegion={selectedRegion} />;
    }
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
              <Building2 className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Enterprise Resource Planning</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sm">
              {selectedRegion === 'global' ? 'Global Operations' : `${selectedRegion.toUpperCase()} Region`}
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('purchase-orders')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Purchase Orders</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockERPMetrics.openPOs}</div>
              <p className="text-xs text-muted-foreground">
                {mockERPMetrics.pendingApprovals} pending approval
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('finance')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spend (YTD)</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${mockERPMetrics.totalSpend.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {mockERPMetrics.overduePayments} overdue payments
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('suppliers')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Suppliers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockERPMetrics.activeSuppliers}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline h-3 w-3 mr-1" />
                +2 this month
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('production')}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Production Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockERPMetrics.productionOrders}</div>
              <p className="text-xs text-muted-foreground">
                Active manufacturing
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Navigation */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('purchase-orders')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Purchase Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Manage purchase orders, approvals, and supplier procurement processes.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">{mockERPMetrics.openPOs} Open</Badge>
                <Badge variant="secondary">{mockERPMetrics.pendingApprovals} Pending</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('suppliers')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Supplier Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Manage supplier relationships, contracts, and performance tracking.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">{mockERPMetrics.activeSuppliers} Active</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('finance')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Financial Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Handle invoices, payments, and financial reporting.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">{mockERPMetrics.pendingInvoices} Invoices</Badge>
                <Badge variant="destructive">{mockERPMetrics.overduePayments} Overdue</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('production')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Production Planning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Manage manufacturing orders, BOMs, and production scheduling.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">{mockERPMetrics.productionOrders} Active</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('sales')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Sales Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Manage sales orders, customer relationships, and order fulfillment.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">{mockERPMetrics.salesOrders} Orders</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('reports')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Reports & Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Access comprehensive reports and business intelligence dashboards.
              </p>
              <div className="flex gap-2">
                <Badge variant="outline">Real-time</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border">
                  <div className={`p-2 rounded-full ${getActivityStatusColor(activity.status)}`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}