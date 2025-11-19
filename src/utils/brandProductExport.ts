/**
 * Brand Product CSV Export Utility
 * Exports brand products with all fields including separate dimension columns
 */

interface BrandProduct {
  id: string;
  name: string;
  mfnsku: string;
  upc?: string;
  websiteLink?: string;
  retailPrice: number;
  images?: string[];
  complianceDocs?: string[];
  marketplaces?: string[];
  countries?: string[];
  status: "draft" | "pending" | "approved" | "rejected";
  progress: number;
  // Dimensions
  itemLength?: string;
  itemWidth?: string;
  itemHeight?: string;
  itemWeight?: string;
  packageLength?: string;
  packageWidth?: string;
  packageHeight?: string;
  packageWeight?: string;
  dimensionUnit?: 'in' | 'cm';
  weightUnit?: 'lbs' | 'kg';
}

export interface BrandProductCSVRow {
  'Product Name': string;
  'MFNSKU': string;
  'UPC': string;
  'Website Link': string;
  'Retail Price': string;
  'Status': string;
  'Progress': string;
  // Item Dimensions
  'Item Length': string;
  'Item Width': string;
  'Item Height': string;
  'Item Weight': string;
  // Package Dimensions
  'Package Length': string;
  'Package Width': string;
  'Package Height': string;
  'Package Weight': string;
  // Units
  'Dimension Unit': string;
  'Weight Unit': string;
  // Other fields
  'Marketplaces': string;
  'Countries': string;
  'Number of Images': string;
  'Number of Compliance Docs': string;
}

/**
 * Convert brand products to CSV format
 */
export function convertBrandProductsToCSV(products: BrandProduct[]): BrandProductCSVRow[] {
  return products.map(product => ({
    'Product Name': product.name || '',
    'MFNSKU': product.mfnsku || '',
    'UPC': product.upc || '',
    'Website Link': product.websiteLink || '',
    'Retail Price': product.retailPrice?.toString() || '',
    'Status': product.status || '',
    'Progress': product.progress?.toString() || '0',
    // Item Dimensions - separate columns for mapping
    'Item Length': product.itemLength || '',
    'Item Width': product.itemWidth || '',
    'Item Height': product.itemHeight || '',
    'Item Weight': product.itemWeight || '',
    // Package Dimensions - separate columns for mapping
    'Package Length': product.packageLength || '',
    'Package Width': product.packageWidth || '',
    'Package Height': product.packageHeight || '',
    'Package Weight': product.packageWeight || '',
    // Units
    'Dimension Unit': product.dimensionUnit || 'in',
    'Weight Unit': product.weightUnit || 'lbs',
    // Array fields
    'Marketplaces': product.marketplaces?.join(', ') || '',
    'Countries': product.countries?.join(', ') || '',
    'Number of Images': product.images?.length?.toString() || '0',
    'Number of Compliance Docs': product.complianceDocs?.length?.toString() || '0',
  }));
}

/**
 * Export brand products to CSV file
 */
export function exportBrandProductsToCSV(
  products: BrandProduct[], 
  filename: string = 'brand_products.csv'
): void {
  if (products.length === 0) {
    console.warn('No products to export');
    return;
  }

  const csvData = convertBrandProductsToCSV(products);
  
  // Get all headers from the first row
  const headers = Object.keys(csvData[0]) as (keyof BrandProductCSVRow)[];
  
  // Convert to CSV with proper escaping
  const csvRows = [
    headers.join(','), // Header row
    ...csvData.map(row => 
      headers.map(header => {
        const value = row[header];
        const stringValue = String(value || '');
        // Escape quotes and wrap in quotes if contains comma, newline, or quotes
        const escapedValue = stringValue.replace(/"/g, '""');
        return /[,\n"]/.test(escapedValue) ? `"${escapedValue}"` : escapedValue;
      }).join(',')
    )
  ];
  
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate filename with brand name and timestamp
 */
export function generateBrandProductCSVFilename(brandName?: string): string {
  const date = new Date().toISOString().split('T')[0];
  const sanitizedBrandName = brandName 
    ? brandName.replace(/[^a-z0-9]/gi, '_').toLowerCase()
    : 'brand';
  return `${sanitizedBrandName}_products_${date}.csv`;
}
