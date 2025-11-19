/**
 * ORGANIZATION CONFIGURATION
 * 
 * Single source of truth for organization ID throughout the entire application.
 * 
 * USE THIS EVERYWHERE:
 * - Brand creation
 * - Product creation
 * - All backend API calls
 * - All frontend services
 * 
 * DO NOT hardcode organization IDs anywhere else in the codebase!
 */

export const ORGANIZATION_ID = 'org_epicglobal_main';

/**
 * Get the current organization ID
 * Always returns the same org ID for consistency
 */
export function getOrganizationId(): string {
  return ORGANIZATION_ID;
}

/**
 * Create organization-scoped key for KV store
 */
export function createOrgKey(prefix: string, id: string): string {
  return `organization_${ORGANIZATION_ID}_${prefix}_${id}`;
}

/**
 * Parse organization ID from a key
 */
export function parseOrgIdFromKey(key: string): string | null {
  const match = key.match(/^organization_([^_]+)_/);
  return match ? match[1] : null;
}
