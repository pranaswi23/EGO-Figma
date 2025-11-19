import { useState, useMemo } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { AlertTriangle, Info, Lock, ChevronDown, ChevronRight, X, Zap } from "lucide-react";
import { cn } from "./ui/utils";
import { PermissionLevel } from "../utils/permissionLevels";
import { PERMISSION_CATEGORIES, PERMISSION_LABELS, BrandPermissions } from "../utils/brandPermissions";
import { TEAM_MEMBER_ROLE_TEMPLATES, TeamMemberRole } from "../utils/teamMemberPermissions";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  permissions: Record<string, boolean>;
}

interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  permissions: PermissionItem[];
}

interface PermissionItem {
  id: string;
  name: string;
  description?: string;
  warning?: boolean;
  info?: boolean;
  sensitive?: boolean;
}

interface EmployeePermissionsEditorProps {
  teamMember: TeamMember;
  brandPermissions: BrandPermissions | null;
  onSave: (permissions: Record<string, boolean>) => void;
  onCancel: () => void;
  onRemove?: () => void;
}

// Specialized job templates
const JOB_TEMPLATES = {
  INVENTORY_MANAGER: {
    label: "Inventory Manager",
    description: "Focus on warehouse, inventory, and purchase orders",
    icon: "📦",
    permissions: {
      // Strong Product Data access
      viewProducts: true,
      editProducts: true,
      viewInventoryLevels: true,
      viewReorderPoints: true,
      // Strong Warehouse access
      viewWarehouseInventory: true,
      manageWarehouseInventory: true,
      viewShipments: true,
      createShipments: true,
      viewStockTransfers: true,
      // Strong PO access
      viewPurchaseOrders: true,
      createPurchaseOrders: true,
      viewPOHistory: true,
      // Limited Financial
      viewCOGS: false,
      viewProfit: false,
      viewMargins: false,
      // Some Analytics
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewForecastingData: true,
      viewDemandForecasting: true,
      viewAutomatedPO: true,
      configureAutomatedPO: true,
    }
  },
  ADVERTISING_SPECIALIST: {
    label: "Advertising Specialist",
    description: "Focus on advertising campaigns and marketplace performance",
    icon: "📊",
    permissions: {
      // Product viewing
      viewProducts: true,
      editProducts: false,
      viewPricing: true,
      // Strong Advertising access
      viewAdvertising: true,
      manageAdvertising: true,
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      // Analytics
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      viewCompetitorData: true,
      // Limited Financial
      viewSales: true,
      viewRevenue: true,
      viewProfit: false,
      viewMargins: false,
      viewMarketplaceFees: true,
    }
  },
  FINANCE_ANALYST: {
    label: "Finance Analyst",
    description: "Focus on financial data, reports, and analysis",
    icon: "💰",
    permissions: {
      // Product viewing
      viewProducts: true,
      viewPricing: true,
      viewCOGS: true,
      // Strong Financial access
      viewSales: true,
      viewRevenue: true,
      viewProfit: true,
      viewMargins: true,
      viewMarketplaceFees: true,
      viewShippingCosts: true,
      // Strong Analytics
      viewAnalytics: true,
      viewReports: true,
      exportReports: true,
      exportSalesData: true,
      exportFinancialData: true,
      // Limited operational
      editProducts: false,
      manageListings: false,
      createPurchaseOrders: false,
    }
  },
  PRODUCT_MANAGER: {
    label: "Product Manager",
    description: "Focus on product data, listings, and catalog management",
    icon: "🏷️",
    permissions: {
      // Strong Product access
      viewProducts: true,
      editProducts: true,
      viewQualityScore: true,
      viewPricing: true,
      viewInventoryLevels: true,
      // Strong Marketplace access
      viewMarketplaces: true,
      viewMarketplacePerformance: true,
      viewListingDetails: true,
      manageListings: true,
      // Documents
      viewDocuments: true,
      uploadDocuments: true,
      manageCompliance: true,
      // Limited Financial
      viewSales: true,
      viewCOGS: false,
      viewProfit: false,
      // Some Analytics
      viewAnalytics: true,
      viewReports: true,
    }
  },
  OPERATIONS_COORDINATOR: {
    label: "Operations Coordinator",
    description: "Focus on orders, fulfillment, and day-to-day operations",
    icon: "⚙️",
    permissions: {
      // Product viewing
      viewProducts: true,
      editProducts: false,
      viewInventoryLevels: true,
      // Strong Warehouse access
      viewWarehouseInventory: true,
      viewShipments: true,
      createShipments: true,
      viewStockTransfers: true,
      // Purchase orders
      viewPurchaseOrders: true,
      createPurchaseOrders: false,
      viewPOHistory: true,
      // Marketplace
      viewMarketplaces: true,
      viewListingDetails: true,
      // Limited Financial
      viewSales: true,
      viewCOGS: false,
      viewProfit: false,
    }
  },
};

// Convert brand permission categories to permission groups
const convertToPermissionGroups = (): PermissionGroup[] => {
  return Object.entries(PERMISSION_CATEGORIES).map(([key, category]) => ({
    id: key,
    name: category.label,
    description: category.description,
    permissions: category.permissions.map(permKey => {
      const isSensitive = ['viewCOGS', 'viewProfit', 'viewMargins', 'viewSupplierInfo', 'viewSupplierPricing', 'viewCompetitorData', 'exportFinancialData', 'apiAccess'].includes(permKey);
      const isWarning = ['editProducts', 'manageListings', 'manageAdvertising', 'approvePurchaseOrders', 'manageWarehouseInventory', 'createShipments', 'configureAutomatedPO', 'apiAccess', 'bulkDownload'].includes(permKey);
      
      return {
        id: permKey,
        name: PERMISSION_LABELS[permKey] || permKey,
        sensitive: isSensitive,
        warning: isWarning,
        info: true,
      };
    })
  }));
};

const PERMISSION_GROUPS = convertToPermissionGroups();

export default function EmployeePermissionsEditor({
  teamMember,
  brandPermissions,
  onSave,
  onCancel,
  onRemove,
}: EmployeePermissionsEditorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [permissions, setPermissions] = useState<Record<string, boolean>>(() => {
    // Initialize from team member's existing permissions
    return { ...teamMember.permissions };
  });
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(PERMISSION_GROUPS.map(g => g.id))
  );
  const [modifiedCount, setModifiedCount] = useState(0);

  // Filter groups based on search
  const filteredGroups = useMemo(() => {
    if (!searchQuery) return PERMISSION_GROUPS;
    
    const query = searchQuery.toLowerCase();
    return PERMISSION_GROUPS.map(group => ({
      ...group,
      permissions: group.permissions.filter(perm => 
        perm.name.toLowerCase().includes(query) ||
        perm.description?.toLowerCase().includes(query)
      )
    })).filter(group => group.permissions.length > 0);
  }, [searchQuery]);

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  const setPermission = (permId: string, value: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [permId]: value
    }));
    setModifiedCount(prev => prev + 1);
  };

  const setGroupLevel = (groupId: string, enabled: boolean) => {
    const group = PERMISSION_GROUPS.find(g => g.id === groupId);
    if (!group) return;

    const updates: Record<string, boolean> = {};
    group.permissions.forEach(perm => {
      // Only set if not locked by brand permissions
      const brandHasPermission = brandPermissions?.[perm.id as keyof BrandPermissions];
      if (brandHasPermission) {
        updates[perm.id] = enabled;
      }
    });

    setPermissions(prev => ({ ...prev, ...updates }));
    setModifiedCount(prev => prev + 1);
  };

  const applyTemplate = (templateKey: string) => {
    if (!brandPermissions) return;

    let templatePermissions: Record<string, boolean> = {};

    // Apply role template
    if (templateKey in TEAM_MEMBER_ROLE_TEMPLATES) {
      const roleTemplate = TEAM_MEMBER_ROLE_TEMPLATES[templateKey as TeamMemberRole];
      templatePermissions = { ...roleTemplate.permissions } as Record<string, boolean>;
    }
    // Apply job template
    else if (templateKey in JOB_TEMPLATES) {
      const jobTemplate = JOB_TEMPLATES[templateKey as keyof typeof JOB_TEMPLATES];
      templatePermissions = { ...jobTemplate.permissions };
    }

    // Limit by brand permissions - employee can't have more than brand
    const limitedPermissions: Record<string, boolean> = {};
    Object.keys(templatePermissions).forEach(key => {
      const wantsPermission = templatePermissions[key];
      const brandHasPermission = brandPermissions[key as keyof BrandPermissions];
      
      // Grant only if both template wants it AND brand has it
      limitedPermissions[key] = wantsPermission === true && brandHasPermission === true;
    });

    setPermissions(limitedPermissions);
    setSelectedTemplate(templateKey);
    setModifiedCount(prev => prev + 1);
  };

  const isBrandLocked = (permId: string): boolean => {
    const brandHasPermission = brandPermissions?.[permId as keyof BrandPermissions];
    return brandHasPermission !== true;
  };

  const handleSave = () => {
    onSave(permissions);
  };

  // Count granted permissions
  const grantedCount = Object.values(permissions).filter(v => v === true).length;
  const totalCount = Object.keys(PERMISSION_LABELS).length;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="border-b bg-white px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl">{teamMember.name}</h1>
            <p className="text-sm text-muted-foreground">{teamMember.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary">
                {grantedCount} of {totalCount} permissions
              </Badge>
              {modifiedCount > 0 && (
                <Badge className="bg-blue-600 text-white">
                  {modifiedCount} changes
                </Badge>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Template Selector */}
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-medium text-sm mb-2">Quick Apply Template</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Apply a pre-configured permission set. Templates are limited by brand permissions.
              </p>
              
              {/* Role Templates */}
              <div className="mb-3">
                <p className="text-xs font-medium mb-2 text-gray-700">Role Templates</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.entries(TEAM_MEMBER_ROLE_TEMPLATES).filter(([key]) => key !== 'CUSTOM').map(([key, template]) => (
                    <Button
                      key={key}
                      variant={selectedTemplate === key ? "default" : "outline"}
                      size="sm"
                      onClick={() => applyTemplate(key)}
                      className={cn(
                        "justify-start text-xs h-auto py-2",
                        selectedTemplate === key && "bg-[#7cb342] hover:bg-[#689f38] border-[#7cb342]"
                      )}
                    >
                      <div>
                        <div className="font-medium">{template.label}</div>
                        <div className="text-xs opacity-80 font-normal whitespace-normal text-left">
                          {template.description}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Specialized Job Templates */}
              <div>
                <p className="text-xs font-medium mb-2 text-gray-700">Specialized Templates</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {Object.entries(JOB_TEMPLATES).map(([key, template]) => (
                    <Button
                      key={key}
                      variant={selectedTemplate === key ? "default" : "outline"}
                      size="sm"
                      onClick={() => applyTemplate(key)}
                      className={cn(
                        "justify-start text-xs h-auto py-2",
                        selectedTemplate === key && "bg-[#ff8c42] hover:bg-[#ff7c2e] border-[#ff8c42]"
                      )}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span>{template.icon}</span>
                          <span className="font-medium">{template.label}</span>
                        </div>
                        <div className="text-xs opacity-80 font-normal whitespace-normal text-left">
                          {template.description}
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-sm">
            <Input
              placeholder="Search permissions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 border-gray-300"
            />
          </div>
        </div>
      </div>

      {/* Permissions Table */}
      <ScrollArea className="flex-1">
        <div className="px-6 py-6 max-h-[calc(100vh-12rem)] overflow-y-auto">
          {/* Brand Permission Warning */}
          {brandPermissions && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-amber-900">
                  <p className="font-medium mb-1">Brand Permission Limits Apply</p>
                  <p>This employee can only access features that <span className="font-medium">{brandPermissions.brandName}</span> has permission to use. Locked items indicate brand-level restrictions.</p>
                </div>
              </div>
            </div>
          )}

          {filteredGroups.map((group) => {
            const isExpanded = expandedGroups.has(group.id);
            
            return (
              <div key={group.id} className="mb-1">
                {/* Group Header */}
                <div className="border border-gray-300 rounded overflow-hidden bg-white">
                  <div className="grid grid-cols-[1fr,auto,auto] gap-2 items-center px-4 py-3 bg-gray-50 border-b border-gray-300">
                    <div 
                      className="flex items-center gap-2 cursor-pointer select-none"
                      onClick={() => toggleGroup(group.id)}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-gray-600" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-600" />
                      )}
                      <div>
                        <span className="font-medium text-gray-900">{group.name}</span>
                        <p className="text-xs text-gray-600">{group.description}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGroupLevel(group.id, true);
                      }}
                      className="text-xs h-7 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                    >
                      Enable All
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setGroupLevel(group.id, false);
                      }}
                      className="text-xs h-7 text-gray-600 hover:text-gray-800 hover:bg-gray-100"
                    >
                      Disable All
                    </Button>
                  </div>

                  {/* Permission Items */}
                  {isExpanded && (
                    <div className="bg-white">
                      {group.permissions.map((perm, idx) => {
                        const isEnabled = permissions[perm.id] === true;
                        const isLocked = isBrandLocked(perm.id);

                        return (
                          <div
                            key={perm.id}
                            className={cn(
                              "grid grid-cols-[1fr,auto] gap-4 items-center px-4 py-3 hover:bg-gray-50/50 transition-colors",
                              idx < group.permissions.length - 1 && "border-b border-gray-200"
                            )}
                          >
                            <div className="flex items-center gap-2 pl-6">
                              <ChevronRight className="h-3 w-3 text-gray-400" />
                              <span className={cn(
                                "text-sm",
                                isLocked ? "text-gray-400" : "text-gray-900"
                              )}>
                                {perm.name}
                              </span>
                              {perm.sensitive && (
                                <Badge variant="outline" className="text-xs border-red-200 text-red-700 bg-red-50">
                                  Sensitive
                                </Badge>
                              )}
                              {perm.warning && (
                                <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                              )}
                              {isLocked && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                  <Lock className="h-3 w-3" />
                                  <span>Brand locked</span>
                                </div>
                              )}
                            </div>

                            {/* Toggle Switch */}
                            <div className="flex justify-end">
                              <button
                                onClick={() => !isLocked && setPermission(perm.id, !isEnabled)}
                                disabled={isLocked}
                                className={cn(
                                  "relative w-11 h-6 rounded-full transition-colors",
                                  isLocked 
                                    ? "bg-gray-200 cursor-not-allowed opacity-50"
                                    : isEnabled
                                    ? "bg-[#7cb342]"
                                    : "bg-gray-300 hover:bg-gray-400"
                                )}
                              >
                                <div
                                  className={cn(
                                    "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform",
                                    isEnabled && "translate-x-5"
                                  )}
                                />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t bg-gray-900 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onRemove && (
              <Button
                variant="ghost"
                onClick={onRemove}
                className="text-red-400 hover:text-red-300 hover:bg-gray-800"
              >
                Remove Employee
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={onCancel}
              className="text-white hover:bg-gray-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[#ff9900] hover:bg-[#ff9900]/90 text-white"
              disabled={modifiedCount === 0}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}