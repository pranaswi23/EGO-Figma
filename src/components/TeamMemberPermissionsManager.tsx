import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import {
  Shield, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, RotateCcw, Save,
  Package, DollarSign, Store, BarChart3, FileText, Warehouse, Settings,
  Globe, Download, Zap, Users, Info
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  TeamMemberPermissions,
  TeamMemberRole,
  TEAM_MEMBER_ROLE_TEMPLATES,
  createTeamMemberPermissions,
  isPermissionAvailableToBrand,
  getPermissionCounts,
  getPermissionDenialReason
} from '../utils/teamMemberPermissions';
import {
  BrandPermissions,
  PERMISSION_CATEGORIES,
  PERMISSION_LABELS
} from '../utils/brandPermissions';

const CATEGORY_ICONS: Record<string, any> = {
  productData: Package,
  financial: DollarSign,
  marketplace: Store,
  analytics: BarChart3,
  purchaseOrders: FileText,
  warehouse: Warehouse,
  advanced: Settings,
  system: Globe,
  dataExport: Download,
  automation: Zap,
};

interface TeamMemberPermissionsManagerProps {
  teamMemberId: string;
  teamMemberName: string;
  teamMemberEmail: string;
  brandPermissions: BrandPermissions;
  initialPermissions?: TeamMemberPermissions;
  onSave: (permissions: TeamMemberPermissions) => void;
  readOnly?: boolean;
}

export default function TeamMemberPermissionsManager({
  teamMemberId,
  teamMemberName,
  teamMemberEmail,
  brandPermissions,
  initialPermissions,
  onSave,
  readOnly = false
}: TeamMemberPermissionsManagerProps) {
  const [permissions, setPermissions] = useState<TeamMemberPermissions>(
    initialPermissions || 
    createTeamMemberPermissions(teamMemberId, teamMemberName, teamMemberEmail, 'BRAND_VIEWER', brandPermissions)
  );
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (initialPermissions) {
      setPermissions(initialPermissions);
    }
  }, [initialPermissions]);

  const handleRoleChange = (role: TeamMemberRole) => {
    const newPermissions = createTeamMemberPermissions(
      teamMemberId,
      teamMemberName,
      teamMemberEmail,
      role,
      brandPermissions
    );
    setPermissions(newPermissions);
    setHasChanges(true);
    
    const counts = getPermissionCounts(newPermissions, brandPermissions);
    if (counts.denied > 0) {
      toast.warning(
        `Applied ${role} role. ${counts.denied} permissions unavailable due to brand restrictions.`,
        { duration: 4000 }
      );
    } else {
      toast.success(`Applied ${TEAM_MEMBER_ROLE_TEMPLATES[role].label} role`);
    }
  };

  const handlePermissionToggle = (permKey: keyof BrandPermissions, checked: boolean) => {
    // Check if brand has this permission
    if (checked && !isPermissionAvailableToBrand(permKey, brandPermissions)) {
      const reason = getPermissionDenialReason(permKey, brandPermissions);
      toast.error(`Cannot enable: ${reason}`);
      return;
    }

    setPermissions(prev => ({
      ...prev,
      [permKey]: checked,
      role: 'CUSTOM' // Change to custom when manually toggling
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onSave(permissions);
    setHasChanges(false);
    toast.success('Team member permissions saved');
  };

  const handleReset = () => {
    if (initialPermissions) {
      setPermissions(initialPermissions);
    } else {
      const defaultPerms = createTeamMemberPermissions(
        teamMemberId,
        teamMemberName,
        teamMemberEmail,
        'BRAND_VIEWER',
        brandPermissions
      );
      setPermissions(defaultPerms);
    }
    setHasChanges(false);
    toast.info('Permissions reset');
  };

  const counts = getPermissionCounts(permissions, brandPermissions);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-xl">Team Member Permissions</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {teamMemberName} ({teamMemberEmail})
          </p>
          {readOnly && (
            <Badge variant="secondary" className="mt-2">
              <Lock className="mr-1 h-3 w-3" />
              Read Only
            </Badge>
          )}
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-semibold">{counts.granted}</div>
          <div className="text-xs text-muted-foreground">Permissions Granted</div>
        </div>
      </div>

      {/* Role Templates */}
      {!readOnly && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Role</CardTitle>
            <CardDescription>
              Choose a role template for {teamMemberName}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={permissions.role === 'BRAND_ADMIN' ? 'default' : 'outline'}
                onClick={() => handleRoleChange('BRAND_ADMIN')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-green-600" />
                <div className="text-sm">Brand Admin</div>
                <div className="text-xs text-muted-foreground">Full access</div>
              </Button>
              
              <Button
                variant={permissions.role === 'BRAND_MANAGER' ? 'default' : 'outline'}
                onClick={() => handleRoleChange('BRAND_MANAGER')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-blue-600" />
                <div className="text-sm">Brand Manager</div>
                <div className="text-xs text-muted-foreground">Manage operations</div>
              </Button>
              
              <Button
                variant={permissions.role === 'BRAND_EDITOR' ? 'default' : 'outline'}
                onClick={() => handleRoleChange('BRAND_EDITOR')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-amber-600" />
                <div className="text-sm">Brand Editor</div>
                <div className="text-xs text-muted-foreground">Edit products</div>
              </Button>
              
              <Button
                variant={permissions.role === 'BRAND_VIEWER' ? 'default' : 'outline'}
                onClick={() => handleRoleChange('BRAND_VIEWER')}
                className="h-auto flex-col py-4"
              >
                <Eye className="h-5 w-5 mb-2 text-gray-600" />
                <div className="text-sm">Brand Viewer</div>
                <div className="text-xs text-muted-foreground">View only</div>
              </Button>
            </div>
            
            {permissions.role === 'CUSTOM' && (
              <Alert className="mt-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Custom role - permissions have been manually modified
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Brand Restriction Warning */}
      {counts.denied > 0 && (
        <Alert className="bg-amber-50 border-amber-200">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription>
            <strong>{counts.denied} permissions unavailable</strong> because the brand doesn't have them.
            Locked permissions are grayed out below.
          </AlertDescription>
        </Alert>
      )}

      {/* Granular Permissions */}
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
                {category.permissions.map(permKey => {
                  const brandHasPermission = isPermissionAvailableToBrand(permKey as keyof BrandPermissions, brandPermissions);
                  const isChecked = permissions[permKey as keyof BrandPermissions] as boolean;
                  const denialReason = getPermissionDenialReason(permKey as keyof BrandPermissions, brandPermissions);
                  
                  return (
                    <div 
                      key={permKey} 
                      className={`flex items-center justify-between ${!brandHasPermission ? 'opacity-50' : ''}`}
                    >
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Label 
                              htmlFor={permKey} 
                              className={`flex-1 flex items-center gap-2 ${brandHasPermission ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                            >
                              {PERMISSION_LABELS[permKey]}
                              {!brandHasPermission && (
                                <Lock className="h-3 w-3 text-muted-foreground" />
                              )}
                            </Label>
                          </TooltipTrigger>
                          {denialReason && (
                            <TooltipContent>
                              <p>{denialReason}</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                      
                      <Switch
                        id={permKey}
                        checked={isChecked}
                        onCheckedChange={(checked) => 
                          !readOnly && handlePermissionToggle(permKey as keyof BrandPermissions, checked)
                        }
                        disabled={readOnly || !brandHasPermission}
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Important Notes */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Limited by Brand:</strong> This team member can only access features that the brand has permission for.
          Grayed out permissions indicate the brand doesn't have access.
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

      {/* Permission Summary */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Current Role</div>
              <div className="font-semibold">{TEAM_MEMBER_ROLE_TEMPLATES[permissions.role].label}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Permissions Granted</div>
              <div className="font-semibold">{counts.granted} of {counts.wanted} requested</div>
            </div>
            {counts.denied > 0 && (
              <div className="col-span-2">
                <div className="text-muted-foreground">Restricted by Brand</div>
                <div className="font-semibold text-amber-600">{counts.denied} permissions unavailable</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
