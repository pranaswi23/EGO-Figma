import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import {
  Shield,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  FileText,
  DollarSign,
  ShoppingCart,
  BarChart3,
  Package,
  Warehouse,
  Settings,
  Download,
  Zap,
  AlertCircle,
  CheckCircle2,
  Lock
} from "lucide-react";
import {
  BrandPermissions,
  PERMISSION_TEMPLATES,
  PERMISSION_CATEGORIES,
  PERMISSION_LABELS,
  saveBrandPermissions,
  createPermissionsFromTemplate
} from "../utils/brandPermissions";

interface BrandPermissionsManagerProps {
  brandId: string;
  brandName: string;
  initialPermissions?: BrandPermissions;
  onSave?: (permissions: BrandPermissions) => void;
  readOnly?: boolean;
}

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  productData: Package,
  financial: DollarSign,
  marketplace: ShoppingCart,
  analytics: BarChart3,
  purchaseOrders: FileText,
  warehouse: Warehouse,
  advanced: Settings,
  system: Shield,
  dataExport: Download,
  automation: Zap
};

export default function BrandPermissionsManager({
  brandId,
  brandName,
  initialPermissions,
  onSave,
  readOnly = false
}: BrandPermissionsManagerProps) {
  const [permissions, setPermissions] = useState<BrandPermissions>(
    initialPermissions || createPermissionsFromTemplate(brandId, brandName, 'STANDARD_PARTNER')
  );
  
  const [hasChanges, setHasChanges] = useState(false);

  const handlePermissionToggle = (key: keyof BrandPermissions, value: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const handleApplyTemplate = (template: keyof typeof PERMISSION_TEMPLATES) => {
    setPermissions(createPermissionsFromTemplate(brandId, brandName, template));
    setHasChanges(true);
    toast.success(`Applied ${template.replace('_', ' ')} template`);
  };

  const handleSave = () => {
    const updatedPermissions = {
      ...permissions,
      updatedAt: new Date().toISOString()
    };
    
    saveBrandPermissions(updatedPermissions);
    setPermissions(updatedPermissions);
    setHasChanges(false);
    
    if (onSave) {
      onSave(updatedPermissions);
    }
    
    toast.success('Permissions saved successfully');
  };

  const handleReset = () => {
    if (initialPermissions) {
      setPermissions(initialPermissions);
    } else {
      setPermissions(createPermissionsFromTemplate(brandId, brandName, 'STANDARD_PARTNER'));
    }
    setHasChanges(false);
    toast.info('Permissions reset');
  };

  const handleToggleAllReports = (enabled: boolean) => {
    setPermissions(prev => ({
      ...prev,
      viewProductReports: enabled,
      viewFinancialReports: enabled,
      viewMarketplaceReports: enabled,
      viewAnalyticsReports: enabled,
      viewPurchaseOrderReports: enabled,
      viewWarehouseReports: enabled,
      viewAdvancedReports: enabled,
      viewSystemReports: enabled,
      viewDataExportReports: enabled,
      viewAutomationReports: enabled
    }));
    setHasChanges(true);
    toast.success(enabled ? 'All reports enabled' : 'All reports disabled');
  };

  const getReportPermissionForCategory = (categoryKey: string): keyof BrandPermissions | null => {
    const mapping: Record<string, keyof BrandPermissions> = {
      productData: 'viewProductReports',
      financial: 'viewFinancialReports',
      marketplace: 'viewMarketplaceReports',
      analytics: 'viewAnalyticsReports',
      purchaseOrders: 'viewPurchaseOrderReports',
      warehouse: 'viewWarehouseReports',
      advanced: 'viewAdvancedReports',
      system: 'viewSystemReports',
      dataExport: 'viewDataExportReports',
      automation: 'viewAutomationReports'
    };
    return mapping[categoryKey] || null;
  };

  const getPermissionCount = () => {
    const allKeys = Object.keys(permissions).filter(
      key => !['brandId', 'brandName', 'updatedAt', 'updatedBy'].includes(key)
    );
    const enabled = allKeys.filter(key => permissions[key as keyof BrandPermissions] === true);
    return { total: allKeys.length, enabled: enabled.length };
  };

  const counts = getPermissionCount();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-xl">Brand Permissions</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Control what <strong>{brandName}</strong> can see and do in the system
          </p>
          {readOnly && (
            <Badge variant="secondary" className="mt-2">
              <Lock className="mr-1 h-3 w-3" />
              Read Only
            </Badge>
          )}
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-semibold">{counts.enabled}/{counts.total}</div>
          <div className="text-xs text-muted-foreground">Permissions Enabled</div>
        </div>
      </div>

      {/* Template Selector */}
      {!readOnly && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Templates</CardTitle>
            <CardDescription>
              Apply a pre-configured permission template
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-3">
              <Button
                variant="outline"
                onClick={() => handleApplyTemplate('FULL_ACCESS')}
                className="h-auto flex-col py-4"
              >
                <CheckCircle2 className="h-5 w-5 mb-2 text-green-600" />
                <div className="text-sm">Full Access</div>
                <div className="text-xs text-muted-foreground">All permissions</div>
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleApplyTemplate('STANDARD_PARTNER')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-blue-600" />
                <div className="text-sm">Standard Partner</div>
                <div className="text-xs text-muted-foreground">Recommended</div>
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleApplyTemplate('LIMITED_PARTNER')}
                className="h-auto flex-col py-4"
              >
                <EyeOff className="h-5 w-5 mb-2 text-amber-600" />
                <div className="text-sm">Limited Partner</div>
                <div className="text-xs text-muted-foreground">Restricted access</div>
              </Button>
              
              <Button
                variant="outline"
                onClick={() => handleApplyTemplate('READ_ONLY')}
                className="h-auto flex-col py-4"
              >
                <Eye className="h-5 w-5 mb-2 text-gray-600" />
                <div className="text-sm">Read Only</div>
                <div className="text-xs text-muted-foreground">View only</div>
              </Button>
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-2">
              <Label className="text-sm">Report Access Controls</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleAllReports(true)}
                  className="flex-1"
                >
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Enable All Reports
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleAllReports(false)}
                  className="flex-1"
                >
                  <EyeOff className="mr-2 h-4 w-4" />
                  Disable All Reports
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Permissions by Category */}
      <Tabs defaultValue="productData" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {Object.entries(PERMISSION_CATEGORIES).slice(0, 5).map(([key, category]) => {
            const Icon = CATEGORY_ICONS[key];
            return (
              <TabsTrigger key={key} value={key} className="text-xs">
                <Icon className="h-3 w-3 mr-1" />
                {category.label.split(' ')[0]}
              </TabsTrigger>
            );
          })}
        </TabsList>
        
        <TabsList className="grid w-full grid-cols-5 mt-2">
          {Object.entries(PERMISSION_CATEGORIES).slice(5, 10).map(([key, category]) => {
            const Icon = CATEGORY_ICONS[key];
            return (
              <TabsTrigger key={key} value={key} className="text-xs">
                <Icon className="h-3 w-3 mr-1" />
                {category.label.split(' ')[0]}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {Object.entries(PERMISSION_CATEGORIES).map(([categoryKey, category]) => (
          <TabsContent key={categoryKey} value={categoryKey} className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex items-start gap-3">
                  {(() => {
                    const Icon = CATEGORY_ICONS[categoryKey];
                    return <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />;
                  })()}
                  <div className="flex-1">
                    <CardTitle className="text-base">{category.label}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </div>
                  <Badge variant="secondary">
                    {category.permissions.filter(p => permissions[p as keyof BrandPermissions]).length}/{category.permissions.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Report Access Toggle for this Category */}
                {getReportPermissionForCategory(categoryKey) && (
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`report-${categoryKey}`} className="flex-1 cursor-pointer">
                      {PERMISSION_LABELS[getReportPermissionForCategory(categoryKey)!]}
                    </Label>
                    <Switch
                      id={`report-${categoryKey}`}
                      checked={permissions[getReportPermissionForCategory(categoryKey)!] as boolean}
                      onCheckedChange={(checked) => 
                        !readOnly && handlePermissionToggle(getReportPermissionForCategory(categoryKey)!, checked)
                      }
                      disabled={readOnly}
                    />
                  </div>
                )}
                
                {/* Regular Permissions */}
                {category.permissions.map(permKey => (
                  <div key={permKey} className="flex items-center justify-between">
                    <Label htmlFor={permKey} className="flex-1 cursor-pointer">
                      {PERMISSION_LABELS[permKey]}
                    </Label>
                    <Switch
                      id={permKey}
                      checked={permissions[permKey as keyof BrandPermissions] as boolean}
                      onCheckedChange={(checked) => 
                        !readOnly && handlePermissionToggle(permKey as keyof BrandPermissions, checked)
                      }
                      disabled={readOnly}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Important Notes */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> These permissions control what the brand can see when they log in.
          Epic admins always have full access regardless of these settings.
          {!readOnly && " Changes take effect immediately after saving."}
        </AlertDescription>
      </Alert>

      {/* Actions */}
      {!readOnly && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={!hasChanges}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Badge variant="secondary" className="animate-pulse">
                Unsaved Changes
              </Badge>
            )}
            <Button
              onClick={handleSave}
              disabled={!hasChanges}
            >
              <Save className="mr-2 h-4 w-4" />
              Save Permissions
            </Button>
          </div>
        </div>
      )}

      {/* Last Updated */}
      {permissions.updatedAt && (
        <div className="text-xs text-muted-foreground text-center pt-4 border-t">
          Last updated: {new Date(permissions.updatedAt).toLocaleString()}
          {permissions.updatedBy && ` by ${permissions.updatedBy}`}
        </div>
      )}
    </div>
  );
}
