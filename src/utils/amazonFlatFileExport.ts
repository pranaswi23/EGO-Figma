/**
 * Amazon Flat File Export Utility
 * Comprehensive field mapping for Amazon seller central flat file format
 * These fields are for export only and do not affect the main inventory UI
 */

export interface AmazonFlatFileRow {
  // Basic Product Information
  'Product Type': string;
  'Seller SKU': string;
  'Brand Name': string;
  'Update Delete': string;
  'Product Name': string;
  'Manufacturer': string;
  'Manufacturer Part Number': string;
  'Product ID': string;
  'Product Description': string;
  'Product ID Type': string;
  'Item Type Keyword': string;
  'Model Number': string;
  'Your Price': string;
  'Quantity': string;
  'Target Gender': string;
  'Age Range Description': string;
  
  // Images
  'Main Image URL': string;
  'Other Image URL1': string;
  'Other Image URL2': string;
  'Other Image URL3': string;
  'Other Image URL4': string;
  'Other Image URL5': string;
  'Other Image URL6': string;
  'Other Image URL7': string;
  'Other Image URL8': string;
  'Swatch Image URL': string;
  
  // Variation Information
  'Parentage': string;
  'Parent SKU': string;
  'Relationship Type': string;
  'Variation Theme': string;
  
  // Package Information
  'Package Level': string;
  'package_contains_quantity': string;
  'package_contains_identifier': string;
  
  // Features & Details
  'Special Features': string;
  'Special Features_2': string;
  'Special Features_3': string;
  'Special Features_4': string;
  'Special Features_5': string;
  'Colour Map': string;
  'lithium_battery_voltage_unit_of_measure': string;
  'Voltage Unit Of Measure': string;
  'Pattern Name': string;
  
  // Key Product Features (Bullet Points)
  'Key Product Features': string;
  'Key Product Features_2': string;
  'Key Product Features_3': string;
  'Key Product Features_4': string;
  'Key Product Features_5': string;
  
  // Target Audience
  'Target Audience': string;
  'Target Audience_2': string;
  'Target Audience_3': string;
  'Target Audience_4': string;
  'Target Audience_5': string;
  
  // Product Specifications
  'Generic Keyword': string;
  'Size': string;
  'Item Form': string;
  'Unit Count': string;
  'Unit Count Type': string;
  
  // Dimensions
  'Item Length Unit Of Measure': string;
  'Item Length': string;
  'Item Width': string;
  'Item Height': string;
  'Each Unit Count': string;
  'Package Length': string;
  'Package Weight Unit Of Measure': string;
  'Package Height': string;
  'Package Length Unit Of Measure': string;
  'Package Height Unit Of Measure': string;
  'Package Width': string;
  'Package Width Unit Of Measure': string;
  'Package Weight': string;
  
  // Fulfillment
  'Fulfillment Center ID': string;
  'Is Fragile': string;
  'Country of Origin': string;
  
  // Compliance & Regulations
  'Compliance Regulation Type': string;
  'Compliance Regulation Type_2': string;
  'Compliance Regulation Type_3': string;
  'Compliance Regulation Type_4': string;
  'Compliance Regulation Type_5': string;
  'Regulatory Identification': string;
  'Regulatory Identification_2': string;
  'Regulatory Identification_3': string;
  'Regulatory Identification_4': string;
  'Regulatory Identification_5': string;
  
  // Material & Composition
  'Fabric Type': string;
  'Import Designation': string;
  'Ingredients': string;
  'Item Weight Unit': string;
  'Item Weight': string;
  
  // Battery Information
  'Batteries are Included': string;
  'Is this product a battery or does it utilize batteries?': string;
  'Battery type/size': string;
  'Battery type/size_2': string;
  'Battery type/size_3': string;
  'Number of batteries': string;
  'Number of batteries_2': string;
  'Number of batteries_3': string;
  'Watt hours per battery': string;
  'Lithium Battery Packaging': string;
  'Lithium content (grams)': string;
  'Number of Lithium-ion Cells': string;
  'Number of Lithium Metal Cells': string;
  
  // Safety Warnings
  'Cpsia Warning': string;
  'Cpsia Warning_2': string;
  'Cpsia Warning_3': string;
  'Cpsia Warning_4': string;
  'Safety Warning': string;
  'Battery composition': string;
  'Battery weight (grams)': string;
  'Battery Weight Unit': string;
  'Lithium Battery Energy Content Unit': string;
  'Lithium Battery Weight Unit': string;
  
  // Dangerous Goods
  'Dangerous Goods Regulations': string;
  'Dangerous Goods Regulations_2': string;
  'Dangerous Goods Regulations_3': string;
  'Dangerous Goods Regulations_4': string;
  'Dangerous Goods Regulations_5': string;
  'Hazmat': string;
  'Safety Data Sheet (SDS or MSDS) URL': string;
  
  // Volume & Liquid
  'Volume': string;
  'item_volume_unit_of_measure': string;
  'Contains Liquid Contents?': string;
  
  // Legal Compliance
  'legal_compliance_certification_expiration_date': string;
  'Regulatory Organization Name': string;
  'legal_compliance_certification_status': string;
  
  // Compliance Media Content Type (Multiple)
  'Compliance Media Content Type': string;
  'Compliance Media Content Type_2': string;
  'Compliance Media Content Type_3': string;
  'Compliance Media Content Type_4': string;
  'Compliance Media Content Type_5': string;
  'Compliance Media Content Type_6': string;
  'Compliance Media Content Type_7': string;
  'Compliance Media Content Type_8': string;
  'Compliance Media Content Type_9': string;
  'Compliance Media Content Type_10': string;
  'Compliance Media Content Type_11': string;
  'Compliance Media Content Type_12': string;
  'Compliance Media Content Type_13': string;
  'Compliance Media Content Type_14': string;
  'Compliance Media Content Type_15': string;
  'Compliance Media Content Type_16': string;
  'Compliance Media Content Type_17': string;
  
  // Additional Compliance
  'Flash point (°C)?': string;
  'Manufacturer Warranty Description': string;
  'legal_compliance_certification_date_of_issue': string;
  'External Testing Certification': string;
  'legal_compliance_certification_metadata': string;
  
  // Compliance Media Source Location (Multiple)
  'Compliance Media Source Location': string;
  'Compliance Media Source Location_2': string;
  'Compliance Media Source Location_3': string;
  'Compliance Media Source Location_4': string;
  'Compliance Media Source Location_5': string;
  'Compliance Media Source Location_6': string;
  'Compliance Media Source Location_7': string;
  'Compliance Media Source Location_8': string;
  'Compliance Media Source Location_9': string;
  'Compliance Media Source Location_10': string;
  'Compliance Media Source Location_11': string;
  'Compliance Media Source Location_12': string;
  'Compliance Media Source Location_13': string;
  'Compliance Media Source Location_14': string;
  'Compliance Media Source Location_15': string;
  'Compliance Media Source Location_16': string;
  'Compliance Media Source Location_17': string;
  
  'Legal Compliance Certification': string;
  'Is the Item Heat Sensitive?': string;
  
  // Compliance Media Language (Multiple)
  'Compliance Media Language': string;
  'Compliance Media Language_2': string;
  'Compliance Media Language_3': string;
  'Compliance Media Language_4': string;
  'Compliance Media Language_5': string;
  'Compliance Media Language_6': string;
  'Compliance Media Language_7': string;
  'Compliance Media Language_8': string;
  'Compliance Media Language_9': string;
  'Compliance Media Language_10': string;
  'Compliance Media Language_11': string;
  'Compliance Media Language_12': string;
  'Compliance Media Language_13': string;
  'Compliance Media Language_14': string;
  'Compliance Media Language_15': string;
  'Compliance Media Language_16': string;
  'Compliance Media Language_17': string;
  
  // GHS & California Prop 65
  'GHS Class': string;
  'GHS Class_2': string;
  'GHS Class_3': string;
  'California Proposition 65 Warning Type': string;
  'California Proposition 65 Chemical Name(s)': string;
  'Additional Chemical Name1': string;
  'Additional Chemical Name2': string;
  'Additional Chemical Name3': string;
  'Additional Chemical Name4': string;
  
  // Pesticide Information
  'Pesticide Marking': string;
  'Pesticide Marking_2': string;
  'Pesticide Marking_3': string;
  'Pesticide Registration Status': string;
  'Pesticide Registration Status_2': string;
  'Pesticide Registration Status_3': string;
  'Pesticide Certification Number': string;
  'Pesticide Certification Number_2': string;
  'Pesticide Certification Number_3': string;
  
  // Radio Frequency & FCC
  'Radio Frequency Emission & Authorization Status': string;
  'SDoC Contact Email Address': string;
  'SDOC Contact US Phone Number': string;
  'SDoC Contact Name': string;
  'FCC ID': string;
  'SDoC Contact US Mailing Address': string;
  
  // Product Expiration & Fulfillment
  'Product Expiration Type': string;
  'Number of Items': string;
  'Fulfillment Center Shelf Life': string;
  'Offer End Date': string;
  'Shipping-Template': string;
  'Offer Start Date': string;
  'Currency': string;
  'Max Order Quantity': string;
  'Handling Time': string;
  'Restock Date': string;
  'Item Condition': string;
  'Product Tax Code': string;
  'Launch Date': string;
  'Release Date': string;
  'Condition Note': string;
  
  // Pricing
  'List Price': string;
  'Sale Price': string;
  'Package Quantity': string;
  'Sale Start Date': string;
  'Sale End Date': string;
  'Offering Can Be Gift Messaged': string;
  'Is Gift Wrap Available': string;
  'Minimum Advertised Price': string;
  'Is Product Expirable': string;
  
  // Business Pricing
  'Business Price': string;
  'Quantity Price Type': string;
  'Quantity Lower Bound 1': string;
  'Quantity Price 1': string;
  'Quantity Lower Bound 2': string;
  'Quantity Price 2': string;
  'Quantity Lower Bound 3': string;
  'Quantity Price 3': string;
  'Quantity Lower Bound 4': string;
  'Quantity Price 4': string;
  'Quantity Lower Bound 5': string;
  'Quantity Price 5': string;
  
  // Additional Identifiers
  'National Stock Number': string;
  'Progressive Discount Type': string;
  'United Nations Standard Products and Services Code': string;
  'Progressive Discount Lower Bound 1': string;
  'Progressive Discount Value 1': string;
  'Pricing Action': string;
}

/**
 * Convert internal inventory data to Amazon flat file format
 */
export function convertToAmazonFlatFile(inventoryItems: any[]): AmazonFlatFileRow[] {
  return inventoryItems.map(item => {
    // Create a flat file row with all Amazon fields
    // Fill in data we have, leave others blank for manual entry
    const row: AmazonFlatFileRow = {
      // Basic Product Information
      'Product Type': '',
      'Seller SKU': item.sku || '',
      'Brand Name': item.brand || '',
      'Update Delete': '',
      'Product Name': item.title || '',
      'Manufacturer': item.manufacturer || '',
      'Manufacturer Part Number': item.manufacturerPartNumber || '',
      'Product ID': item.upc || item.ean || item.asin || '',
      'Product Description': item.description || '',
      'Product ID Type': item.upc ? 'UPC' : item.ean ? 'EAN' : item.asin ? 'ASIN' : '',
      'Item Type Keyword': item.category || '',
      'Model Number': item.modelNumber || '',
      'Your Price': item.price ? item.price.toString() : '',
      'Quantity': item.quantity ? item.quantity.toString() : '0',
      'Target Gender': item.targetGender || '',
      'Age Range Description': item.ageRange || '',
      
      // Images
      'Main Image URL': item.image || item.mainImage || '',
      'Other Image URL1': item.images?.[0] || '',
      'Other Image URL2': item.images?.[1] || '',
      'Other Image URL3': item.images?.[2] || '',
      'Other Image URL4': item.images?.[3] || '',
      'Other Image URL5': item.images?.[4] || '',
      'Other Image URL6': item.images?.[5] || '',
      'Other Image URL7': item.images?.[6] || '',
      'Other Image URL8': item.images?.[7] || '',
      'Swatch Image URL': item.swatchImage || '',
      
      // Variation Information
      'Parentage': item.parentage || '',
      'Parent SKU': item.parentSku || '',
      'Relationship Type': item.relationshipType || '',
      'Variation Theme': item.variationTheme || '',
      
      // Package Information
      'Package Level': '',
      'package_contains_quantity': '',
      'package_contains_identifier': '',
      
      // Features & Details
      'Special Features': item.features?.[0] || '',
      'Special Features_2': item.features?.[1] || '',
      'Special Features_3': item.features?.[2] || '',
      'Special Features_4': item.features?.[3] || '',
      'Special Features_5': item.features?.[4] || '',
      'Colour Map': item.color || '',
      'lithium_battery_voltage_unit_of_measure': '',
      'Voltage Unit Of Measure': '',
      'Pattern Name': item.pattern || '',
      
      // Key Product Features (Bullet Points)
      'Key Product Features': item.bulletPoints?.[0] || '',
      'Key Product Features_2': item.bulletPoints?.[1] || '',
      'Key Product Features_3': item.bulletPoints?.[2] || '',
      'Key Product Features_4': item.bulletPoints?.[3] || '',
      'Key Product Features_5': item.bulletPoints?.[4] || '',
      
      // Target Audience
      'Target Audience': item.targetAudience?.[0] || '',
      'Target Audience_2': item.targetAudience?.[1] || '',
      'Target Audience_3': item.targetAudience?.[2] || '',
      'Target Audience_4': item.targetAudience?.[3] || '',
      'Target Audience_5': item.targetAudience?.[4] || '',
      
      // Product Specifications
      'Generic Keyword': item.keywords || '',
      'Size': item.size || '',
      'Item Form': '',
      'Unit Count': '',
      'Unit Count Type': '',
      
      // Dimensions
      'Item Length Unit Of Measure': item.dimensionUnit || 'inches',
      'Item Length': item.length || '',
      'Item Width': item.width || '',
      'Item Height': item.height || '',
      'Each Unit Count': '',
      'Package Length': item.packageLength || '',
      'Package Weight Unit Of Measure': item.weightUnit || 'pounds',
      'Package Height': item.packageHeight || '',
      'Package Length Unit Of Measure': item.dimensionUnit || 'inches',
      'Package Height Unit Of Measure': item.dimensionUnit || 'inches',
      'Package Width': item.packageWidth || '',
      'Package Width Unit Of Measure': item.dimensionUnit || 'inches',
      'Package Weight': item.weight || '',
      
      // Fulfillment
      'Fulfillment Center ID': '',
      'Is Fragile': item.isFragile || '',
      'Country of Origin': item.countryOfOrigin || '',
      
      // Compliance & Regulations (Empty - to be filled manually)
      'Compliance Regulation Type': '',
      'Compliance Regulation Type_2': '',
      'Compliance Regulation Type_3': '',
      'Compliance Regulation Type_4': '',
      'Compliance Regulation Type_5': '',
      'Regulatory Identification': '',
      'Regulatory Identification_2': '',
      'Regulatory Identification_3': '',
      'Regulatory Identification_4': '',
      'Regulatory Identification_5': '',
      
      // Material & Composition
      'Fabric Type': item.fabricType || '',
      'Import Designation': '',
      'Ingredients': item.ingredients || '',
      'Item Weight Unit': item.weightUnit || 'pounds',
      'Item Weight': item.weight || '',
      
      // Battery Information
      'Batteries are Included': item.batteriesIncluded || '',
      'Is this product a battery or does it utilize batteries?': item.usesBatteries || '',
      'Battery type/size': item.batteryType || '',
      'Battery type/size_2': '',
      'Battery type/size_3': '',
      'Number of batteries': item.numberOfBatteries || '',
      'Number of batteries_2': '',
      'Number of batteries_3': '',
      'Watt hours per battery': '',
      'Lithium Battery Packaging': '',
      'Lithium content (grams)': '',
      'Number of Lithium-ion Cells': '',
      'Number of Lithium Metal Cells': '',
      
      // Safety Warnings
      'Cpsia Warning': '',
      'Cpsia Warning_2': '',
      'Cpsia Warning_3': '',
      'Cpsia Warning_4': '',
      'Safety Warning': item.safetyWarning || '',
      'Battery composition': '',
      'Battery weight (grams)': '',
      'Battery Weight Unit': '',
      'Lithium Battery Energy Content Unit': '',
      'Lithium Battery Weight Unit': '',
      
      // Dangerous Goods
      'Dangerous Goods Regulations': '',
      'Dangerous Goods Regulations_2': '',
      'Dangerous Goods Regulations_3': '',
      'Dangerous Goods Regulations_4': '',
      'Dangerous Goods Regulations_5': '',
      'Hazmat': item.hazmat || '',
      'Safety Data Sheet (SDS or MSDS) URL': item.sdsUrl || '',
      
      // Volume & Liquid
      'Volume': item.volume || '',
      'item_volume_unit_of_measure': item.volumeUnit || '',
      'Contains Liquid Contents?': item.containsLiquid || '',
      
      // Legal Compliance
      'legal_compliance_certification_expiration_date': '',
      'Regulatory Organization Name': '',
      'legal_compliance_certification_status': '',
      
      // Compliance Media Content Type (Multiple)
      'Compliance Media Content Type': '',
      'Compliance Media Content Type_2': '',
      'Compliance Media Content Type_3': '',
      'Compliance Media Content Type_4': '',
      'Compliance Media Content Type_5': '',
      'Compliance Media Content Type_6': '',
      'Compliance Media Content Type_7': '',
      'Compliance Media Content Type_8': '',
      'Compliance Media Content Type_9': '',
      'Compliance Media Content Type_10': '',
      'Compliance Media Content Type_11': '',
      'Compliance Media Content Type_12': '',
      'Compliance Media Content Type_13': '',
      'Compliance Media Content Type_14': '',
      'Compliance Media Content Type_15': '',
      'Compliance Media Content Type_16': '',
      'Compliance Media Content Type_17': '',
      
      // Additional Compliance
      'Flash point (°C)?': '',
      'Manufacturer Warranty Description': item.warranty || '',
      'legal_compliance_certification_date_of_issue': '',
      'External Testing Certification': '',
      'legal_compliance_certification_metadata': '',
      
      // Compliance Media Source Location (Multiple)
      'Compliance Media Source Location': '',
      'Compliance Media Source Location_2': '',
      'Compliance Media Source Location_3': '',
      'Compliance Media Source Location_4': '',
      'Compliance Media Source Location_5': '',
      'Compliance Media Source Location_6': '',
      'Compliance Media Source Location_7': '',
      'Compliance Media Source Location_8': '',
      'Compliance Media Source Location_9': '',
      'Compliance Media Source Location_10': '',
      'Compliance Media Source Location_11': '',
      'Compliance Media Source Location_12': '',
      'Compliance Media Source Location_13': '',
      'Compliance Media Source Location_14': '',
      'Compliance Media Source Location_15': '',
      'Compliance Media Source Location_16': '',
      'Compliance Media Source Location_17': '',
      
      'Legal Compliance Certification': '',
      'Is the Item Heat Sensitive?': '',
      
      // Compliance Media Language (Multiple)
      'Compliance Media Language': '',
      'Compliance Media Language_2': '',
      'Compliance Media Language_3': '',
      'Compliance Media Language_4': '',
      'Compliance Media Language_5': '',
      'Compliance Media Language_6': '',
      'Compliance Media Language_7': '',
      'Compliance Media Language_8': '',
      'Compliance Media Language_9': '',
      'Compliance Media Language_10': '',
      'Compliance Media Language_11': '',
      'Compliance Media Language_12': '',
      'Compliance Media Language_13': '',
      'Compliance Media Language_14': '',
      'Compliance Media Language_15': '',
      'Compliance Media Language_16': '',
      'Compliance Media Language_17': '',
      
      // GHS & California Prop 65
      'GHS Class': '',
      'GHS Class_2': '',
      'GHS Class_3': '',
      'California Proposition 65 Warning Type': '',
      'California Proposition 65 Chemical Name(s)': '',
      'Additional Chemical Name1': '',
      'Additional Chemical Name2': '',
      'Additional Chemical Name3': '',
      'Additional Chemical Name4': '',
      
      // Pesticide Information
      'Pesticide Marking': '',
      'Pesticide Marking_2': '',
      'Pesticide Marking_3': '',
      'Pesticide Registration Status': '',
      'Pesticide Registration Status_2': '',
      'Pesticide Registration Status_3': '',
      'Pesticide Certification Number': '',
      'Pesticide Certification Number_2': '',
      'Pesticide Certification Number_3': '',
      
      // Radio Frequency & FCC
      'Radio Frequency Emission & Authorization Status': '',
      'SDoC Contact Email Address': '',
      'SDOC Contact US Phone Number': '',
      'SDoC Contact Name': '',
      'FCC ID': '',
      'SDoC Contact US Mailing Address': '',
      
      // Product Expiration & Fulfillment
      'Product Expiration Type': '',
      'Number of Items': '',
      'Fulfillment Center Shelf Life': '',
      'Offer End Date': '',
      'Shipping-Template': item.shippingTemplate || '',
      'Offer Start Date': '',
      'Currency': 'USD',
      'Max Order Quantity': item.maxOrderQuantity || '',
      'Handling Time': item.handlingTime || '',
      'Restock Date': item.restockDate || '',
      'Item Condition': item.condition || 'New',
      'Product Tax Code': item.taxCode || '',
      'Launch Date': item.launchDate || '',
      'Release Date': item.releaseDate || '',
      'Condition Note': item.conditionNote || '',
      
      // Pricing
      'List Price': item.listPrice || item.price || '',
      'Sale Price': item.salePrice || '',
      'Package Quantity': item.packageQuantity || '1',
      'Sale Start Date': item.saleStartDate || '',
      'Sale End Date': item.saleEndDate || '',
      'Offering Can Be Gift Messaged': item.giftMessage || '',
      'Is Gift Wrap Available': item.giftWrap || '',
      'Minimum Advertised Price': item.map || '',
      'Is Product Expirable': item.isExpirable || '',
      
      // Business Pricing
      'Business Price': item.businessPrice || '',
      'Quantity Price Type': '',
      'Quantity Lower Bound 1': '',
      'Quantity Price 1': '',
      'Quantity Lower Bound 2': '',
      'Quantity Price 2': '',
      'Quantity Lower Bound 3': '',
      'Quantity Price 3': '',
      'Quantity Lower Bound 4': '',
      'Quantity Price 4': '',
      'Quantity Lower Bound 5': '',
      'Quantity Price 5': '',
      
      // Additional Identifiers
      'National Stock Number': item.nsn || '',
      'Progressive Discount Type': '',
      'United Nations Standard Products and Services Code': item.unspsc || '',
      'Progressive Discount Lower Bound 1': '',
      'Progressive Discount Value 1': '',
      'Pricing Action': '',
    };
    
    return row;
  });
}

/**
 * Export data to CSV with Amazon flat file format
 */
export function exportAmazonFlatFileCSV(inventoryItems: any[], filename: string = 'amazon_flat_file.csv'): void {
  const flatFileData = convertToAmazonFlatFile(inventoryItems);
  
  if (flatFileData.length === 0) {
    console.warn('No data to export');
    return;
  }
  
  // Get all headers from the first row
  const headers = Object.keys(flatFileData[0]);
  
  // Convert to CSV
  const csvRows = [
    headers.join('\t'), // Use tab delimiter for Amazon flat files
    ...flatFileData.map(row => 
      headers.map(header => {
        const value = row[header as keyof AmazonFlatFileRow];
        // Escape quotes and handle special characters
        const escapedValue = String(value || '').replace(/"/g, '""');
        // Wrap in quotes if contains comma, tab, or newline
        return /[\t,\n"]/.test(escapedValue) ? `"${escapedValue}"` : escapedValue;
      }).join('\t')
    )
  ];
  
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}