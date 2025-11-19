import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, DollarSign, Package, Users, FileText, TrendingUp, Building2 } from "lucide-react";

interface SimpleERPProps {
  onBack: () => void;
  selectedRegion: string;
  selectedMarketplaces: string[];
}

export function SimpleERP({ onBack, selectedRegion, selectedMarketplaces }: SimpleERPProps) {
  const [activeModule, setActiveModule] = useState<string | null>(null);

  // Simple mock data
  const metrics = {
    openPOs: 23,
    totalSpend: 245678.50,
    activeSuppliers: 34,
    productionOrders: 8
  };

  if (activeModule) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setActiveModule(null)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to ERP Dashboard
              </Button>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                <h1 className="text-xl font-semibold">{activeModule}</h1>
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>{activeModule} Module</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {activeModule} functionality is being loaded. This module provides comprehensive 
                {activeModule.toLowerCase()} management capabilities for your business operations.
              </p>
              <div className="mt-4">
                <Button onClick={() => setActiveModule(null)} variant="outline">
                  Return to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Purchase Orders</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.openPOs}</div>
              <p className="text-xs text-muted-foreground">
                5 pending approval
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spend (YTD)</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${metrics.totalSpend.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                3 overdue payments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Suppliers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.activeSuppliers}</div>
              <p className="text-xs text-muted-foreground">
                <TrendingUp className="inline h-3 w-3 mr-1" />
                +2 this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Production Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.productionOrders}</div>
              <p className="text-xs text-muted-foreground">
                Active manufacturing
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Navigation */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Purchase Orders')}>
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
                <Badge variant="outline">{metrics.openPOs} Open</Badge>
                <Badge variant="secondary">5 Pending</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Supplier Management')}>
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
                <Badge variant="outline">{metrics.activeSuppliers} Active</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Financial Management')}>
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
                <Badge variant="outline">12 Invoices</Badge>
                <Badge variant="destructive">3 Overdue</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Production Planning')}>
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
                <Badge variant="outline">{metrics.productionOrders} Active</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Sales Management')}>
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
                <Badge variant="outline">45 Orders</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveModule('Reports & Analytics')}>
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
              <div className="flex items-start gap-3 p-3 rounded-lg border">
                <div className="p-2 rounded-full bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">PO-2024-001 approved</p>
                  <p className="text-sm text-muted-foreground">Samsung TV purchase order approved by Finance</p>
                  <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg border">
                <div className="p-2 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400">
                  <DollarSign className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Invoice INV-2024-156 received</p>
                  <p className="text-sm text-muted-foreground">Invoice from TechSupply Co for $15,430</p>
                  <p className="text-xs text-muted-foreground mt-1">4 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg border">
                <div className="p-2 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">New supplier onboarded</p>
                  <p className="text-sm text-muted-foreground">AudioTech Solutions added to supplier database</p>
                  <p className="text-xs text-muted-foreground mt-1">6 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}