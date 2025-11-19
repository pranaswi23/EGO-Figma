/**
 * Version Tracking Utility
 * Automatically track changes to entities and create version history
 */

import { projectId, publicAnonKey } from './supabase/info';

interface VersionEntry {
  id: string;
  entityId: string;
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account';
  version: number;
  timestamp: string;
  user: string;
  userEmail: string;
  action: 'created' | 'updated' | 'deleted' | 'approved' | 'rejected';
  changes: ChangeDetail[];
  snapshot: any;
}

interface ChangeDetail {
  field: string;
  oldValue: any;
  newValue: any;
  fieldLabel: string;
}

/**
 * Create a new version entry
 */
export async function createVersion(
  entityId: string,
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account',
  action: 'created' | 'updated' | 'deleted' | 'approved' | 'rejected',
  oldData: any | null,
  newData: any,
  user: string,
  userEmail: string
): Promise<boolean> {
  try {
    // Detect changes
    const changes = oldData ? detectChanges(oldData, newData) : [];
    
    // Get current version number
    const currentVersion = await getLatestVersion(entityId, entityType);
    
    const versionEntry: Partial<VersionEntry> = {
      entityId,
      entityType,
      version: currentVersion + 1,
      timestamp: new Date().toISOString(),
      user,
      userEmail,
      action,
      changes,
      snapshot: newData
    };
    
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/version-history/create`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(versionEntry)
      }
    );
    
    return response.ok;
  } catch (error) {
    console.error('Error creating version:', error);
    return false;
  }
}

/**
 * Get latest version number for an entity
 */
async function getLatestVersion(entityId: string, entityType: string): Promise<number> {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/version-history/${entityType}/${entityId}`,
      {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data.versions && data.versions.length > 0) {
        return Math.max(...data.versions.map((v: VersionEntry) => v.version));
      }
    }
    
    return 0;
  } catch (error) {
    console.error('Error getting latest version:', error);
    return 0;
  }
}

/**
 * Detect changes between old and new data
 */
function detectChanges(oldData: any, newData: any): ChangeDetail[] {
  const changes: ChangeDetail[] = [];
  
  // Get all keys from both objects
  const allKeys = new Set([
    ...Object.keys(oldData || {}),
    ...Object.keys(newData || {})
  ]);
  
  // Field labels mapping
  const fieldLabels: { [key: string]: string } = {
    companyName: 'Company Name',
    ein: 'EIN',
    contactEmail: 'Contact Email',
    contactPhone: 'Contact Phone',
    address: 'Address',
    website: 'Website',
    description: 'Description',
    status: 'Status',
    title: 'Product Title',
    category: 'Category',
    price: 'Price',
    msrp: 'MSRP',
    costOfGoodsSold: 'Cost of Goods Sold',
    sku: 'SKU',
    brand: 'Brand',
    brandName: 'Brand Name',
    teamMembers: 'Team Members',
    selectedMarketplaces: 'Marketplaces',
    selectedCountries: 'Countries'
  };
  
  for (const key of allKeys) {
    // Skip internal fields
    if (['id', 'createdAt', 'updatedAt', 'lastSavedAt'].includes(key)) continue;
    
    const oldValue = oldData?.[key];
    const newValue = newData?.[key];
    
    // Check if values are different
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes.push({
        field: key,
        oldValue,
        newValue,
        fieldLabel: fieldLabels[key] || key.charAt(0).toUpperCase() + key.slice(1)
      });
    }
  }
  
  return changes;
}

/**
 * Hook to automatically track changes on update
 */
export async function trackUpdate<T>(
  entityId: string,
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account',
  oldData: T,
  newData: T,
  user: string = 'system',
  userEmail: string = 'system@epicglobal.com'
): Promise<void> {
  await createVersion(
    entityId,
    entityType,
    'updated',
    oldData,
    newData,
    user,
    userEmail
  );
}

/**
 * Track entity creation
 */
export async function trackCreation<T>(
  entityId: string,
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account',
  data: T,
  user: string = 'system',
  userEmail: string = 'system@epicglobal.com'
): Promise<void> {
  await createVersion(
    entityId,
    entityType,
    'created',
    null,
    data,
    user,
    userEmail
  );
}

/**
 * Track entity deletion
 */
export async function trackDeletion<T>(
  entityId: string,
  entityType: 'product' | 'brand' | 'listing' | 'marketplace_account',
  data: T,
  user: string = 'system',
  userEmail: string = 'system@epicglobal.com'
): Promise<void> {
  await createVersion(
    entityId,
    entityType,
    'deleted',
    data,
    null,
    user,
    userEmail
  );
}
