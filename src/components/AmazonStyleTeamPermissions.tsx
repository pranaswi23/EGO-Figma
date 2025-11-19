import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { toast } from 'sonner@2.0.3';
import {
  ChevronRight,
  ChevronDown,
  Users,
  Eye,
  EyeOff,
  Shield,
  Lock,
  Save,
  RotateCcw,
  AlertCircle,
  Info,
  CheckCircle2
} from 'lucide-react';
import {
  PermissionLevel,
  PermissionCategory,
  PermissionItem,
  AMAZON_STYLE_CATEGORIES,
  setCategoryLevel,
  getCategoryLevelSummary
} from '../utils/permissionLevels';

interface AmazonStyleTeamPermissionsProps {
  teamMemberId: string;
  teamMemberName: string;
  teamMemberEmail: string;
  brandPermissions: Record<string, PermissionLevel>; // Brand's permission ceiling
  initialPermissions?: Record<string, PermissionLevel>;
  onSave: (permissions: Record<string, PermissionLevel>) => void;
  readOnly?: boolean;
}

export default function AmazonStyleTeamPermissions({
  teamMemberId,
  teamMemberName,
  teamMemberEmail,
  brandPermissions,
  initialPermissions,
  onSave,
  readOnly = false
}: AmazonStyleTeamPermissionsProps) {
  // Initialize permissions from props or defaults
  const getInitialPermissions = (): Record<string, PermissionLevel> => {
    if (initialPermissions) return initialPermissions;

    // Default to 'none' for all permissions
    const defaults: Record<string, PermissionLevel> = {};
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        defaults[perm.key] = 'none';
      });
    });
    return defaults;
  };

  const [permissions, setPermissions] = useState<Record<string, PermissionLevel>>(getInitialPermissions());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(AMAZON_STYLE_CATEGORIES.map(c => c.key))
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>('custom');

  const toggleCategory = (categoryKey: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryKey)) {
      newExpanded.delete(categoryKey);
    } else {
      newExpanded.add(categoryKey);
    }
    setExpandedCategories(newExpanded);
  };

  const handlePermissionChange = (permissionKey: string, level: PermissionLevel) => {
    // Check if team member can have this permission level based on brand permissions
    const brandLevel = brandPermissions[permissionKey] || 'none';
    const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
    const brandLevelIndex = levelOrder.indexOf(brandLevel);
    const requestedLevelIndex = levelOrder.indexOf(level);

    if (requestedLevelIndex > brandLevelIndex) {
      toast.error(`Cannot grant ${level} permission - brand only has ${brandLevel} access`);
      return;
    }

    setPermissions(prev => ({
      ...prev,
      [permissionKey]: level
    }));
    setHasChanges(true);
    setSelectedRole('custom');
  };

  const handleCategoryLevelChange = (category: PermissionCategory, level: PermissionLevel) => {
    const updated: Record<string, PermissionLevel> = { ...permissions };

    category.permissions.forEach(perm => {
      const brandLevel = brandPermissions[perm.key] || 'none';
      const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
      const brandLevelIndex = levelOrder.indexOf(brandLevel);
      const requestedLevelIndex = levelOrder.indexOf(level);

      // Only set if brand allows it
      if (requestedLevelIndex <= brandLevelIndex) {
        const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];
        if (availableLevels.includes(level)) {
          updated[perm.key] = level;
        }
      }
    });

    setPermissions(updated);
    setHasChanges(true);
    setSelectedRole('custom');
    toast.success(`Set ${category.label} to ${level} (within brand limits)`);
  };

  const applyRole = (roleName: string) => {
    const roles: Record<string, Record<string, PermissionLevel>> = {
      brandAdmin: {},
      brandManager: {},
      brandEditor: {},
      brandViewer: {}
    };

    // Brand Admin - maximum permissions allowed by brand
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        const brandLevel = brandPermissions[perm.key] || 'none';
        roles.brandAdmin[perm.key] = brandLevel; // Match brand level
      });
    });

    // Brand Manager - edit access where brand allows, view elsewhere
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        const brandLevel = brandPermissions[perm.key] || 'none';
        const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
        const brandLevelIndex = levelOrder.indexOf(brandLevel);

        if (perm.key.includes('approve') || perm.key.includes('configure')) {
          roles.brandManager[perm.key] = 'none'; // No approval/config permissions
        } else if (brandLevelIndex >= levelOrder.indexOf('edit')) {
          roles.brandManager[perm.key] = 'edit';
        } else {
          roles.brandManager[perm.key] = brandLevel;
        }
      });
    });

    // Brand Editor - view and edit products, limited elsewhere
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        const brandLevel = brandPermissions[perm.key] || 'none';
        const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
        const brandLevelIndex = levelOrder.indexOf(brandLevel);

        if (category.key === 'productInformation' || category.key === 'marketplaceManagement') {
          // Edit access to products and listings
          if (brandLevelIndex >= levelOrder.indexOf('edit')) {
            roles.brandEditor[perm.key] = 'edit';
          } else {
            roles.brandEditor[perm.key] = brandLevel;
          }
        } else if (perm.hasWarning || category.key === 'sensitiveData') {
          roles.brandEditor[perm.key] = 'none'; // No sensitive data
        } else {
          // View only elsewhere
          if (brandLevelIndex >= levelOrder.indexOf('view')) {
            roles.brandEditor[perm.key] = 'view';
          } else {
            roles.brandEditor[perm.key] = 'none';
          }
        }
      });
    });

    // Brand Viewer - view only everywhere
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        const brandLevel = brandPermissions[perm.key] || 'none';
        const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
        const brandLevelIndex = levelOrder.indexOf(brandLevel);

        if (perm.hasWarning || category.key === 'sensitiveData') {
          roles.brandViewer[perm.key] = 'none'; // No sensitive data
        } else if (brandLevelIndex >= levelOrder.indexOf('view')) {
          roles.brandViewer[perm.key] = 'view';
        } else {
          roles.brandViewer[perm.key] = 'none';
        }
      });
    });

    setPermissions(roles[roleName]);
    setSelectedRole(roleName);
    setHasChanges(true);
    toast.success(`Applied ${roleName} role (within brand limits)`);
  };

  const handleSave = () => {
    onSave(permissions);
    setHasChanges(false);
    toast.success('Team member permissions saved');
  };

  const handleReset = () => {
    setPermissions(initialPermissions || getInitialPermissions());
    setHasChanges(false);
    setSelectedRole('custom');
    toast.info('Permissions reset');
  };

  const getPermissionCount = () => {
    let enabled = 0;
    let locked = 0;
    let total = 0;

    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        total++;
        const teamLevel = permissions[perm.key] || 'none';
        const brandLevel = brandPermissions[perm.key] || 'none';

        if (teamLevel !== 'none') enabled++;
        if (brandLevel === 'none') locked++;
      });
    });

    return { enabled, total, locked };
  };

  const counts = getPermissionCount();

  // Check if a permission is locked by brand
  const isLockedByBrand = (permissionKey: string, requestedLevel: PermissionLevel): boolean => {
    const brandLevel = brandPermissions[permissionKey] || 'none';
    const levelOrder: PermissionLevel[] = ['none', 'view', 'edit', 'admin'];
    const brandLevelIndex = levelOrder.indexOf(brandLevel);
    const requestedLevelIndex = levelOrder.indexOf(requestedLevel);
    return requestedLevelIndex > brandLevelIndex;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#7cb342]" />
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
          <div className="text-2xl font-semibold text-[#7cb342]">{counts.enabled}/{counts.total}</div>
          <div className="text-xs text-muted-foreground">Permissions Granted</div>
          {counts.locked > 0 && (
            <div className="text-xs text-amber-600 mt-1">{counts.locked} locked by brand</div>
          )}
        </div>
      </div>

      {/* Role Templates */}
      {!readOnly && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Role</CardTitle>
            <CardDescription>
              Choose a role template for {teamMemberName} (limited by brand permissions)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-3">
              <Button
                variant={selectedRole === 'brandAdmin' ? 'default' : 'outline'}
                onClick={() => applyRole('brandAdmin')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-green-600" />
                <div className="text-sm">Brand Admin</div>
                <div className="text-xs text-muted-foreground">Full access</div>
              </Button>

              <Button
                variant={selectedRole === 'brandManager' ? 'default' : 'outline'}
                onClick={() => applyRole('brandManager')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-blue-600" />
                <div className="text-sm">Brand Manager</div>
                <div className="text-xs text-muted-foreground">Manage operations</div>
              </Button>

              <Button
                variant={selectedRole === 'brandEditor' ? 'default' : 'outline'}
                onClick={() => applyRole('brandEditor')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-amber-600" />
                <div className="text-sm">Brand Editor</div>
                <div className="text-xs text-muted-foreground">Edit products</div>
              </Button>

              <Button
                variant={selectedRole === 'brandViewer' ? 'default' : 'outline'}
                onClick={() => applyRole('brandViewer')}
                className="h-auto flex-col py-4"
              >
                <Eye className="h-5 w-5 mb-2 text-gray-600" />
                <div className="text-sm">Brand Viewer</div>
                <div className="text-xs text-muted-foreground">View only</div>
              </Button>
            </div>

            {selectedRole === 'custom' && (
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
      {counts.locked > 0 && (
        <Alert className="bg-amber-50 border-amber-200">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription>
            <strong>{counts.locked} permissions unavailable</strong> because the brand doesn't have them.
            Locked permissions are shown with a lock icon below.
          </AlertDescription>
        </Alert>
      )}

      {/* Permissions List - Amazon Style */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detailed Permissions</CardTitle>
          <CardDescription>
            Team member permissions cannot exceed brand permissions. Locked items indicate brand restrictions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 p-0">
          <TooltipProvider>
            {AMAZON_STYLE_CATEGORIES.map((category, idx) => {
              const isExpanded = expandedCategories.has(category.key);
              const summary = getCategoryLevelSummary(category, permissions);

              return (
                <div key={category.key}>
                  {idx > 0 && <Separator />}

                  {/* Category Header */}
                  <div className="bg-gray-50 px-6 py-3">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => toggleCategory(category.key)}
                        className="flex items-center gap-2 text-left flex-1"
                        disabled={readOnly}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-gray-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-600" />
                        )}
                        <span className="font-medium">{category.label}</span>
                        {summary.level !== 'mixed' && (
                          <Badge variant="outline" className="ml-2 text-xs">
                            {summary.level}
                          </Badge>
                        )}
                      </button>

                      {!readOnly && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => handleCategoryLevelChange(category, 'none')}
                          >
                            None
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => handleCategoryLevelChange(category, 'view')}
                          >
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => handleCategoryLevelChange(category, 'edit')}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => handleCategoryLevelChange(category, 'admin')}
                          >
                            Admin
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Category Permissions */}
                  {isExpanded && (
                    <div className="divide-y">
                      {category.permissions.map(perm => {
                        const currentLevel = permissions[perm.key] || 'none';
                        const brandLevel = brandPermissions[perm.key] || 'none';
                        const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];

                        return (
                          <div key={perm.key} className="px-6 py-4">
                            <div className="flex items-start justify-between gap-4">
                              {/* Permission Label */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{perm.label}</span>
                                  {brandLevel === 'none' && (
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <Lock className="h-4 w-4 text-gray-400" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="text-xs max-w-xs">Brand doesn't have this permission</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  )}
                                  {perm.hasWarning && (
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <AlertCircle className="h-4 w-4 text-amber-600" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="text-xs max-w-xs">{perm.warningTooltip}</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  )}
                                  {perm.hasInfo && (
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <Info className="h-4 w-4 text-blue-600" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p className="text-xs max-w-xs">{perm.infoTooltip}</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  )}
                                </div>
                                {perm.description && (
                                  <p className="text-xs text-muted-foreground mt-1">{perm.description}</p>
                                )}
                                {brandLevel !== 'none' && brandLevel !== 'admin' && (
                                  <p className="text-xs text-amber-600 mt-1">
                                    Brand limit: {brandLevel}
                                  </p>
                                )}
                              </div>

                              {/* Permission Level Radio Buttons */}
                              <RadioGroup
                                value={currentLevel}
                                onValueChange={(value) => handlePermissionChange(perm.key, value as PermissionLevel)}
                                className="flex gap-6"
                                disabled={readOnly}
                              >
                                {(['none', 'view', 'edit', 'admin'] as PermissionLevel[]).map(level => {
                                  const isLocked = isLockedByBrand(perm.key, level);
                                  const isAvailable = availableLevels.includes(level);

                                  return (
                                    <div key={level} className="flex items-center space-x-2">
                                      <RadioGroupItem
                                        value={level}
                                        id={`${perm.key}-${level}`}
                                        disabled={readOnly || !isAvailable || isLocked}
                                        className={isAvailable && !isLocked ? '' : 'opacity-30 cursor-not-allowed'}
                                      />
                                      <Label
                                        htmlFor={`${perm.key}-${level}`}
                                        className={`text-xs cursor-pointer ${
                                          !isAvailable || isLocked ? 'opacity-30 cursor-not-allowed' : ''
                                        }`}
                                      >
                                        {level.charAt(0).toUpperCase() + level.slice(1)}
                                        {isLocked && ' 🔒'}
                                      </Label>
                                    </div>
                                  );
                                })}
                              </RadioGroup>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </TooltipProvider>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      {!readOnly && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>

          <Button
            onClick={handleSave}
            disabled={!hasChanges}
            className="bg-[#7cb342] hover:bg-[#689f38]"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Permissions
          </Button>
        </div>
      )}

      {hasChanges && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <div className="flex items-center gap-2 text-amber-800 text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>You have unsaved changes</span>
          </div>
        </div>
      )}
    </div>
  );
}
