/**
 * Digital Asset Manager Service
 * Centralized service for managing digital assets across the application
 */

export interface Asset {
  id: string;
  name: string;
  type: 'image' | 'video' | 'document';
  url: string;
  thumbnail: string;
  size: number;
  dimensions?: { width: number; height: number };
  format: string;
  uploadedDate: string;
  tags: string[];
  usedIn: string[]; // Product SKUs using this asset
  marketplace?: string;
  altText?: string;
  folder?: string;
  brandId?: string;
  sku?: string;
  source?: 'brand-onboarding' | 'product-editor' | 'manual-upload';
}

export interface AssetFolder {
  id: string;
  name: string;
  assetCount: number;
  color?: string;
  brandId?: string;
}

class DAMService {
  private assets: Asset[] = [];
  private folders: AssetFolder[] = [];

  constructor() {
    // Start with empty data - users will add their own assets
    // Mock data has been removed for production use
  }

  private loadMockData() {
    // Mock data disabled - start with empty state for production
    this.folders = [];
    this.assets = [];
  }

  /**
   * Get all assets
   */
  getAllAssets(): Asset[] {
    return [...this.assets];
  }

  /**
   * Get assets by folder/brand
   */
  getAssetsByBrand(brandId: string): Asset[] {
    return this.assets.filter(asset => asset.brandId === brandId);
  }

  /**
   * Get assets by SKU
   */
  getAssetsBySKU(sku: string): Asset[] {
    return this.assets.filter(asset => asset.usedIn.includes(sku));
  }

  /**
   * Get all folders with real-time asset counts
   */
  getFolders(): AssetFolder[] {
    // Recalculate asset counts based on current assets
    return this.folders.map(folder => ({
      ...folder,
      assetCount: this.assets.filter(asset => 
        asset.folder === folder.id || asset.brandId === folder.brandId
      ).length
    }));
  }

  /**
   * Add new asset
   */
  addAsset(asset: Omit<Asset, 'id' | 'uploadedDate'>): Asset {
    const newAsset: Asset = {
      ...asset,
      id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      uploadedDate: new Date().toISOString().split('T')[0]
    };

    this.assets.push(newAsset);

    // Update folder asset count
    const folder = this.folders.find(f => f.id === asset.folder || f.brandId === asset.brandId);
    if (folder) {
      folder.assetCount++;
    }

    return newAsset;
  }

  /**
   * Add multiple assets (bulk upload)
   */
  addAssets(assets: Omit<Asset, 'id' | 'uploadedDate'>[]): Asset[] {
    return assets.map(asset => this.addAsset(asset));
  }

  /**
   * Create folder for brand
   */
  createBrandFolder(brandId: string, brandName: string, color?: string): AssetFolder {
    const existingFolder = this.folders.find(f => f.brandId === brandId);
    if (existingFolder) {
      return existingFolder;
    }

    const newFolder: AssetFolder = {
      id: brandId,
      name: brandName,
      assetCount: 0,
      brandId,
      color
    };

    this.folders.push(newFolder);
    return newFolder;
  }

  /**
   * Link asset to product SKU
   */
  linkAssetToProduct(assetId: string, sku: string): void {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset && !asset.usedIn.includes(sku)) {
      asset.usedIn.push(sku);
    }
  }

  /**
   * Unlink asset from product SKU
   */
  unlinkAssetFromProduct(assetId: string, sku: string): void {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset) {
      asset.usedIn = asset.usedIn.filter(s => s !== sku);
    }
  }

  /**
   * Delete asset
   */
  deleteAsset(assetId: string): void {
    const assetIndex = this.assets.findIndex(a => a.id === assetId);
    if (assetIndex !== -1) {
      const asset = this.assets[assetIndex];
      this.assets.splice(assetIndex, 1);

      // Update folder count
      const folder = this.folders.find(f => f.id === asset.folder || f.brandId === asset.brandId);
      if (folder && folder.assetCount > 0) {
        folder.assetCount--;
      }
    }
  }

  /**
   * Update asset metadata
   */
  updateAsset(assetId: string, updates: Partial<Asset>): Asset | null {
    const asset = this.assets.find(a => a.id === assetId);
    if (asset) {
      Object.assign(asset, updates);
      return asset;
    }
    return null;
  }

  /**
   * Search assets
   */
  searchAssets(query: string): Asset[] {
    const lowerQuery = query.toLowerCase();
    return this.assets.filter(asset => 
      asset.name.toLowerCase().includes(lowerQuery) ||
      asset.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      asset.usedIn.some(sku => sku.toLowerCase().includes(lowerQuery)) ||
      asset.altText?.toLowerCase().includes(lowerQuery)
    );
  }
}

// Singleton instance
export const damService = new DAMService();

/**
 * Helper function to convert File to Asset data
 */
export async function fileToAsset(
  file: File,
  brandId: string,
  sku?: string,
  source: Asset['source'] = 'manual-upload'
): Promise<Omit<Asset, 'id' | 'uploadedDate'>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const url = e.target?.result as string;
      
      // Get dimensions for images
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          resolve({
            name: file.name,
            type: 'image',
            url,
            thumbnail: url,
            size: file.size,
            dimensions: { width: img.width, height: img.height },
            format: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
            tags: [brandId, ...(sku ? [sku] : [])],
            usedIn: sku ? [sku] : [],
            folder: brandId,
            brandId,
            sku,
            source
          });
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = url;
      } else {
        // For non-image files
        resolve({
          name: file.name,
          type: file.type.startsWith('video/') ? 'video' : 'document',
          url,
          thumbnail: url,
          size: file.size,
          format: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
          tags: [brandId, ...(sku ? [sku] : [])],
          usedIn: sku ? [sku] : [],
          folder: brandId,
          brandId,
          sku,
          source
        });
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
