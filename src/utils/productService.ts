/**
 * Product Service - Frontend API client for PIM operations
 * Handles all product CRUD operations with the backend
 */

import { projectId, publicAnonKey } from './supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2`;

export interface ProductImage {
  url: string;
  alt?: string;
  isPrimary?: boolean;
  marketplace?: string; // Amazon, Walmart, eBay specific
}

export interface ProductVariation {
  id?: string;
  sku: string;
  parentSku?: string;
  variationType: string; // Size, Color, Style, etc.
  variationValue: string; // Small, Red, Modern, etc.
  price?: number;
  quantity?: number;
  images?: ProductImage[];
  [key: string]: any;
}

export interface Product {
  // Core identification
  id?: string;
  sku: string;
  title: string;
  brand: string;
  brandId?: string;
  
  // Product info
  description?: string;
  bulletPoints?: string[];
  manufacturer?: string;
  manufacturerPartNumber?: string;
  modelNumber?: string;
  condition?: 'New' | 'Used' | 'Refurbished';
  
  // Pricing
  price: number;
  cogs?: number; // Cost of goods sold
  listPrice?: number; // MSRP
  salePrice?: number;
  minAdvertisedPrice?: number;
  
  // Inventory
  quantity: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  leadTime?: number; // in days
  caseQuantity?: number;
  
  // Dimensions & Weight
  itemLength?: number;
  itemWidth?: number;
  itemHeight?: number;
  itemWeight?: number;
  packageLength?: number;
  packageWidth?: number;
  packageHeight?: number;
  packageWeight?: number;
  dimensionUnit?: 'in' | 'cm';
  weightUnit?: 'lb' | 'kg';
  
  // Product identifiers
  upc?: string;
  ean?: string;
  isbn?: string;
  asin?: string;
  gtin?: string;
  
  // Categories & Classification
  productType?: string;
  category?: string;
  subcategory?: string;
  itemType?: string;
  
  // Images
  mainImage?: string;
  additionalImages?: string[];
  images?: ProductImage[];
  
  // Marketplace info
  amazonListing?: boolean;
  walmartListing?: boolean;
  ebayListing?: boolean;
  marketplaces?: string[];
  
  // Compliance & Safety
  isFragile?: boolean;
  countryOfOrigin?: string;
  hasLithiumBattery?: boolean;
  isHazmat?: boolean;
  requiresAdultSignature?: boolean;
  
  // Additional metadata
  tags?: string[];
  notes?: string;
  
  // Variation support
  isParent?: boolean;
  isVariation?: boolean;
  parentSku?: string;
  variationType?: string; // Size, Color, etc.
  variationValue?: string; // Small, Red, etc.
  variations?: ProductVariation[];
  
  // System fields
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
  
  // Allow additional fields
  [key: string]: any;
}

export interface BulkUploadResult {
  success: boolean;
  results: {
    created: string[];
    updated: string[];
    failed: Array<{ sku: string; error: string }>;
    skipped: Array<{ sku: string; reason: string }>;
  };
  summary: {
    total: number;
    created: number;
    updated: number;
    failed: number;
    skipped: number;
  };
}

class ProductService {
  private headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${publicAnonKey}`
  };

  /**
   * Create a new product
   */
  async createProduct(product: Product): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(product)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create product');
      }

      return data;
    } catch (error) {
      console.error('Create product error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all products (optionally filtered by brand)
   */
  async getProducts(brandId?: string): Promise<{ success: boolean; products?: Product[]; error?: string }> {
    try {
      const url = brandId 
        ? `${API_BASE}/products?brandId=${encodeURIComponent(brandId)}`
        : `${API_BASE}/products`;

      const response = await fetch(url, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch products');
      }

      return data;
    } catch (error) {
      console.error('Get products error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get single product by SKU
   */
  async getProduct(sku: string): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      // ✅ Validate SKU format before attempting fetch
      if (!sku || sku.trim() === '') {
        return { success: false, error: 'SKU is required' };
      }
      
      // ✅ Detect temporary/unsaved SKUs
      if (sku.startsWith('global_') || 
          sku.startsWith('temp_') || 
          sku.startsWith('new_') ||
          sku.includes('temp_hierarchy_')) {
        return { 
          success: false, 
          error: `Product not found: ${sku}. This appears to be a temporary product that was never saved.` 
        };
      }
      
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(sku)}`, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch product');
      }

      return data;
    } catch (error) {
      console.error('Get product error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update an existing product
   */
  async updateProduct(sku: string, updates: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(sku)}`, {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify(updates)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update product');
      }

      return data;
    } catch (error) {
      console.error('Update product error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete a product
   */
  async deleteProduct(sku: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(sku)}`, {
        method: 'DELETE',
        headers: this.headers
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete product');
      }

      return data;
    } catch (error) {
      console.error('Delete product error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Bulk create/update products from CSV or array
   * @param products Array of product data
   * @param mode 'create' (only new), 'update' (only existing), or 'upsert' (create or update)
   */
  async bulkUpsertProducts(
    products: Product[], 
    mode: 'create' | 'update' | 'upsert' = 'upsert'
  ): Promise<BulkUploadResult> {
    try {
      const response = await fetch(`${API_BASE}/products/bulk`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify({ products, mode })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Bulk operation failed');
      }

      return data;
    } catch (error) {
      console.error('Bulk upsert error:', error);
      return {
        success: false,
        results: { created: [], updated: [], failed: [], skipped: [] },
        summary: { total: 0, created: 0, updated: 0, failed: 0, skipped: 0 }
      };
    }
  }

  /**
   * Create a product variation
   */
  async createVariation(parentSku: string, variation: ProductVariation): Promise<{ success: boolean; variation?: ProductVariation; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(parentSku)}/variations`, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(variation)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create variation');
      }

      return data;
    } catch (error) {
      console.error('Create variation error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get all variations for a parent product
   */
  async getVariations(parentSku: string): Promise<{ success: boolean; variations?: ProductVariation[]; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/products/${encodeURIComponent(parentSku)}/variations`, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch variations');
      }

      return data;
    } catch (error) {
      console.error('Get variations error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Parse CSV file to products array
   * Returns parsed products ready for bulk upload
   */
  parseCSV(csvText: string): Product[] {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('CSV must have at least a header row and one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const products: Product[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      
      if (values.length !== headers.length) {
        console.warn(`Line ${i + 1}: Column count mismatch, skipping`);
        continue;
      }

      const product: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        
        // Skip empty values
        if (!value || value === '') return;

        // Convert header to camelCase field name
        const fieldName = this.headerToFieldName(header);
        
        // Type conversion based on field name
        if (this.isNumericField(fieldName)) {
          product[fieldName] = parseFloat(value) || 0;
        } else if (this.isBooleanField(fieldName)) {
          product[fieldName] = value.toLowerCase() === 'true' || value === '1' || value.toLowerCase() === 'yes';
        } else if (this.isArrayField(fieldName)) {
          product[fieldName] = value.split('|').map(v => v.trim()).filter(Boolean);
        } else {
          product[fieldName] = value;
        }
      });

      // Only add if has required fields
      if (product.sku && product.title && product.brand) {
        products.push(product as Product);
      } else {
        console.warn(`Line ${i + 1}: Missing required fields (sku, title, brand), skipping`);
      }
    }

    return products;
  }

  /**
   * Parse a single CSV line handling quoted values
   */
  private parseCSVLine(line: string): string[] {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current);
    return values;
  }

  /**
   * Convert CSV header to camelCase field name
   */
  private headerToFieldName(header: string): string {
    // Remove special characters and convert to camelCase
    return header
      .toLowerCase()
      .replace(/[^a-z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
      .replace(/[^a-z0-9]/g, '');
  }

  /**
   * Check if field should be numeric
   */
  private isNumericField(fieldName: string): boolean {
    const numericFields = [
      'price', 'cogs', 'listprice', 'saleprice', 'minadvertisedprice',
      'quantity', 'reorderpoint', 'reorderquantity', 'leadtime', 'casequantity',
      'itemlength', 'itemwidth', 'itemheight', 'itemweight',
      'packagelength', 'packagewidth', 'packageheight', 'packageweight'
    ];
    return numericFields.includes(fieldName.toLowerCase());
  }

  /**
   * Check if field should be boolean
   */
  private isBooleanField(fieldName: string): boolean {
    const booleanFields = [
      'amazonlisting', 'walmartlisting', 'ebaylisting',
      'isfragile', 'haslithiumbattery', 'ishazmat', 'requiresadultsignature',
      'isparent', 'isvariation'
    ];
    return booleanFields.includes(fieldName.toLowerCase());
  }

  /**
   * Check if field should be array
   */
  private isArrayField(fieldName: string): boolean {
    const arrayFields = [
      'bulletpoints', 'additionalimages', 'images', 'tags', 'marketplaces', 'variations'
    ];
    return arrayFields.includes(fieldName.toLowerCase());
  }

  /**
   * Generate CSV template with headers
   */
  generateCSVTemplate(includeVariations: boolean = false): string {
    const basicHeaders = [
      'SKU',
      'Title',
      'Brand', // Brand name (will auto-create if doesn't exist)
      'Brand EIN', // Optional - brand tax ID
      'Description',
      'Bullet Points (pipe-separated)',
      'Price',
      'COGS',
      'List Price',
      'Quantity',
      'Reorder Point',
      'Reorder Quantity',
      'Case Quantity',
      'Main Image',
      'Additional Images (pipe-separated)',
      'UPC',
      'EAN',
      'ASIN',
      'Category',
      'Subcategory',
      'Product Type',
      'Manufacturer',
      'Model Number',
      'Condition',
      'Item Length',
      'Item Width',
      'Item Height',
      'Item Weight',
      'Dimension Unit',
      'Weight Unit',
      'Country Of Origin',
      'Is Fragile',
      'Has Lithium Battery',
      'Is Hazmat',
      'Amazon Listing',
      'Walmart Listing',
      'eBay Listing',
      'Tags (pipe-separated)',
      'Notes'
    ];

    const variationHeaders = [
      'Is Parent',
      'Is Variation',
      'Parent SKU',
      'Variation Type',
      'Variation Value'
    ];

    const headers = includeVariations 
      ? [...basicHeaders, ...variationHeaders]
      : basicHeaders;

    return headers.join(',');
  }
  
  /**
   * Get all brands for the organization
   */
  async getBrands(): Promise<{ success: boolean; brands?: any[]; error?: string }> {
    try {
      const response = await fetch(`${API_BASE}/brands`, {
        method: 'GET',
        headers: this.headers
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch brands');
      }

      return data;
    } catch (error) {
      console.error('Get brands error:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
export const productService = new ProductService();
export default productService;
