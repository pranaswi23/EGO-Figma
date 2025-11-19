import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Switch } from "./ui/switch";
import { 
  Shield, Users, Settings, ChevronRight, Lock, Unlock, AlertTriangle, 
  Info, Search, ChevronDown, Check, X, Plus, Edit, Trash2, Copy,
  Building, Mail, Calendar, Save, RotateCcw, Sparkles, Eye, EyeOff,
  UserCheck, UserX, Award
} from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { cn } from "./ui/utils";
import { AMAZON_STYLE_CATEGORIES, PermissionLevel } from "../utils/permissionLevels";
import { BrandPermissions, PERMISSION_TEMPLATES, PERMISSION_LABELS } from "../utils/brandPermissions";
import { toast } from "sonner@2.0.3";

// Template Role Definitions
const ROLE_TEMPLATES = {
  BRAND_ADMIN: {
    name: "Brand Administrator",
    description: "Full access to all brand features and settings",
    icon: "👑",
    color: "purple",
    permissions: { ...PERMISSION_TEMPLATES.FULL_ACCESS }
  },
  BRAND_MANAGER: {
    name: "Brand Manager",
    description: "Manage products, listings, and campaigns",
    icon: "📊",
    color: "blue",
    permissions: { ...PERMISSION_TEMPLATES.STANDARD_PARTNER }
  },
  OPERATIONS_MANAGER: {
    name: "Operations Manager",
    description: "Manage inventory, warehouses, and fulfillment",
    icon: "📦",
    color: "green",
    permissions: {
      viewProducts: true,
      editProducts: true,
      viewInventoryLevels: true,
      viewReorderPoints: true,
      viewWarehouseInventory: true,
      manageWarehouseInventory: true,
      viewShipments: true,
      createShipments: true,
      viewStockTransfers: true,
      viewPurchaseOrders: true,
      createPurchaseOrders: true,
      viewPOHistory: true,
      viewAutomatedPO: true,
      configureAutomatedPO: true,
      viewAnalytics: true,
      viewReports: true,
      exportReports: true
    }
  },
  MARKETING_MANAGER: {
    name: "Marketing Manager",
    description: "Manage advertising, listings, and marketplace performance",
    icon: "🎯",
    color: "orange",
    permissions: {
      viewProducts: true,
      editProducts: true,
      viewPricing: true,
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      viewAdvertising: true,
      manageAdvertising: true,
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewSales: true,
      viewRevenue: true,
      viewMarketplaceFees: true,
      viewCompetitorData: true
    }
  },
  FINANCE_MANAGER: {
    name: "Finance Manager",
    description: "Access to financial data and reports",
    icon: "💰",
    color: "yellow",
    permissions: {
      viewProducts: true,
      viewPricing: true,
      viewCOGS: true,
      viewSales: true,
      viewRevenue: true,
      viewProfit: true,
      viewMargins: true,
      viewMarketplaceFees: true,
      viewShippingCosts: true,
      viewSupplierPricing: true,
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      exportSalesData: true,
      exportFinancialData: true,
      viewPurchaseOrders: true,
      viewPOHistory: true
    }
  },
  ANALYST: {
    name: "Analyst",
    description: "View and analyze data across the platform",
    icon: "📈",
    color: "cyan",
    permissions: {
      viewProducts: true,
      viewPricing: true,
      viewInventoryLevels: true,
      viewSales: true,
      viewRevenue: true,
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      viewAdvertising: true,
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewForecastingData: true,
      viewDemandForecasting: true,
      viewPurchaseOrders: true,
      viewPOHistory: true,
      viewWarehouseInventory: true,
      viewShipments: true
    }
  },
  CONTENT_EDITOR: {
    name: "Content Editor",
    description: "Edit product information and listings",
    icon: "✏️",
    color: "pink",
    permissions: {
      viewProducts: true,
      editProducts: true,
      viewQualityScore: true,
      viewPricing: true,
      viewInventoryLevels: true,
      viewMarketplaces: true,
      viewListingDetails: true,
      manageListings: true,
      viewDocuments: true,
      uploadDocuments: true,
      manageCompliance: true
    }
  },
  VIEWER: {
    name: "Viewer",
    description: "Read-only access to basic information",
    icon: "👁️",
    color: "gray",
    permissions: { ...PERMISSION_TEMPLATES.READ_ONLY }
  }
};

// Mock employee data
const MOCK_EMPLOYEES = [
  {
    id: "emp-1",
    name: "Sarah Johnson",
    email: "sarah.johnson@brand.com",
    role: "BRAND_ADMIN",
    status: "active",
    joinedDate: "2024-01-15",
    lastActive: "2 hours ago",
    permissions: { ...ROLE_TEMPLATES.BRAND_ADMIN.permissions }
  },
  {
    id: "emp-2",
    name: "Michael Chen",
    email: "michael.chen@brand.com",
    role: "OPERATIONS_MANAGER",
    status: "active",
    joinedDate: "2024-02-01",
    lastActive: "1 day ago",
    permissions: { ...ROLE_TEMPLATES.OPERATIONS_MANAGER.permissions }
  },
  {
    id: "emp-3",
    name: "Emily Rodriguez",
    email: "emily.r@brand.com",
    role: "MARKETING_MANAGER",
    status: "active",
    joinedDate: "2024-02-15",
    lastActive: "30 minutes ago",
    permissions: { ...ROLE_TEMPLATES.MARKETING_MANAGER.permissions }
  },
  {
    id: "emp-4",
    name: "David Kim",
    email: "david.kim@brand.com",
    role: "ANALYST",
    status: "active",
    joinedDate: "2024-03-01",
    lastActive: "4 hours ago",
    permissions: { ...ROLE_TEMPLATES.ANALYST.permissions }
  },
  {
    id: "emp-5",
    name: "Jessica Martinez",
    email: "jessica.m@brand.com",
    role: "CONTENT_EDITOR",
    status: "active",
    joinedDate: "2024-03-10",
    lastActive: "1 hour ago",
    permissions: { ...ROLE_TEMPLATES.CONTENT_EDITOR.permissions }
  }
];

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinedDate: string;
  lastActive: string;
  permissions: Record<string, boolean>;
}

export default function PermissionsManagementSystem() {
  const [activeTab, setActiveTab] = useState("templates");
  const [searchQuery, setSearchQuery] = useState("");
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [editingPermissions, setEditingPermissions] = useState<Record<string, boolean>>({});
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [showSensitiveOnly, setShowSensitiveOnly] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Mock brand permissions (what Epic allows this brand to access)
  const [brandPermissions] = useState<BrandPermissions>({
    brandId: "brand-123",
    brandName: "Example Brand",
    ...PERMISSION_TEMPLATES.STANDARD_PARTNER
  });

  const toggleCategory = (categoryKey: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryKey)) {
      newExpanded.delete(categoryKey);
    } else {
      newExpanded.add(categoryKey);
    }
    setExpandedCategories(newExpanded);
  };

  const applyRoleTemplate = (templateKey: string) => {
    if (!selectedEmployee) return;

    const template = ROLE_TEMPLATES[templateKey as keyof typeof ROLE_TEMPLATES];
    if (!template) return;

    // Apply template permissions limited by brand permissions
    const newPermissions: Record<string, boolean> = {};
    Object.keys(template.permissions).forEach(key => {
      const templateValue = template.permissions[key as keyof typeof template.permissions];
      const brandValue = brandPermissions[key as keyof BrandPermissions];
      newPermissions[key] = templateValue === true && brandValue === true;
    });

    setEditingPermissions(newPermissions);
    setHasChanges(true);
    
    toast.success(`Applied ${template.name} template`, {
      description: "Review and save to confirm changes"
    });
  };

  const togglePermission = (permKey: string) => {
    if (!selectedEmployee) return;

    const brandHasPermission = brandPermissions[permKey as keyof BrandPermissions];
    if (!brandHasPermission) {
      toast.error("Permission locked", {
        description: "This permission is not available for this brand"
      });
      return;
    }

    setEditingPermissions(prev => ({
      ...prev,
      [permKey]: !prev[permKey]
    }));
    setHasChanges(true);
  };

  const setCategoryPermissions = (categoryKey: string, enabled: boolean) => {
    const category = AMAZON_STYLE_CATEGORIES.find(c => c.key === categoryKey);
    if (!category) return;

    const updates: Record<string, boolean> = {};
    category.permissions.forEach(perm => {
      const brandHasPermission = brandPermissions[perm.key as keyof BrandPermissions];
      if (brandHasPermission) {
        updates[perm.key] = enabled;
      }
    });

    setEditingPermissions(prev => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const saveEmployeePermissions = () => {
    if (!selectedEmployee) return;

    const updatedEmployees = employees.map(emp => 
      emp.id === selectedEmployee.id 
        ? { ...emp, permissions: editingPermissions }
        : emp
    );

    setEmployees(updatedEmployees);
    setHasChanges(false);
    
    toast.success("Permissions updated", {
      description: `Changes saved for ${selectedEmployee.name}`
    });

    // In real implementation, this would call an API
    console.log("Saving permissions for:", selectedEmployee.id, editingPermissions);
  };

  const cancelEditing = () => {
    setSelectedEmployee(null);
    setEditingPermissions({});
    setHasChanges(false);
    setExpandedCategories(new Set());
  };

  const startEditingEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditingPermissions({ ...employee.permissions });
    setHasChanges(false);
    setExpandedCategories(new Set());
  };

  const getPermissionCount = (permissions: Record<string, boolean>) => {
    return Object.values(permissions).filter(v => v === true).length;
  };

  const isBrandLocked = (permKey: string): boolean => {
    return brandPermissions[permKey as keyof BrandPermissions] !== true;
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ROLE_TEMPLATES[emp.role as keyof typeof ROLE_TEMPLATES]?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSensitivePermissions = () => {
    return [
      'viewCOGS', 'viewProfit', 'viewMargins', 'viewSupplierInfo', 
      'viewSupplierPricing', 'viewCompetitorData', 'exportFinancialData', 
      'apiAccess', 'approvePurchaseOrders'
    ];
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl flex items-center gap-2">
              <Shield className="h-6 w-6 text-[#7cb342]" />
              Permissions Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage employee roles and permissions for {brandPermissions.brandName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-blue-300 text-blue-700 bg-blue-50">
              <Building className="h-3 w-3 mr-1" />
              Brand Level
            </Badge>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="bg-white border-b px-6">
          <TabsList className="bg-transparent border-b-0 h-auto p-0">
            <TabsTrigger 
              value="templates" 
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#7cb342] rounded-none"
            >
              <Award className="h-4 w-4 mr-2" />
              Role Templates
            </TabsTrigger>
            <TabsTrigger 
              value="employees"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#7cb342] rounded-none"
            >
              <Users className="h-4 w-4 mr-2" />
              Employee Permissions ({employees.length})
            </TabsTrigger>
            <TabsTrigger 
              value="brand"
              className="data-[state=active]:border-b-2 data-[state=active]:border-[#7cb342] rounded-none"
            >
              <Settings className="h-4 w-4 mr-2" />
              Brand Restrictions
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Role Templates Tab */}
        <TabsContent value="templates" className="flex-1 m-0 p-6 overflow-auto">
          <div className="max-w-6xl mx-auto">
            <Alert className="mb-6 border-blue-200 bg-blue-50">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                <strong>Role Templates</strong> provide pre-configured permission sets for common job functions. 
                You can apply these templates when setting up new employees or as a starting point for custom permissions.
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(ROLE_TEMPLATES).map(([key, template]) => {
                const permCount = Object.values(template.permissions).filter(v => v === true).length;
                const totalPerms = Object.keys(PERMISSION_LABELS).length;
                const percentage = Math.round((permCount / totalPerms) * 100);

                return (
                  <Card key={key} className="hover:shadow-md transition-shadow border-2">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">{template.icon}</div>
                          <div>
                            <CardTitle className="text-base">{template.name}</CardTitle>
                            <CardDescription className="text-xs mt-1">
                              {template.description}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Permission Coverage</span>
                            <span className="font-medium">{permCount} of {totalPerms}</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-[#7cb342] to-[#689f38]"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {template.permissions.viewProducts && <Badge variant="outline" className="text-xs">Products</Badge>}
                          {template.permissions.manageListings && <Badge variant="outline" className="text-xs">Listings</Badge>}
                          {template.permissions.viewCOGS && <Badge variant="outline" className="text-xs border-red-200 text-red-700">Financial</Badge>}
                          {template.permissions.manageWarehouseInventory && <Badge variant="outline" className="text-xs">Warehouse</Badge>}
                          {template.permissions.manageAdvertising && <Badge variant="outline" className="text-xs">Advertising</Badge>}
                        </div>

                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => {
                            toast.info("Template Preview", {
                              description: `${template.name} grants ${permCount} permissions`
                            });
                          }}
                        >
                          <Eye className="h-3 w-3 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* Employee Permissions Tab */}
        <TabsContent value="employees" className="flex-1 m-0 flex flex-col overflow-hidden">
          {selectedEmployee ? (
            // Employee Editor View
            <div className="flex flex-col h-full">
              {/* Employee Editor Header */}
              <div className="bg-white border-b px-6 py-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={cancelEditing}
                    >
                      <ChevronRight className="h-4 w-4 mr-2 rotate-180" />
                      Back to Employees
                    </Button>
                    <Separator orientation="vertical" className="h-6" />
                    <div>
                      <h2 className="text-xl font-semibold">{selectedEmployee.name}</h2>
                      <p className="text-sm text-muted-foreground">{selectedEmployee.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasChanges && (
                      <Badge className="bg-blue-600">
                        Unsaved Changes
                      </Badge>
                    )}
                    <Badge variant="outline">
                      {getPermissionCount(editingPermissions)} / {Object.keys(PERMISSION_LABELS).length} permissions
                    </Badge>
                  </div>
                </div>

                {/* Quick Apply Template */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-medium text-sm mb-2">Quick Apply Role Template</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        Apply a pre-configured permission set. Limited by brand-level restrictions.
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {Object.entries(ROLE_TEMPLATES).map(([key, template]) => (
                          <Button
                            key={key}
                            variant="outline"
                            size="sm"
                            onClick={() => applyRoleTemplate(key)}
                            className="justify-start h-auto py-2 text-left"
                          >
                            <div>
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-base">{template.icon}</span>
                                <span className="text-xs font-medium">{template.name}</span>
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 mt-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={showSensitiveOnly}
                      onCheckedChange={setShowSensitiveOnly}
                      id="sensitive-filter"
                    />
                    <label htmlFor="sensitive-filter" className="text-sm cursor-pointer">
                      Show sensitive permissions only
                    </label>
                  </div>
                </div>
              </div>

              {/* Permissions List */}
              <ScrollArea className="flex-1">
                <div className="p-6 space-y-2 overflow-y-auto max-h-[calc(100vh-400px)]">
                  <Alert className="border-amber-200 bg-amber-50 mb-4">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-900 text-sm">
                      <strong>Brand Restrictions Apply:</strong> This employee can only access features that {brandPermissions.brandName} has permission to use. 
                      <Lock className="h-3 w-3 inline mx-1" /> indicates brand-level restrictions.
                    </AlertDescription>
                  </Alert>

                  {AMAZON_STYLE_CATEGORIES
                    .filter(category => {
                      if (!showSensitiveOnly) return true;
                      return category.permissions.some(perm => 
                        getSensitivePermissions().includes(perm.key)
                      );
                    })
                    .map((category) => {
                    const isExpanded = expandedCategories.has(category.key);
                    const categoryPerms = category.permissions.filter(perm => 
                      !showSensitiveOnly || getSensitivePermissions().includes(perm.key)
                    );

                    if (categoryPerms.length === 0) return null;

                    const enabledCount = categoryPerms.filter(p => editingPermissions[p.key] === true).length;

                    return (
                      <Card key={category.key} className="border-2">
                        <div 
                          className="px-4 py-3 bg-gray-50 border-b cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => toggleCategory(category.key)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-gray-600" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-gray-600" />
                              )}
                              <div>
                                <h3 className="font-medium">{category.label}</h3>
                                <p className="text-xs text-muted-foreground">{category.description}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-xs">
                                {enabledCount} / {categoryPerms.length}
                              </Badge>
                              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs"
                                  onClick={() => setCategoryPermissions(category.key, true)}
                                >
                                  Enable All
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs"
                                  onClick={() => setCategoryPermissions(category.key, false)}
                                >
                                  Disable All
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <CardContent className="p-0">
                            {categoryPerms.map((perm, idx) => {
                              const isEnabled = editingPermissions[perm.key] === true;
                              const isLocked = isBrandLocked(perm.key);
                              const isSensitive = getSensitivePermissions().includes(perm.key);

                              return (
                                <div
                                  key={perm.key}
                                  className={cn(
                                    "px-4 py-3 hover:bg-gray-50 transition-colors",
                                    idx < categoryPerms.length - 1 && "border-b"
                                  )}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 flex-1">
                                      <ChevronRight className="h-3 w-3 text-gray-400 ml-7" />
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <span className={cn(
                                            "text-sm",
                                            isLocked && "text-gray-400"
                                          )}>
                                            {perm.label}
                                          </span>
                                          {isSensitive && (
                                            <Badge variant="outline" className="text-xs border-red-200 text-red-700 bg-red-50">
                                              Sensitive
                                            </Badge>
                                          )}
                                          {perm.hasWarning && (
                                            <AlertTriangle className="h-3 w-3 text-amber-500" />
                                          )}
                                          {isLocked && (
                                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                              <Lock className="h-3 w-3" />
                                              <span>Brand locked</span>
                                            </div>
                                          )}
                                        </div>
                                        {perm.description && (
                                          <p className="text-xs text-muted-foreground mt-0.5">
                                            {perm.description}
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <Switch
                                      checked={isEnabled}
                                      onCheckedChange={() => togglePermission(perm.key)}
                                      disabled={isLocked}
                                      className={cn(
                                        isLocked && "opacity-50 cursor-not-allowed"
                                      )}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </CardContent>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>

              {/* Footer Actions */}
              <div className="bg-gray-900 text-white px-6 py-4 border-t flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={cancelEditing}
                  className="text-white hover:bg-gray-800"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => setEditingPermissions({ ...selectedEmployee.permissions })}
                    className="text-white hover:bg-gray-800"
                    disabled={!hasChanges}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset Changes
                  </Button>
                  <Button
                    onClick={saveEmployeePermissions}
                    className="bg-[#ff9900] hover:bg-[#ff9900]/90"
                    disabled={!hasChanges}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save Permissions
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            // Employee List View
            <div className="flex flex-col h-full">
              <div className="bg-white border-b px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 max-w-md">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search employees by name, email, or role..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <Button className="bg-[#7cb342] hover:bg-[#689f38]">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Employee
                  </Button>
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-6">
                  <div className="grid gap-3">
                    {filteredEmployees.map((employee) => {
                      const roleTemplate = ROLE_TEMPLATES[employee.role as keyof typeof ROLE_TEMPLATES];
                      const permCount = getPermissionCount(employee.permissions);

                      return (
                        <Card key={employee.id} className="hover:shadow-md transition-shadow border-2">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 flex-1">
                                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#7cb342] to-[#ff8c42] flex items-center justify-center text-white text-lg">
                                  {employee.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-medium">{employee.name}</h3>
                                    <Badge variant="outline" className="text-xs">
                                      {roleTemplate?.icon} {roleTemplate?.name || employee.role}
                                    </Badge>
                                    {employee.status === 'active' && (
                                      <Badge className="bg-green-100 text-green-700 text-xs">
                                        <UserCheck className="h-3 w-3 mr-1" />
                                        Active
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <Mail className="h-3 w-3" />
                                      {employee.email}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      Joined {employee.joinedDate}
                                    </span>
                                    <span>Last active: {employee.lastActive}</span>
                                  </div>
                                  <div className="flex items-center gap-2 mt-2">
                                    <div className="flex items-center gap-1 text-xs">
                                      <Shield className="h-3 w-3 text-gray-500" />
                                      <span className="text-muted-foreground">
                                        {permCount} permissions granted
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => startEditingEmployee(employee)}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit Permissions
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </ScrollArea>
            </div>
          )}
        </TabsContent>

        {/* Brand Restrictions Tab */}
        <TabsContent value="brand" className="flex-1 m-0 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            <Alert className="mb-6 border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-900">
                <strong>Brand-Level Restrictions</strong> are set by Epic Global and define what features and data this brand can access. 
                Employee permissions cannot exceed these limits.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-[#7cb342]" />
                  {brandPermissions.brandName} - Permission Limits
                </CardTitle>
                <CardDescription>
                  These restrictions are managed by Epic Global administrators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {AMAZON_STYLE_CATEGORIES.map((category) => {
                    const enabledCount = category.permissions.filter(p => 
                      brandPermissions[p.key as keyof BrandPermissions] === true
                    ).length;

                    return (
                      <div key={category.key} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-medium">{category.label}</h3>
                            <p className="text-xs text-muted-foreground">{category.description}</p>
                          </div>
                          <Badge variant="outline">
                            {enabledCount} / {category.permissions.length}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {category.permissions.map((perm) => {
                            const isEnabled = brandPermissions[perm.key as keyof BrandPermissions] === true;

                            return (
                              <div
                                key={perm.key}
                                className={cn(
                                  "flex items-center gap-2 text-sm p-2 rounded border",
                                  isEnabled ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                                )}
                              >
                                {isEnabled ? (
                                  <Unlock className="h-4 w-4 text-green-600 flex-shrink-0" />
                                ) : (
                                  <Lock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                )}
                                <span className={cn(
                                  "text-xs",
                                  isEnabled ? "text-green-900" : "text-gray-500"
                                )}>
                                  {perm.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}