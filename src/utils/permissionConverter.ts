/**
 * Utility to convert between old BrandPermissions (boolean) and new PermissionLevel system
 */

import { BrandPermissions } from './brandPermissions';
import { PermissionLevel } from './permissionLevels';

/**
 * Convert boolean brand permissions to permission levels
 * For brand permissions, we use a simple mapping:
 * - false -> 'none'
 * - true -> 'edit' (or 'view' for view-only permissions)
 */
export function brandPermissionsToLevels(
  brandPerms: BrandPermissions
): Record<string, PermissionLevel> {
  const levels: Record<string, PermissionLevel> = {};
  
  // Helper to determine level based on permission name and value
  const getLevel = (key: string, value: boolean): PermissionLevel => {
    if (!value) return 'none';
    
    // View-only permissions
    if (key.startsWith('view') || key.startsWith('access')) {
      return 'view';
    }
    
    // Edit/manage permissions
    if (key.startsWith('edit') || key.startsWith('manage') || key.startsWith('create')) {
      return 'edit';
    }
    
    // Approve/configure permissions get admin
    if (key.includes('approve') || key.includes('configure') || key === 'apiAccess') {
      return 'admin';
    }
    
    // Default to edit for enabled boolean permissions
    return 'edit';
  };
  
  // Convert all brand permissions
  Object.entries(brandPerms).forEach(([key, value]) => {
    // Skip metadata fields
    if (key === 'brandId' || key === 'brandName' || key === 'updatedAt' || key === 'updatedBy') {
      return;
    }
    
    if (typeof value === 'boolean') {
      levels[key] = getLevel(key, value);
    }
  });
  
  return levels;
}

/**
 * Convert permission levels back to boolean brand permissions
 * For compatibility with existing system
 */
export function levelsToBoolean(
  levels: Record<string, PermissionLevel>
): Record<string, boolean> {
  const booleans: Record<string, boolean> = {};
  
  Object.entries(levels).forEach(([key, level]) => {
    booleans[key] = level !== 'none';
  });
  
  return booleans;
}
