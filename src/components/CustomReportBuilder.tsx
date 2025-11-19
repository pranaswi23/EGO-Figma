import { useState } from "react";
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
import { Textarea } from "./ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { 
  ArrowLeft, Plus, Save, Trash2, Edit, FileText, 
  Calendar, Clock, Download, Send, Eye, Play,
  Filter, BarChart, Database, Mail, FileSpreadsheet,
  Copy, Settings, CheckCircle2, AlertCircle
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface CustomReportBuilderProps {
  onBack: () => void;
}

interface ReportField {
  id: string;
  name: string;
  type: string;
  category: string;
}

interface ReportFilter {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface ReportSchedule {
  enabled: boolean;
  frequency: "daily" | "weekly" | "monthly" | "custom";
  time: string;
  dayOfWeek?: string;
  dayOfMonth?: number;
  recipients: string[];
}

interface Report {
  id: string;
  name: string;
  description: string;
  dataSource: string;
  fields: string[];
  filters: ReportFilter[];
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  schedule?: ReportSchedule;
  format: "pdf" | "excel" | "csv";
  createdAt: string;
  lastRun?: string;
  status: "active" | "paused" | "draft";
}

export default function CustomReportBuilder({ onBack }: CustomReportBuilderProps) {
  const [activeTab, setActiveTab] = useState("library");
  const [showNewReportDialog, setShowNewReportDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isEditingReport, setIsEditingReport] = useState(false);

  const [reports, setReports] = useState<Report[]>([
    {
      id: "rep-1",
      name: "Daily Sales Summary",
      description: "Daily overview of sales performance across all channels",
      dataSource: "orders",
      fields: ["order_id", "date", "customer", "total", "status", "marketplace"],
      filters: [
        { id: "f1", field: "date", operator: "last_7_days", value: "" }
      ],
      sortBy: "date",
      sortOrder: "desc",
      schedule: {
        enabled: true,
        frequency: "daily",
        time: "08:00",
        recipients: ["admin@epicglobal.com", "sales@epicglobal.com"]
      },
      format: "pdf",
      createdAt: "2025-01-10",
      lastRun: "2025-01-15 08:00",
      status: "active"
    },
    {
      id: "rep-2",
      name: "Inventory Levels Report",
      description: "Current stock levels by warehouse and SKU",
      dataSource: "inventory",
      fields: ["sku", "product_name", "warehouse", "quantity", "reorder_point", "status"],
      filters: [
        { id: "f2", field: "quantity", operator: "less_than", value: "100" }
      ],
      sortBy: "quantity",
      sortOrder: "asc",
      schedule: {
        enabled: true,
        frequency: "weekly",
        time: "09:00",
        dayOfWeek: "monday",
        recipients: ["inventory@epicglobal.com"]
      },
      format: "excel",
      createdAt: "2025-01-08",
      lastRun: "2025-01-13 09:00",
      status: "active"
    },
    {
      id: "rep-3",
      name: "Monthly Financial Summary",
      description: "Comprehensive financial overview for the month",
      dataSource: "financial",
      fields: ["date", "revenue", "expenses", "profit", "margin", "category"],
      filters: [
        { id: "f3", field: "date", operator: "this_month", value: "" }
      ],
      format: "pdf",
      createdAt: "2025-01-05",
      status: "draft"
    },
    {
      id: "rep-4",
      name: "Low Stock Alert",
      description: "Products below reorder threshold",
      dataSource: "inventory",
      fields: ["sku", "product_name", "quantity", "reorder_point", "supplier"],
      filters: [
        { id: "f4", field: "quantity", operator: "less_than_field", value: "reorder_point" }
      ],
      schedule: {
        enabled: true,
        frequency: "daily",
        time: "06:00",
        recipients: ["purchasing@epicglobal.com"]
      },
      format: "excel",
      createdAt: "2025-01-12",
      lastRun: "2025-01-15 06:00",
      status: "active"
    }
  ]);

  const dataSources = [
    { id: "orders", name: "Orders", description: "Order and sales data" },
    { id: "inventory", name: "Inventory", description: "Stock levels and SKU data" },
    { id: "financial", name: "Financial", description: "Revenue, expenses, and profit data" },
    { id: "customers", name: "Customers", description: "Customer information and history" },
    { id: "suppliers", name: "Suppliers", description: "Supplier and purchase order data" },
    { id: "marketplace", name: "Marketplace", description: "Marketplace-specific metrics" },
  ];

  const availableFields: ReportField[] = [
    // Orders
    { id: "order_id", name: "Order ID", type: "text", category: "orders" },
    { id: "date", name: "Order Date", type: "date", category: "orders" },
    { id: "customer", name: "Customer Name", type: "text", category: "orders" },
    { id: "total", name: "Order Total", type: "currency", category: "orders" },
    { id: "status", name: "Order Status", type: "text", category: "orders" },
    { id: "marketplace", name: "Marketplace", type: "text", category: "orders" },
    // Inventory
    { id: "sku", name: "SKU", type: "text", category: "inventory" },
    { id: "product_name", name: "Product Name", type: "text", category: "inventory" },
    { id: "warehouse", name: "Warehouse", type: "text", category: "inventory" },
    { id: "quantity", name: "Quantity", type: "number", category: "inventory" },
    { id: "reorder_point", name: "Reorder Point", type: "number", category: "inventory" },
    // Financial
    { id: "revenue", name: "Revenue", type: "currency", category: "financial" },
    { id: "expenses", name: "Expenses", type: "currency", category: "financial" },
    { id: "profit", name: "Profit", type: "currency", category: "financial" },
    { id: "margin", name: "Profit Margin %", type: "percentage", category: "financial" },
  ];

  const operators = [
    { id: "equals", name: "Equals" },
    { id: "not_equals", name: "Not Equals" },
    { id: "contains", name: "Contains" },
    { id: "greater_than", name: "Greater Than" },
    { id: "less_than", name: "Less Than" },
    { id: "between", name: "Between" },
    { id: "last_7_days", name: "Last 7 Days" },
    { id: "last_30_days", name: "Last 30 Days" },
    { id: "this_month", name: "This Month" },
    { id: "this_year", name: "This Year" },
  ];

  const createReport = (name: string, description: string, dataSource: string) => {
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      name,
      description,
      dataSource,
      fields: [],
      filters: [],
      format: "pdf",
      createdAt: new Date().toISOString().split('T')[0],
      status: "draft"
    };

    setReports([...reports, newReport]);
    setSelectedReport(newReport);
    setIsEditingReport(true);
    setShowNewReportDialog(false);
    setActiveTab("builder");
    toast.success("Report created");
  };

  const deleteReport = (reportId: string) => {
    setReports(reports.filter(r => r.id !== reportId));
    if (selectedReport?.id === reportId) {
      setSelectedReport(null);
    }
    toast.success("Report deleted");
  };

  const duplicateReport = (report: Report) => {
    const newReport: Report = {
      ...report,
      id: `rep-${Date.now()}`,
      name: `${report.name} (Copy)`,
      createdAt: new Date().toISOString().split('T')[0],
      status: "draft",
      lastRun: undefined
    };

    setReports([...reports, newReport]);
    toast.success("Report duplicated");
  };

  const runReport = (reportId: string) => {
    const updatedReports = reports.map(r =>
      r.id === reportId
        ? { ...r, lastRun: new Date().toLocaleString() }
        : r
    );
    setReports(updatedReports);
    toast.success("Report generated successfully");
  };

  const toggleReportStatus = (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    const newStatus = report.status === "active" ? "paused" : "active";
    const updatedReports = reports.map(r =>
      r.id === reportId ? { ...r, status: newStatus as "active" | "paused" | "draft" } : r
    );
    setReports(updatedReports);
    toast.success(`Report ${newStatus === "active" ? "activated" : "paused"}`);
  };

  const saveSchedule = (schedule: ReportSchedule) => {
    if (!selectedReport) return;

    const updatedReport = { ...selectedReport, schedule, status: "active" as const };
    setReports(reports.map(r => r.id === selectedReport.id ? updatedReport : r));
    setSelectedReport(updatedReport);
    setShowScheduleDialog(false);
    toast.success("Schedule saved");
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
                  <FileText className="h-5 w-5" />
                  Custom Report Builder
                </h1>
                <p className="text-sm text-muted-foreground">
                  Create, schedule, and manage custom reports
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowNewReportDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 max-w-md mb-6">
            <TabsTrigger value="library">Report Library</TabsTrigger>
            <TabsTrigger value="builder">Report Builder</TabsTrigger>
            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          </TabsList>

          {/* Report Library Tab */}
          <TabsContent value="library">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg">All Reports</h3>
                  <p className="text-sm text-muted-foreground">
                    {reports.length} report{reports.length !== 1 ? "s" : ""} • {reports.filter(r => r.status === "active").length} active
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reports.map((report) => (
                  <Card key={report.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-base">{report.name}</CardTitle>
                            <Badge variant={
                              report.status === "active" ? "default" :
                              report.status === "paused" ? "secondary" : "outline"
                            }>
                              {report.status}
                            </Badge>
                          </div>
                          <CardDescription className="text-xs">
                            {report.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Database className="h-3 w-3" />
                          <span className="text-xs">
                            {dataSources.find(ds => ds.id === report.dataSource)?.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <FileSpreadsheet className="h-3 w-3" />
                          <span className="text-xs">
                            {report.fields.length} field{report.fields.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        {report.schedule?.enabled && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span className="text-xs capitalize">
                              {report.schedule.frequency} at {report.schedule.time}
                            </span>
                          </div>
                        )}
                        {report.lastRun && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <CheckCircle2 className="h-3 w-3" />
                            <span className="text-xs">
                              Last run: {report.lastRun}
                            </span>
                          </div>
                        )}
                      </div>

                      <Separator />

                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => runReport(report.id)}
                        >
                          <Play className="h-3 w-3 mr-1" />
                          Run
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedReport(report);
                            setIsEditingReport(true);
                            setActiveTab("builder");
                          }}
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => duplicateReport(report)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteReport(report.id)}
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Report Builder Tab */}
          <TabsContent value="builder">
            {selectedReport ? (
              <div className="grid grid-cols-12 gap-6">
                {/* Main Builder */}
                <div className="col-span-8 space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle>{selectedReport.name}</CardTitle>
                          <CardDescription>{selectedReport.description}</CardDescription>
                        </div>
                        <Badge variant={selectedReport.status === "active" ? "default" : "secondary"}>
                          {selectedReport.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Data Source */}
                      <div className="space-y-2">
                        <Label>Data Source</Label>
                        <Select value={selectedReport.dataSource} disabled={!isEditingReport}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {dataSources.map((ds) => (
                              <SelectItem key={ds.id} value={ds.id}>
                                {ds.name} - {ds.description}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Fields Selection */}
                      <div className="space-y-2">
                        <Label>Report Fields</Label>
                        <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                          <div className="grid grid-cols-2 gap-2">
                            {availableFields
                              .filter(f => f.category === selectedReport.dataSource)
                              .map((field) => (
                                <div key={field.id} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={field.id}
                                    checked={selectedReport.fields.includes(field.id)}
                                    disabled={!isEditingReport}
                                  />
                                  <label
                                    htmlFor={field.id}
                                    className="text-sm cursor-pointer"
                                  >
                                    {field.name}
                                  </label>
                                </div>
                              ))}
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {selectedReport.fields.length} field{selectedReport.fields.length !== 1 ? "s" : ""} selected
                        </p>
                      </div>

                      {/* Filters */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Filters</Label>
                          {isEditingReport && (
                            <Button variant="outline" size="sm">
                              <Plus className="h-3 w-3 mr-1" />
                              Add Filter
                            </Button>
                          )}
                        </div>
                        <div className="space-y-2">
                          {selectedReport.filters.map((filter) => (
                            <div key={filter.id} className="flex items-center gap-2 p-3 border rounded-lg">
                              <Select value={filter.field} disabled={!isEditingReport}>
                                <SelectTrigger className="w-[180px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableFields
                                    .filter(f => f.category === selectedReport.dataSource)
                                    .map(f => (
                                      <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                              <Select value={filter.operator} disabled={!isEditingReport}>
                                <SelectTrigger className="w-[150px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {operators.map(op => (
                                    <SelectItem key={op.id} value={op.id}>{op.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {filter.value && (
                                <Input
                                  value={filter.value}
                                  disabled={!isEditingReport}
                                  className="flex-1"
                                />
                              )}
                              {isEditingReport && (
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4 text-red-600" />
                                </Button>
                              )}
                            </div>
                          ))}
                          {selectedReport.filters.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-4">
                              No filters applied
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Sort */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Sort By</Label>
                          <Select value={selectedReport.sortBy} disabled={!isEditingReport}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select field" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableFields
                                .filter(f => f.category === selectedReport.dataSource)
                                .map(f => (
                                  <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Sort Order</Label>
                          <Select value={selectedReport.sortOrder} disabled={!isEditingReport}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="asc">Ascending</SelectItem>
                              <SelectItem value="desc">Descending</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Actions */}
                      {isEditingReport && (
                        <div className="flex gap-2 pt-4">
                          <Button onClick={() => {
                            setIsEditingReport(false);
                            toast.success("Report saved");
                          }}>
                            <Save className="mr-2 h-4 w-4" />
                            Save Report
                          </Button>
                          <Button variant="outline" onClick={() => setIsEditingReport(false)}>
                            Cancel
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Sidebar */}
                <div className="col-span-4 space-y-6">
                  {/* Actions */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button className="w-full" onClick={() => runReport(selectedReport.id)}>
                        <Play className="mr-2 h-4 w-4" />
                        Run Report Now
                      </Button>
                      <Button variant="outline" className="w-full">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </Button>
                      <Button variant="outline" className="w-full">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                      {!isEditingReport && (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setIsEditingReport(true)}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Report
                        </Button>
                      )}
                    </CardContent>
                  </Card>

                  {/* Schedule */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Schedule</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {selectedReport.schedule?.enabled ? (
                        <>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Frequency:</span>
                              <Badge className="capitalize">{selectedReport.schedule.frequency}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Time:</span>
                              <span>{selectedReport.schedule.time}</span>
                            </div>
                            {selectedReport.schedule.dayOfWeek && (
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Day:</span>
                                <span className="capitalize">{selectedReport.schedule.dayOfWeek}</span>
                              </div>
                            )}
                            <Separator />
                            <div>
                              <span className="text-muted-foreground">Recipients:</span>
                              <div className="mt-1 space-y-1">
                                {selectedReport.schedule.recipients.map((email, idx) => (
                                  <div key={idx} className="text-xs bg-muted px-2 py-1 rounded">
                                    {email}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setShowScheduleDialog(true)}
                          >
                            <Settings className="mr-2 h-4 w-4" />
                            Edit Schedule
                          </Button>
                        </>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground">
                            No schedule configured
                          </p>
                          <Button
                            className="w-full"
                            onClick={() => setShowScheduleDialog(true)}
                          >
                            <Calendar className="mr-2 h-4 w-4" />
                            Setup Schedule
                          </Button>
                        </>
                      )}
                    </CardContent>
                  </Card>

                  {/* Output Format */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Output Format</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Select value={selectedReport.format} disabled={!isEditingReport}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF Document</SelectItem>
                          <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                          <SelectItem value="csv">CSV File</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center h-[500px] text-center">
                  <FileText className="h-16 w-16 text-muted-foreground mb-4" />
                  <h3 className="text-lg mb-2">No Report Selected</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Select a report from the library or create a new one
                  </p>
                  <Button onClick={() => setShowNewReportDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Report
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Scheduled Reports Tab */}
          <TabsContent value="scheduled">
            <Card>
              <CardHeader>
                <CardTitle>Scheduled Reports</CardTitle>
                <CardDescription>
                  Reports with active schedules
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report Name</TableHead>
                      <TableHead>Frequency</TableHead>
                      <TableHead>Next Run</TableHead>
                      <TableHead>Recipients</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.filter(r => r.schedule?.enabled).map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{report.name}</p>
                            <p className="text-xs text-muted-foreground">{report.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className="capitalize">
                            {report.schedule?.frequency}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{report.schedule?.time}</p>
                            {report.schedule?.dayOfWeek && (
                              <p className="text-xs text-muted-foreground capitalize">
                                {report.schedule.dayOfWeek}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs">
                            {report.schedule?.recipients.length} recipient{report.schedule?.recipients.length !== 1 ? "s" : ""}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={report.status === "active" ? "default" : "secondary"}>
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleReportStatus(report.id)}
                            >
                              {report.status === "active" ? "Pause" : "Activate"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedReport(report);
                                setShowScheduleDialog(true);
                              }}
                            >
                              <Settings className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* New Report Dialog */}
      <Dialog open={showNewReportDialog} onOpenChange={setShowNewReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Report</DialogTitle>
            <DialogDescription>
              Set up a new custom report
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Report Name</Label>
              <Input id="report-name" placeholder="e.g., Weekly Sales Report" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea id="report-desc" placeholder="Brief description of this report" rows={2} />
            </div>
            <div>
              <Label>Data Source</Label>
              <Select defaultValue="orders">
                <SelectTrigger id="report-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dataSources.map((ds) => (
                    <SelectItem key={ds.id} value={ds.id}>
                      {ds.name} - {ds.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowNewReportDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const name = (document.getElementById("report-name") as HTMLInputElement)?.value || "New Report";
                  const desc = (document.getElementById("report-desc") as HTMLTextAreaElement)?.value || "";
                  const source = "orders";
                  createReport(name, desc, source);
                }}
              >
                Create Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Configure Report Schedule</DialogTitle>
            <DialogDescription>
              Set up automatic report generation and delivery
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Frequency</Label>
                <Select defaultValue={selectedReport?.schedule?.frequency || "daily"}>
                  <SelectTrigger id="schedule-freq">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Time</Label>
                <Input
                  id="schedule-time"
                  type="time"
                  defaultValue={selectedReport?.schedule?.time || "08:00"}
                />
              </div>
            </div>

            <div>
              <Label>Recipients</Label>
              <Textarea
                id="schedule-recipients"
                placeholder="Enter email addresses, one per line"
                rows={4}
                defaultValue={selectedReport?.schedule?.recipients.join("\n") || ""}
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Email Subject</Label>
              <Input placeholder="e.g., Daily Sales Report - {date}" />
            </div>

            <div className="space-y-2">
              <Label>Email Message</Label>
              <Textarea placeholder="Optional message to include in the email" rows={3} />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const schedule: ReportSchedule = {
                    enabled: true,
                    frequency: "daily",
                    time: (document.getElementById("schedule-time") as HTMLInputElement)?.value || "08:00",
                    recipients: (document.getElementById("schedule-recipients") as HTMLTextAreaElement)?.value
                      .split("\n")
                      .filter(e => e.trim())
                  };
                  saveSchedule(schedule);
                }}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Schedule
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
