/**
 * DAM Auto-Creation Utility
 * Phase 4: Automatically creates DAM folder structure when brand is created/approved
 */

import { projectId, publicAnonKey } from './supabase/info';

export interface DAMFolderStructure {
  brandId: string;
  brandName: string;
  folders: {
    name: string;
    description: string;
    subfolders?: string[];
  }[];
}

/**
 * Default folder structure for new brands
 */
export const DEFAULT_BRAND_FOLDER_STRUCTURE = [
  {
    name: 'Product Images',
    description: 'Main product photos, lifestyle shots, and infographics',
    subfolders: ['Main Images', 'Lifestyle', 'Infographics', 'A+ Content', 'Videos']
  },
  {
    name: 'Documents',
    description: 'Product documentation and compliance files',
    subfolders: ['Product Specs', 'User Manuals', 'Certificates', 'Test Reports']
  },
  {
    name: 'Compliance',
    description: 'Regulatory and compliance documentation',
    subfolders: ['FDA', 'CE', 'FCC', 'Safety Data Sheets', 'Prop 65']
  },
  {
    name: 'Brand Assets',
    description: 'Logos, brand guidelines, and marketing materials',
    subfolders: ['Logos', 'Brand Guidelines', 'Marketing Materials', 'Templates']
  },
  {
    name: 'Packaging',
    description: 'Package designs and inserts',
    subfolders: ['Box Design', 'Inserts', 'Labels', 'Barcodes']
  }
];

/**
 * Create DAM library for a brand
 */
export async function createBrandDAMLibrary(brandId: string, brandName: string): Promise<boolean> {
  console.log(`📁 Creating DAM library for brand: ${brandName} (${brandId})`);
  
  try {
    // In a real implementation, this would:
    // 1. Create folder structure in cloud storage (S3, Google Cloud Storage, etc.)
    // 2. Set up permissions for brand users
    // 3. Create metadata entries in database
    
    // For now, we'll create the structure in KV store
    const folderStructure: DAMFolderStructure = {
      brandId,
      brandName,
      folders: DEFAULT_BRAND_FOLDER_STRUCTURE
    };
    
    // Store in KV
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/dam/create-library`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(folderStructure)
      }
    );
    
    if (response.ok) {
      console.log(`✅ DAM library created for ${brandName}`);
      return true;
    } else {
      console.error(`❌ Failed to create DAM library for ${brandName}`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Error creating DAM library:`, error);
    return false;
  }
}

/**
 * Auto-create DAM when brand is approved
 */
export async function onBrandApproved(brandId: string, brandName: string): Promise<void> {
  console.log(`🎉 Brand approved: ${brandName}`);
  
  // Create DAM library
  const damCreated = await createBrandDAMLibrary(brandId, brandName);
  
  if (damCreated) {
    console.log(`✅ DAM library auto-created for ${brandName}`);
    
    // Could also trigger other automations:
    // - Send welcome email
    // - Create default warehouse allocations
    // - Set up initial marketplace connections
    // - Generate API credentials
  } else {
    console.warn(`⚠️ Failed to auto-create DAM for ${brandName}`);
  }
}

/**
 * Get DAM library for a brand
 */
export async function getBrandDAMLibrary(brandId: string): Promise<DAMFolderStructure | null> {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/dam/library/${brandId}`,
      {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      return data.library;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching DAM library:`, error);
    return null;
  }
}

/**
 * Add custom folder to brand DAM
 */
export async function addDAMFolder(
  brandId: string,
  folderName: string,
  description: string,
  parentFolder?: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/dam/add-folder`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          brandId,
          folderName,
          description,
          parentFolder
        })
      }
    );
    
    return response.ok;
  } catch (error) {
    console.error(`Error adding DAM folder:`, error);
    return false;
  }
}
