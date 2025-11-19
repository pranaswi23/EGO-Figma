// Amazon Flat File Template Fields
// These fields are auto-filled for spreadsheet downloads but not shown in the main UI

export interface AmazonFlatFileFields {
  // Required Product Information
  item_sku: string;
  external_product_id: string;
  external_product_id_type: string;
  item_name: string;
  brand_name: string;
  manufacturer: string;
  
  // Product Details
  product_description: string;
  bullet_point1: string;
  bullet_point2: string;
  bullet_point3: string;
  bullet_point4: string;
  bullet_point5: string;
  generic_keywords: string;
  
  // Categorization
  item_type: string;
  product_category: string;
  recommended_browse_nodes: string;
  
  // Pricing and Inventory
  standard_price: number;
  sale_price?: number;
  sale_from_date?: string;
  sale_end_date?: string;
  quantity: number;
  minimum_seller_allowed_price?: number;
  maximum_seller_allowed_price?: number;
  
  // Shipping and Fulfillment
  fulfillment_latency: number;
  merchant_shipping_group_name?: string;
  item_weight: number;
  item_weight_unit_of_measure: string;
  item_length: number;
  item_width: number;
  item_height: number;
  item_display_length: number;
  item_display_width: number;
  item_display_height: number;
  item_dimensions_unit_of_measure: string;
  
  // Images
  main_image_url: string;
  other_image_url1?: string;
  other_image_url2?: string;
  other_image_url3?: string;
  other_image_url4?: string;
  other_image_url5?: string;
  other_image_url6?: string;
  other_image_url7?: string;
  other_image_url8?: string;
  
  // Variation Information
  parent_child: string;
  parent_sku?: string;
  relationship_type?: string;
  variation_theme?: string;
  
  // Compliance and Safety
  country_of_origin: string;
  safety_warning?: string;
  fabric_type?: string;
  material_composition?: string;
  
  // Additional Product Attributes
  color_name?: string;
  color_map?: string;
  size_name?: string;
  size_map?: string;
  style_name?: string;
  pattern_name?: string;
  
  // Search Terms
  platinum_keywords?: string;
  target_audience?: string;
  
  // Product Tax Code
  product_tax_code?: string;
  
  // Package Information
  package_length: number;
  package_width: number;
  package_height: number;
  package_weight: number;
  package_dimensions_unit_of_measure: string;
  package_weight_unit_of_measure: string;
  
  // Condition
  condition_type: string;
  condition_note?: string;
  
  // Pricing
  currency: string;
  
  // Launch Date
  launch_date?: string;
  release_date?: string;
  
  // Additional Fields for Enhanced Brand Registry
  brand_registry_id?: string;
  model_name?: string;
  model_number?: string;
  manufacturer_part_number?: string;
  
  // Amazon-specific fields
  amazon_category?: string;
  amazon_subcategory?: string;
  is_gift_wrap_available?: boolean;
  is_gift_message_available?: boolean;
  
  // International Fields
  eu_product_category?: string;
  uk_product_category?: string;
  ca_product_category?: string;
  au_product_category?: string;
  jp_product_category?: string;
  
  // Business Fields
  business_price?: number;
  quantity_price_type?: string;
  quantity_lower_bound1?: number;
  quantity_price1?: number;
  quantity_lower_bound2?: number;
  quantity_price2?: number;
  quantity_lower_bound3?: number;
  quantity_price3?: number;
  quantity_lower_bound4?: number;
  quantity_price4?: number;
  quantity_lower_bound5?: number;
  quantity_price5?: number;
}

// Default values for Amazon flat file fields
export const getDefaultAmazonFields = (basicProduct: any): AmazonFlatFileFields => {
  return {
    // Required Product Information
    item_sku: basicProduct.sku || '',
    external_product_id: basicProduct.upc || basicProduct.ean || '',
    external_product_id_type: basicProduct.upc ? 'UPC' : 'EAN',
    item_name: basicProduct.title || '',
    brand_name: basicProduct.brand || 'Epic Global',
    manufacturer: basicProduct.manufacturer || basicProduct.brand || 'Epic Global',
    
    // Product Details
    product_description: basicProduct.description || `High-quality ${basicProduct.title} from ${basicProduct.brand}`,
    bullet_point1: `Premium quality ${basicProduct.title}`,
    bullet_point2: 'Fast and reliable shipping',
    bullet_point3: 'Excellent customer service',
    bullet_point4: 'Satisfaction guaranteed',
    bullet_point5: 'Competitive pricing',
    generic_keywords: basicProduct.keywords || `${basicProduct.title} ${basicProduct.brand}`.toLowerCase(),
    
    // Categorization
    item_type: basicProduct.category || 'Consumer Electronics',
    product_category: basicProduct.category || 'CE',
    recommended_browse_nodes: basicProduct.browseNode || '',
    
    // Pricing and Inventory
    standard_price: basicProduct.price || 0,
    quantity: basicProduct.quantity || 0,
    
    // Shipping and Fulfillment
    fulfillment_latency: 2,
    item_weight: basicProduct.weight || 1.0,
    item_weight_unit_of_measure: 'pounds',
    item_length: basicProduct.length || 10,
    item_width: basicProduct.width || 8,
    item_height: basicProduct.height || 6,
    item_display_length: basicProduct.length || 10,
    item_display_width: basicProduct.width || 8,
    item_display_height: basicProduct.height || 6,
    item_dimensions_unit_of_measure: 'inches',
    
    // Images
    main_image_url: basicProduct.image || '',
    
    // Variation Information
    parent_child: 'child',
    
    // Compliance and Safety
    country_of_origin: 'US',
    
    // Package Information
    package_length: (basicProduct.length || 10) + 2,
    package_width: (basicProduct.width || 8) + 2,
    package_height: (basicProduct.height || 6) + 2,
    package_weight: (basicProduct.weight || 1.0) + 0.2,
    package_dimensions_unit_of_measure: 'inches',
    package_weight_unit_of_measure: 'pounds',
    
    // Condition
    condition_type: 'New',
    
    // Pricing
    currency: 'USD'
  };
};

// Function to generate Amazon CSV with all required fields
export const generateAmazonCSV = (products: any[]) => {
  const headers = [
    'item_sku', 'external_product_id', 'external_product_id_type', 'item_name', 'brand_name',
    'manufacturer', 'product_description', 'bullet_point1', 'bullet_point2', 'bullet_point3',
    'bullet_point4', 'bullet_point5', 'generic_keywords', 'item_type', 'product_category',
    'recommended_browse_nodes', 'standard_price', 'quantity', 'fulfillment_latency',
    'item_weight', 'item_weight_unit_of_measure', 'item_length', 'item_width', 'item_height',
    'item_display_length', 'item_display_width', 'item_display_height', 'item_dimensions_unit_of_measure',
    'main_image_url', 'parent_child', 'country_of_origin', 'package_length', 'package_width',
    'package_height', 'package_weight', 'package_dimensions_unit_of_measure', 'package_weight_unit_of_measure',
    'condition_type', 'currency'
  ];

  const rows = products.map(product => {
    const amazonFields = getDefaultAmazonFields(product);
    return headers.map(header => amazonFields[header as keyof AmazonFlatFileFields] || '');
  });

  return [headers, ...rows].map(row => 
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ).join('\n');
};

// Product fields that are visible in the main UI (subset of Amazon fields)
export const visibleProductFields = [
  'item_sku',
  'item_name',
  'brand_name',
  'standard_price',
  'quantity',
  'main_image_url',
  'condition_type'
];

// Hidden fields that are auto-populated for Amazon but not shown in UI
export const hiddenAmazonFields = [
  'external_product_id',
  'external_product_id_type',
  'manufacturer',
  'product_description',
  'bullet_point1',
  'bullet_point2',
  'bullet_point3',
  'bullet_point4',
  'bullet_point5',
  'generic_keywords',
  'item_type',
  'product_category',
  'recommended_browse_nodes',
  'fulfillment_latency',
  'item_weight',
  'item_weight_unit_of_measure',
  'item_length',
  'item_width',
  'item_height',
  'item_display_length',
  'item_display_width',
  'item_display_height',
  'item_dimensions_unit_of_measure',
  'parent_child',
  'country_of_origin',
  'package_length',
  'package_width',
  'package_height',
  'package_weight',
  'package_dimensions_unit_of_measure',
  'package_weight_unit_of_measure',
  'currency'
];