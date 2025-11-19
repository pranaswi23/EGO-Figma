import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { toast } from 'sonner@2.0.3';
import {
  ChevronRight,
  ChevronDown,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  Lock,
  Save,
  RotateCcw,
  AlertCircle,
  Info
} from 'lucide-react';
import {
  PermissionLevel,
  PermissionCategory,
  PermissionItem,
  AMAZON_STYLE_CATEGORIES,
  setCategoryLevel,
  getCategoryLevelSummary
} from '../utils/permissionLevels';

interface AmazonStyleBrandPermissionsProps {
  brandId: string;
  brandName: string;
  initialPermissions?: Record<string, PermissionLevel>;
  onSave?: (permissions: Record<string, PermissionLevel>) => void;
  readOnly?: boolean;
}

export default function AmazonStyleBrandPermissions({
  brandId,
  brandName,
  initialPermissions,
  onSave,
  readOnly = false
}: AmazonStyleBrandPermissionsProps) {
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
    setPermissions(prev => ({
      ...prev,
      [permissionKey]: level
    }));
    setHasChanges(true);
  };

  const handleCategoryLevelChange = (category: PermissionCategory, level: PermissionLevel) => {
    const updated = setCategoryLevel(category, level, permissions);
    setPermissions(updated);
    setHasChanges(true);
    toast.success(`Set ${category.label} to ${level}`);
  };

  const applyTemplate = (templateName: string) => {
    const templates: Record<string, Record<string, PermissionLevel>> = {
      fullAccess: {},
      standardPartner: {},
      limitedPartner: {},
      readOnly: {}
    };

    // Full Access - everything to admin
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];
        templates.fullAccess[perm.key] = availableLevels.includes('admin') ? 'admin' : 
          availableLevels.includes('edit') ? 'edit' : 
          availableLevels.includes('view') ? 'view' : 'none';
      });
    });

    // Standard Partner - balanced permissions
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        if (perm.hasWarning) {
          templates.standardPartner[perm.key] = 'view'; // Limited access to sensitive data
        } else if (category.key === 'systemAccess' && perm.key === 'apiAccess') {
          templates.standardPartner[perm.key] = 'none'; // No API access
        } else if (category.key === 'advancedFeatures' && perm.key === 'viewBrandOnboarding') {
          templates.standardPartner[perm.key] = 'none'; // No brand onboarding
        } else {
          const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];
          templates.standardPartner[perm.key] = availableLevels.includes('edit') ? 'edit' : 
            availableLevels.includes('view') ? 'view' : 'none';
        }
      });
    });

    // Limited Partner - mostly view only
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        if (perm.hasWarning || category.key === 'sensitiveData') {
          templates.limitedPartner[perm.key] = 'none'; // No sensitive data
        } else if (category.key === 'dataExport' || category.key === 'automation') {
          templates.limitedPartner[perm.key] = 'none'; // No export or automation
        } else {
          templates.limitedPartner[perm.key] = 'view';
        }
      });
    });

    // Read Only - view only everywhere
    AMAZON_STYLE_CATEGORIES.forEach(category => {
      category.permissions.forEach(perm => {
        if (perm.hasWarning || category.key === 'sensitiveData') {
          templates.readOnly[perm.key] = 'none'; // No sensitive data
        } else {
          const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];
          templates.readOnly[perm.key] = availableLevels.includes('view') ? 'view' : 'none';
        }
      });
    });

    setPermissions(templates[templateName]);
    setHasChanges(true);
    toast.success(`Applied ${templateName} template`);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(permissions);
    }
    setHasChanges(false);
    toast.success('Permissions saved successfully');
  };

  const handleReset = () => {
    setPermissions(initialPermissions || getInitialPermissions());
    setHasChanges(false);
    toast.info('Permissions reset');
  };

  const getPermissionCount = () => {
    let enabled = 0;
    let total = 0;
    Object.values(permissions).forEach(level => {
      total++;
      if (level !== 'none') enabled++;
    });
    return { enabled, total };
  };

  const counts = getPermissionCount();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#7cb342]" />
            <h2 className="text-xl">Brand Permissions</h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Control what <strong>{brandName}</strong> can access in Epic Global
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
          <div className="text-xs text-muted-foreground">Permissions Enabled</div>
        </div>
      </div>

      {/* Quick Templates */}
      {!readOnly && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Templates</CardTitle>
            <CardDescription>
              Apply a pre-configured permission template to get started quickly
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-3">
              <Button
                variant="outline"
                onClick={() => applyTemplate('fullAccess')}
                className="h-auto flex-col py-4"
              >
                <CheckCircle2 className="h-5 w-5 mb-2 text-green-600" />
                <div className="text-sm">Full Access</div>
                <div className="text-xs text-muted-foreground">All permissions</div>
              </Button>

              <Button
                variant="outline"
                onClick={() => applyTemplate('standardPartner')}
                className="h-auto flex-col py-4"
              >
                <Shield className="h-5 w-5 mb-2 text-blue-600" />
                <div className="text-sm">Standard Partner</div>
                <div className="text-xs text-muted-foreground">Recommended</div>
              </Button>

              <Button
                variant="outline"
                onClick={() => applyTemplate('limitedPartner')}
                className="h-auto flex-col py-4"
              >
                <EyeOff className="h-5 w-5 mb-2 text-amber-600" />
                <div className="text-sm">Limited Partner</div>
                <div className="text-xs text-muted-foreground">Restricted access</div>
              </Button>

              <Button
                variant="outline"
                onClick={() => applyTemplate('readOnly')}
                className="h-auto flex-col py-4"
              >
                <Eye className="h-5 w-5 mb-2 text-gray-600" />
                <div className="text-sm">Read Only</div>
                <div className="text-xs text-muted-foreground">View only</div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Permissions List - Amazon Style */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detailed Permissions</CardTitle>
          <CardDescription>
            Expand categories to configure individual permissions. Amazon-style interface with None, View, Edit, and Admin levels.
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
                        const availableLevels = perm.availableLevels || ['none', 'view', 'edit', 'admin'];

                        return (
                          <div key={perm.key} className="px-6 py-4">
                            <div className="flex items-start justify-between gap-4">
                              {/* Permission Label */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{perm.label}</span>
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
                              </div>

                              {/* Permission Level Radio Buttons */}
                              <RadioGroup
                                value={currentLevel}
                                onValueChange={(value) => handlePermissionChange(perm.key, value as PermissionLevel)}
                                className="flex gap-6"
                                disabled={readOnly}
                              >
                                {(['none', 'view', 'edit', 'admin'] as PermissionLevel[]).map(level => (
                                  <div key={level} className="flex items-center space-x-2">
                                    <RadioGroupItem
                                      value={level}
                                      id={`${perm.key}-${level}`}
                                      disabled={readOnly || !availableLevels.includes(level)}
                                      className={availableLevels.includes(level) ? '' : 'opacity-30 cursor-not-allowed'}
                                    />
                                    <Label
                                      htmlFor={`${perm.key}-${level}`}
                                      className={`text-xs cursor-pointer ${
                                        !availableLevels.includes(level) ? 'opacity-30 cursor-not-allowed' : ''
                                      }`}
                                    >
                                      {level.charAt(0).toUpperCase() + level.slice(1)}
                                    </Label>
                                  </div>
                                ))}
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
