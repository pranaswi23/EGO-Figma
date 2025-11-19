import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { ScrollArea } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { 
  ArrowLeft, Upload, FileText, Image, X, Edit, Save, Download, Plus, Trash2
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { MARKETPLACES, COUNTRIES_BY_REGION, DEFAULT_MARKETPLACE_AVAILABILITY, ALL_COUNTRIES } from '../utils/marketplaceCountryConstants';
import { CloudFileUploader } from './CloudFileUploader';
import MarketplaceCountryGrid from './MarketplaceCountryGrid';
import { centralProductService, CentralProduct, createOrUpdateProduct } from '../utils/centralProductService';
import { generateGlobalSKU, generateRegionalSKU, generateAllRegionalSKUs, REGION_CODES } from '../utils/skuGenerationService';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { getOrganizationId } from '../utils/organizationConfig';

// Flatten all countries from COUNTRIES_BY_REGION for easy iteration
const COUNTRIES = Object.values(COUNTRIES_BY_REGION).flat();

// Product Variation Interface
export interface ProductVariation {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>; // e.g., { size: "Large", color: "Blue" }
  price?: number; // Optional, inherits from parent if not set
  quantity?: number;
  upc?: string;
  ean?: string;
  images?: string[];
  marketplaces?: string[]; // Optional, inherits from parent if not set
}

// Variation Template Interface
interface VariationTemplate {
  id: string;
  name: string;
  description: string;
  attributes: string[]; // List of attribute names like ["Size", "Color"]
}

// Predefined variation templates
const VARIATION_TEMPLATES: VariationTemplate[] = [
  {
    id: "size",
    name: "Size Only",
    description: "Single size variations (S, M, L, XL)",
    attributes: ["Size"]
  },
  {
    id: "color",
    name: "Color Only",
    description: "Single color variations",
    attributes: ["Color"]
  },
  {
    id: "size-color",
    name: "Size + Color",
    description: "Size and color combinations",
    attributes: ["Size", "Color"]
  },
  {
    id: "pack-size",
    name: "Pack Size",
    description: "Different pack quantities (1-pack, 2-pack, 6-pack)",
    attributes: ["Pack Size"]
  },
  {
    id: "flavor",
    name: "Flavor",
    description: "Different flavors or scents",
    attributes: ["Flavor"]
  },
  {
    id: "material",
    name: "Material",
    description: "Different materials (Wood, Metal, Plastic)",
    attributes: ["Material"]
  },
  {
    id: "custom",
    name: "Custom Template",
    description: "Define your own attributes",
    attributes: []
  }
];

interface ProductUpload {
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
  // Product dimensions (optional)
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
  variations?: ProductVariation[];
}

interface BrandProfile {
  id: string;
  companyName: string;
  products?: ProductUpload[];
  marketplacesByCountry?: Record<string, string[]>;
}

interface BrandProductPageProps {
  brand: BrandProfile;
  mode: "add" | "edit" | "view";
  onBack: () => void;
  onSave: (productData: Partial<ProductUpload>) => void;
  existingProduct?: ProductUpload | null;
}

export default function BrandProductPage({
  brand,
  mode: initialMode,
  onBack,
  onSave,
  existingProduct
}: BrandProductPageProps) {
  
  const [mode, setMode] = useState<"add" | "edit" | "view">(initialMode);
  const [productName, setProductName] = useState(existingProduct?.name || "");
  const [productSku, setProductSku] = useState(existingProduct?.mfnsku || "");
  const [productUpc, setProductUpc] = useState(existingProduct?.upc || "");
  const [websiteLink, setWebsiteLink] = useState(existingProduct?.websiteLink || "");
  const [retailPrice, setRetailPrice] = useState(existingProduct?.retailPrice?.toString() || "");
  const [productImages, setProductImages] = useState<string[]>(existingProduct?.images || []);
  const [productComplianceDocs, setProductComplianceDocs] = useState<string[]>(existingProduct?.complianceDocs || []);
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>(existingProduct?.marketplaces || []);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(existingProduct?.countries || []);
  
  // Marketplace instances configuration from admin
  const [marketplaceInstances, setMarketplaceInstances] = useState<Record<string, Array<{id: string; type: string; customName: string}>>>({});
  
  // Product dimensions state (optional fields)
  const [itemLength, setItemLength] = useState(existingProduct?.itemLength || "");
  const [itemWidth, setItemWidth] = useState(existingProduct?.itemWidth || "");
  const [itemHeight, setItemHeight] = useState(existingProduct?.itemHeight || "");
  const [itemWeight, setItemWeight] = useState(existingProduct?.itemWeight || "");
  const [packageLength, setPackageLength] = useState(existingProduct?.packageLength || "");
  const [packageWidth, setPackageWidth] = useState(existingProduct?.packageWidth || "");
  const [packageHeight, setPackageHeight] = useState(existingProduct?.packageHeight || "");
  const [packageWeight, setPackageWeight] = useState(existingProduct?.packageWeight || "");
  const [dimensionUnit, setDimensionUnit] = useState<'in' | 'cm'>(existingProduct?.dimensionUnit || 'in');
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>(existingProduct?.weightUnit || 'lbs');
  
  const [showImageUploader, setShowImageUploader] = useState(false);
  const [showComplianceUploader, setShowComplianceUploader] = useState(false);
  
  const [imageDragActive, setImageDragActive] = useState(false);
  const [complianceDragActive, setComplianceDragActive] = useState(false);
  
  const [nameError, setNameError] = useState(false);
  const [skuError, setSkuError] = useState(false);
  const [priceError, setPriceError] = useState(false);
  const [loadingFromRepo, setLoadingFromRepo] = useState(false);

  // SKU Hierarchy state
  const [globalSku, setGlobalSku] = useState<string>("");
  const [regionalSkus, setRegionalSkus] = useState<Record<string, string>>({});
  const [skuSequence, setSkuSequence] = useState<number | null>(null);

  // Product Variations state
  const [variations, setVariations] = useState<ProductVariation[]>(() => {
    console.log('📊 [BrandProductPage] Initializing variations from existingProduct:', existingProduct?.variations);
    return existingProduct?.variations || [];
  });
  const [isAddingVariation, setIsAddingVariation] = useState(false);
  const [editingVariationId, setEditingVariationId] = useState<string | null>(null);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  
  // New variation form state
  const [newVariationSku, setNewVariationSku] = useState("");
  const [newVariationName, setNewVariationName] = useState("");
  const [newVariationPrice, setNewVariationPrice] = useState("");
  const [newVariationQuantity, setNewVariationQuantity] = useState("");
  const [newVariationUpc, setNewVariationUpc] = useState("");
  const [newVariationImages, setNewVariationImages] = useState<string[]>([]);
  const [newVariationAttributes, setNewVariationAttributes] = useState<Array<{key: string; value: string}>>([{key: "", value: ""}]);

  // Load marketplace instances from admin configuration
  useEffect(() => {
    const loadMarketplaceInstances = async () => {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/admin/marketplace-availability`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`
            }
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          if (data.instances) {
            setMarketplaceInstances(data.instances);
          }
        }
      } catch (error) {
        console.error('Failed to load marketplace instances:', error);
      }
    };
    
    loadMarketplaceInstances();
  }, []);

  // Load product data from existing product (Central Repository integration removed)
  useEffect(() => {
    if (!existingProduct) return;
    
    setProductName(existingProduct.name || "");
    setProductSku(existingProduct.mfnsku || "");
    setProductUpc(existingProduct.upc || "");
    setWebsiteLink(existingProduct.websiteLink || "");
    setRetailPrice(existingProduct.retailPrice?.toString() || "");
    setProductImages(existingProduct.images || []);
    setProductComplianceDocs(existingProduct.complianceDocs || []);
    setSelectedMarketplaces(existingProduct.marketplaces || []);
    setSelectedCountries(existingProduct.countries || []);
    
    // Load dimensions
    setItemLength(existingProduct.itemLength || "");
    setItemWidth(existingProduct.itemWidth || "");
    setItemHeight(existingProduct.itemHeight || "");
    setItemWeight(existingProduct.itemWeight || "");
    setPackageLength(existingProduct.packageLength || "");
    setPackageWidth(existingProduct.packageWidth || "");
    setPackageHeight(existingProduct.packageHeight || "");
    setPackageWeight(existingProduct.packageWeight || "");
    setDimensionUnit(existingProduct.dimensionUnit || 'in');
    setWeightUnit(existingProduct.weightUnit || 'lbs');
  }, [existingProduct]);

  // Helper function to map countries to region codes
  const getRegionCodesFromCountries = (countries: string[]): (keyof typeof REGION_CODES)[] => {
    const regionSet = new Set<keyof typeof REGION_CODES>();
    
    countries.forEach(country => {
      // Map each country to its region code
      if (country === "United States") regionSet.add("us");
      else if (country === "Canada") regionSet.add("canada");
      else if (country === "Mexico") regionSet.add("mexico");
      else if (country === "United Kingdom") regionSet.add("uk");
      else if (country === "Australia") regionSet.add("australia");
      else if (country === "Japan") regionSet.add("japan");
      else if (country === "India") regionSet.add("india");
      else if (country === "South Korea") regionSet.add("korea");
      else if (country === "Philippines") regionSet.add("philippines");
      else if (country === "China") regionSet.add("china");
      // European countries -> uk-eu region
      else if ([
        "Austria", "Belgium", "Bulgaria", "Croatia", "Cyprus", "Czech Republic", 
        "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", 
        "Ireland", "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta", 
        "Netherlands", "Poland", "Portugal", "Romania", "Slovakia", "Slovenia", 
        "Spain", "Sweden"
      ].includes(country)) {
        regionSet.add("uk-eu");
      }
    });
    
    return Array.from(regionSet);
  };

  // Generate Global SKU only once when product name and MFSKU are first entered
  useEffect(() => {
    if (!productName || !productSku) {
      setGlobalSku("");
      setSkuSequence(null);
      setRegionalSkus({});
      return;
    }

    // Only generate if we don't have a Global SKU yet
    if (!globalSku) {
      const category = "PROD"; // Default category - could be extracted from name or set separately
      const sequence = Math.floor(Math.random() * 999999); // In production, this should come from backend
      
      const newGlobalSku = generateGlobalSKU(brand.companyName, category, sequence);
      setGlobalSku(newGlobalSku);
      setSkuSequence(sequence);
      
      toast.success("Global SKU generated!", { duration: 2000 });
    }
  }, [productName, productSku, brand.companyName, globalSku]);

  // Regenerate Regional SKUs when countries change (but keep Global SKU stable)
  useEffect(() => {
    if (!globalSku) {
      setRegionalSkus({});
      return;
    }

    // Generate Regional SKUs only for selected countries
    if (selectedCountries.length > 0) {
      const regions = getRegionCodesFromCountries(selectedCountries);
      const newRegionalSkus: Record<string, string> = {};
      
      regions.forEach(region => {
        newRegionalSkus[region] = generateRegionalSKU(globalSku, region);
      });
      
      setRegionalSkus(newRegionalSkus);
    } else {
      setRegionalSkus({});
    }
  }, [globalSku, selectedCountries]);



  const handleSave = async () => {
    // Validation
    if (!productName || !productSku) {
      toast.error("Product Name and MFNSKU are required!");
      if (!productName) setNameError(true);
      if (!productSku) setSkuError(true);
      return;
    }

    try {
      // Prepare product data for Central Product Service
      const productData = {
        // Core identification
        sku: globalSku, // Use the auto-generated Global SKU
        title: productName,
        brand: brand.companyName, // Brand display name
        brandId: brand.id, // Brand ID for proper linking
        brandName: brand.companyName,
        
        // Product info
        mfrSku: productSku, // The MFNSKU entered by user
        manufacturerPartNumber: productSku,
        upc: productUpc || undefined,
        
        // Pricing
        price: parseFloat(retailPrice) || 0,
        listPrice: parseFloat(retailPrice) || 0,
        
        // Physical attributes
        weight: itemWeight ? `${itemWeight} ${weightUnit}` : undefined,
        weightUnit: itemWeight ? weightUnit : undefined,
        dimensions: (itemLength || itemWidth || itemHeight) ? {
          length: parseFloat(itemLength) || undefined,
          width: parseFloat(itemWidth) || undefined,
          height: parseFloat(itemHeight) || undefined,
          unit: dimensionUnit
        } : undefined,
        
        // Package dimensions
        packageDimensions: (packageLength || packageWidth || packageHeight) ? {
          length: parseFloat(packageLength) || undefined,
          width: parseFloat(packageWidth) || undefined,
          height: parseFloat(packageHeight) || undefined,
          weight: parseFloat(packageWeight) || undefined,
          dimensionUnit,
          weightUnit
        } : undefined,
        
        // Media
        images: productImages,
        image: productImages[0] || undefined,
        mainImage: productImages[0] || undefined,
        
        // Compliance
        complianceDocs: productComplianceDocs,
        
        // Marketplace & Region data
        marketplaces: selectedMarketplaces,
        regions: selectedCountries,
        
        // SKU Hierarchy
        globalSku: globalSku,
        regionalSkus: regionalSkus,
        hasHierarchy: true,
        
        // Product Variations
        variations: variations.length > 0 ? variations : undefined,
        
        // Additional fields
        websiteLink: websiteLink || undefined,
        condition: 'New' as const,
        productStatus: mode === 'add' ? 'live' as const : existingProduct?.status || 'live' as const,
        isActive: true,
        source: 'manual' as const,
        
        // Metadata
        organizationId: getOrganizationId(), // Use centralized org ID
        createdAt: existingProduct?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Log variations before saving
      console.log('💾 [BrandProductPage] Saving product with variations:', {
        variationsCount: variations.length,
        variations: variations,
        hasVariations: !!productData.variations
      });

      // Call the appropriate service method
      let savedProduct;
      if (mode === 'add') {
        toast.loading("Creating product...", { id: 'save-product' });
        
        // 🎯 SMART CREATE/UPDATE: Check for duplicates based on UPC, ASIN, MFSKU
        const result = await createOrUpdateProduct(productData, {
          updateIfExists: true,
          mergeStrategy: 'fill_missing'
        });
        
        savedProduct = result.product;
        
        if (result.wasUpdated) {
          toast.success(`Product updated! Found existing product (${result.existingProduct?.sku}) and merged data.`, { id: 'save-product' });
        } else {
          toast.success("Product created successfully! Add another or go back.", { id: 'save-product' });
        }
        
        // Reset form for adding another product
        setProductName("");
        setProductSku("");
        setProductUpc("");
        setWebsiteLink("");
        setRetailPrice("");
        setProductImages([]);
        setProductComplianceDocs([]);
        setSelectedMarketplaces([]);
        setSelectedCountries([]);
        setItemLength("");
        setItemWidth("");
        setItemHeight("");
        setItemWeight("");
        setPackageLength("");
        setPackageWidth("");
        setPackageHeight("");
        setPackageWeight("");
        setGlobalSku("");
        setRegionalSkus({});
        setSkuSequence(null);
        setVariations([]);
        setNameError(false);
        setSkuError(false);
        setPriceError(false);
        
      } else {
        toast.loading("Updating product...", { id: 'save-product' });
        
        // 🎯 Use smart create/update to handle products that might not exist in backend
        const result = await createOrUpdateProduct(productData, {
          updateIfExists: true,
          mergeStrategy: 'prefer_new' // Prefer new data when updating
        });
        
        savedProduct = result.product;
        
        if (result.wasUpdated) {
          toast.success("Product updated successfully!", { id: 'save-product' });
        } else {
          toast.success("Product saved successfully!", { id: 'save-product' });
        }
        // For edit mode, stay on the page to continue editing
      }

      // Don't call onSave - we want to stay on this page to add more products
      // Users can use the Back/Cancel button to return when done
      
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error(
        error instanceof Error 
          ? `Failed to save product: ${error.message}` 
          : "Failed to save product. Please try again.",
        { id: 'save-product' }
      );
    }
  };

  // Variation Management Functions
  const handleAddVariation = () => {
    // Validate required fields
    if (!newVariationSku || !newVariationName) {
      toast.error("Variation SKU and Name are required!");
      return;
    }

    // Check for duplicate SKU
    if (variations.some(v => v.sku === newVariationSku)) {
      toast.error("A variation with this SKU already exists!");
      return;
    }

    // Build attributes object from key-value pairs
    const attributes: Record<string, string> = {};
    newVariationAttributes.forEach(attr => {
      if (attr.key && attr.value) {
        attributes[attr.key] = attr.value;
      }
    });

    const newVariation: ProductVariation = {
      id: `var-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sku: newVariationSku,
      name: newVariationName,
      attributes,
      price: newVariationPrice ? parseFloat(newVariationPrice) : undefined,
      quantity: newVariationQuantity ? parseInt(newVariationQuantity) : undefined,
      upc: newVariationUpc || undefined,
      images: newVariationImages.length > 0 ? newVariationImages : [],
      marketplaces: selectedMarketplaces.length > 0 ? selectedMarketplaces : undefined
    };

    setVariations(prev => [...prev, newVariation]);
    
    // Reset form
    setNewVariationSku("");
    setNewVariationName("");
    setNewVariationPrice("");
    setNewVariationQuantity("");
    setNewVariationUpc("");
    setNewVariationImages([]);
    setNewVariationAttributes([{key: "", value: ""}]);
    setIsAddingVariation(false);
    
    toast.success("Variation added successfully!");
  };

  const handleRemoveVariation = (variationId: string) => {
    setVariations(prev => prev.filter(v => v.id !== variationId));
    toast.success("Variation removed");
  };

  const handleUpdateVariation = (variationId: string, updates: Partial<ProductVariation>) => {
    setVariations(prev => prev.map(v => 
      v.id === variationId ? { ...v, ...updates } : v
    ));
    toast.success("Variation updated");
  };

  const addAttributeField = () => {
    setNewVariationAttributes(prev => [...prev, {key: "", value: ""}]);
  };

  const removeAttributeField = (index: number) => {
    setNewVariationAttributes(prev => prev.filter((_, i) => i !== index));
  };

  const updateAttributeField = (index: number, field: 'key' | 'value', value: string) => {
    setNewVariationAttributes(prev => prev.map((attr, i) => 
      i === index ? { ...attr, [field]: value } : attr
    ));
  };

  // Bulk CSV Import for Variations
  const handleBulkVariationImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        toast.error("CSV file must have a header row and at least one data row");
        return;
      }

      // Parse CSV
      const headers = lines[0].split(',').map(h => h.trim());
      const requiredHeaders = ['sku', 'name'];
      const hasRequired = requiredHeaders.every(h => headers.includes(h));
      
      if (!hasRequired) {
        toast.error("CSV must include 'sku' and 'name' columns");
        return;
      }

      const newVariations: ProductVariation[] = [];
      const skippedRows: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const row: Record<string, string> = {};
        
        headers.forEach((header, idx) => {
          row[header] = values[idx] || '';
        });

        // Validate required fields
        if (!row.sku || !row.name) {
          skippedRows.push(`Row ${i + 1}: Missing SKU or Name`);
          continue;
        }

        // Check for duplicate SKU
        if (variations.some(v => v.sku === row.sku) || newVariations.some(v => v.sku === row.sku)) {
          skippedRows.push(`Row ${i + 1}: Duplicate SKU ${row.sku}`);
          continue;
        }

        // Build attributes from remaining columns (exclude known columns)
        const knownColumns = ['sku', 'name', 'price', 'quantity', 'upc', 'ean'];
        const attributes: Record<string, string> = {};
        Object.entries(row).forEach(([key, value]) => {
          if (!knownColumns.includes(key.toLowerCase()) && value) {
            attributes[key] = value;
          }
        });

        newVariations.push({
          id: `var-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
          sku: row.sku,
          name: row.name,
          attributes,
          price: row.price ? parseFloat(row.price) : undefined,
          quantity: row.quantity ? parseInt(row.quantity) : undefined,
          upc: row.upc || undefined,
          ean: row.ean || undefined,
          images: [],
          marketplaces: selectedMarketplaces.length > 0 ? selectedMarketplaces : undefined
        });
      }

      if (newVariations.length > 0) {
        setVariations(prev => [...prev, ...newVariations]);
        toast.success(`Imported ${newVariations.length} variation(s)!`);
      }

      if (skippedRows.length > 0) {
        toast.warning(`Skipped ${skippedRows.length} row(s). Check console for details.`);
        console.warn("Skipped rows:", skippedRows);
      }

      setShowBulkImport(false);
    };

    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  // Apply Variation Template
  const handleApplyTemplate = (template: VariationTemplate) => {
    setNewVariationAttributes(
      template.attributes.length > 0
        ? template.attributes.map(attr => ({ key: attr, value: "" }))
        : [{ key: "", value: "" }]
    );
    setShowTemplates(false);
    setIsAddingVariation(true);
    toast.success(`Applied template: ${template.name}`);
  };

  // Download CSV Template
  const downloadCSVTemplate = () => {
    const csvContent = "sku,name,Size,Color,price,quantity,upc\nPROD-001-SM-BLU,Small Blue,Small,Blue,29.99,100,123456789012\nPROD-001-MD-RED,Medium Red,Medium,Red,29.99,150,123456789013\n";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'variation_import_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    toast.success("Template downloaded!");
  };

  const handleImageUpload = (urls: string[]) => {
    setProductImages(prev => [...prev, ...urls]);
    setShowImageUploader(false);
    toast.success(`${urls.length} image(s) uploaded successfully`);
  };

  const handleComplianceUpload = (urls: string[]) => {
    setProductComplianceDocs(prev => [...prev, ...urls]);
    setShowComplianceUploader(false);
    toast.success(`${urls.length} document(s) uploaded successfully`);
  };

  // Direct drag-and-drop handlers for image upload button
  const handleImageDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setImageDragActive(true);
    } else if (e.type === "dragleave") {
      setImageDragActive(false);
    }
  };

  const handleImageDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImageDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter(file => file.type.startsWith('image/'));
      
      if (imageFiles.length === 0) {
        toast.error("Please drop image files only");
        return;
      }

      if (imageFiles.length !== files.length) {
        toast.warning(`${files.length - imageFiles.length} non-image file(s) skipped`);
      }

      // Convert to data URLs
      const urls = await Promise.all(
        imageFiles.map(file => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        })
      );

      setProductImages(prev => [...prev, ...urls]);
      toast.success(`${urls.length} image(s) added successfully`);
    }
  };

  // Direct drag-and-drop handlers for compliance upload button
  const handleComplianceDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setComplianceDragActive(true);
    } else if (e.type === "dragleave") {
      setComplianceDragActive(false);
    }
  };

  const handleComplianceDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setComplianceDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      
      // Accept PDFs, Word docs, and images for compliance
      const validFiles = files.filter(file => 
        file.type === 'application/pdf' ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type.startsWith('image/')
      );
      
      if (validFiles.length === 0) {
        toast.error("Please drop PDF, Word, or image files only");
        return;
      }

      if (validFiles.length !== files.length) {
        toast.warning(`${files.length - validFiles.length} unsupported file(s) skipped`);
      }

      // Convert to data URLs
      const urls = await Promise.all(
        validFiles.map(file => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        })
      );

      setProductComplianceDocs(prev => [...prev, ...urls]);
      toast.success(`${urls.length} document(s) added successfully`);
    }
  };

  const isReadOnly = mode === "view";

  // Get brand's configured marketplace-country relationships (stores instance IDs)
  const brandMarketplacesByCountry = brand.marketplacesByCountry || {};
  
  // Get all countries configured for this brand
  const brandConfiguredCountries = Object.keys(brandMarketplacesByCountry).filter(
    country => (brandMarketplacesByCountry[country] || []).length > 0
  );

  // Convert instance IDs to marketplace instances and get unique marketplace types
  const brandConfiguredMarketplaces = Array.from(
    new Set(
      Object.entries(brandMarketplacesByCountry).flatMap(([country, instanceIds]) => {
        const instances = marketplaceInstances[country] || [];
        return instanceIds.map(instanceId => {
          const instance = instances.find(inst => inst.id === instanceId);
          return instance ? instance.type : instanceId; // Fallback to ID if not found
        });
      })
    )
  );

  // Filter marketplaces based on selected countries
  // Only show marketplaces that are available in at least one of the selected countries
  const availableMarketplaces = selectedCountries.length === 0
    ? brandConfiguredMarketplaces // Show all brand marketplaces if no countries selected
    : brandConfiguredMarketplaces.filter(marketplace => {
        // Check if this marketplace is available in any of the selected countries
        return selectedCountries.some(country => {
          const instanceIds = brandMarketplacesByCountry[country] || [];
          const instances = marketplaceInstances[country] || [];
          // Check if any instance of this marketplace type exists in this country
          return instanceIds.some(instanceId => {
            const instance = instances.find(inst => inst.id === instanceId);
            return instance && instance.type === marketplace;
          });
        });
      });

  // Filter countries based on selected marketplaces
  // Only show countries where at least one of the selected marketplaces operates
  const availableCountries = selectedMarketplaces.length === 0
    ? brandConfiguredCountries // Show all brand countries if no marketplaces selected
    : brandConfiguredCountries.filter(country => {
        const instanceIds = brandMarketplacesByCountry[country] || [];
        const instances = marketplaceInstances[country] || [];
        // Check if at least one selected marketplace operates in this country
        return selectedMarketplaces.some(marketplace => {
          return instanceIds.some(instanceId => {
            const instance = instances.find(inst => inst.id === instanceId);
            return instance && instance.type === marketplace;
          });
        });
      });

  // Auto-remove selected marketplaces that are no longer available when countries change
  useEffect(() => {
    if (selectedCountries.length > 0) {
      const invalidMarketplaces = selectedMarketplaces.filter(
        marketplace => !availableMarketplaces.includes(marketplace)
      );
      if (invalidMarketplaces.length > 0) {
        setSelectedMarketplaces(prev => 
          prev.filter(marketplace => availableMarketplaces.includes(marketplace))
        );
        toast.info(`${invalidMarketplaces.length} marketplace(s) removed (not available for selected countries)`);
      }
    }
  }, [selectedCountries]);

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Brand Products
            </Button>
            <div>
              <h1 className="text-xl font-semibold">
                {mode === "add" ? "Add Product" : 
                 mode === "edit" ? "Edit Product" : "View Product Details"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {brand.companyName} • {mode === "add" ? "Upload product details and compliance documents" :
                 mode === "edit" ? "Update product information and documents" :
                 "View product information and compliance documents"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {mode === "view" && (
              <Button onClick={() => setMode("edit")}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Product
              </Button>
            )}
            {mode !== "view" && (
              <>
                <Button variant="outline" onClick={onBack}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="max-w-4xl mx-auto p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Basic Information */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Basic Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input 
                  placeholder="Product name"
                  value={productName}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    setNameError(false);
                  }}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                  className={nameError ? "border-red-500 border-2" : ""}
                />
              </div>
              <div className="space-y-2">
                <Label>MFNSKU *</Label>
                <Input 
                  placeholder="SKU-001"
                  value={productSku}
                  onChange={(e) => {
                    setProductSku(e.target.value);
                    setSkuError(false);
                  }}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                  className={skuError ? "border-red-500 border-2" : ""}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>UPC</Label>
                <Input 
                  placeholder="123456789012"
                  value={productUpc}
                  onChange={(e) => setProductUpc(e.target.value)}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                />
              </div>
              <div className="space-y-2">
                <Label>Website Link</Label>
                <Input 
                  placeholder="https://..." 
                  value={websiteLink}
                  onChange={(e) => setWebsiteLink(e.target.value)}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Retail Price *</Label>
                <Input 
                  type="number" 
                  placeholder="99.99"
                  value={retailPrice}
                  onChange={(e) => {
                    setRetailPrice(e.target.value);
                    setPriceError(false);
                  }}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                  className={priceError ? "border-red-500 border-2" : ""}
                />
              </div>
            </div>
          </div>

          {/* Product Variations - Enhanced */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Product Variations</h2>
                <p className="text-sm text-muted-foreground">
                  Add variations like different sizes, colors, or pack quantities
                </p>
              </div>
              {!isReadOnly && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowTemplates(true)}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Templates
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBulkImport(true)}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Bulk Import
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setIsAddingVariation(true)}
                    disabled={isAddingVariation}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variation
                  </Button>
                </div>
              )}
            </div>

            {/* Templates Dialog */}
            {showTemplates && (
              <div className="border rounded-lg p-4 bg-muted/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Select a Template</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTemplates(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {VARIATION_TEMPLATES.map(template => (
                    <Button
                      key={template.id}
                      variant="outline"
                      className="h-auto p-3 flex flex-col items-start"
                      onClick={() => handleApplyTemplate(template)}
                    >
                      <div className="font-medium text-sm">{template.name}</div>
                      <div className="text-xs text-muted-foreground text-left">
                        {template.description}
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Bulk Import Dialog */}
            {showBulkImport && (
              <div className="border rounded-lg p-4 bg-muted/30 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Bulk Import Variations</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowBulkImport(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Upload a CSV file with columns: sku, name, and any custom attributes (Size, Color, etc.)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadCSVTemplate}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Template
                  </Button>
                  <label className="flex-1">
                    <Input
                      type="file"
                      accept=".csv"
                      onChange={handleBulkVariationImport}
                      className="cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Variations Table with Inline Editing */}
            {variations.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 border-b">
                      <tr>
                        <th className="text-left p-3 font-medium">Images</th>
                        <th className="text-left p-3 font-medium">SKU</th>
                        <th className="text-left p-3 font-medium">Name</th>
                        <th className="text-left p-3 font-medium">Attributes</th>
                        <th className="text-left p-3 font-medium">Price</th>
                        <th className="text-left p-3 font-medium">Qty</th>
                        <th className="text-left p-3 font-medium">UPC</th>
                        {!isReadOnly && <th className="text-left p-3 font-medium">Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {variations.map((variation, idx) => (
                        <tr key={variation.id} className={idx % 2 === 0 ? "bg-white" : "bg-muted/20"}>
                          {/* Images */}
                          <td className="p-3">
                            <div className="flex gap-1">
                              {variation.images && variation.images.length > 0 ? (
                                variation.images.slice(0, 2).map((img, imgIdx) => (
                                  <div key={imgIdx} className="w-10 h-10 rounded border bg-white overflow-hidden">
                                    <ImageWithFallback 
                                      src={img} 
                                      alt={`${variation.name} ${imgIdx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                ))
                              ) : (
                                <div className="w-10 h-10 rounded border bg-muted flex items-center justify-center">
                                  <Image className="h-4 w-4 text-muted-foreground" />
                                </div>
                              )}
                              {variation.images && variation.images.length > 2 && (
                                <div className="w-10 h-10 rounded border bg-muted flex items-center justify-center text-xs">
                                  +{variation.images.length - 2}
                                </div>
                              )}
                            </div>
                          </td>
                          
                          {/* SKU */}
                          <td className="p-3">
                            {editingVariationId === variation.id ? (
                              <Input
                                value={variation.sku}
                                onChange={(e) => handleUpdateVariation(variation.id, { sku: e.target.value })}
                                className="text-xs font-mono h-8"
                              />
                            ) : (
                              <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                {variation.sku}
                              </code>
                            )}
                          </td>
                          
                          {/* Name */}
                          <td className="p-3">
                            {editingVariationId === variation.id ? (
                              <Input
                                value={variation.name}
                                onChange={(e) => handleUpdateVariation(variation.id, { name: e.target.value })}
                                className="text-sm h-8"
                              />
                            ) : (
                              variation.name
                            )}
                          </td>
                          
                          {/* Attributes */}
                          <td className="p-3">
                            <div className="flex flex-wrap gap-1">
                              {Object.entries(variation.attributes).map(([key, value]) => (
                                <Badge key={key} variant="secondary" className="text-xs">
                                  {key}: {value}
                                </Badge>
                              ))}
                              {Object.keys(variation.attributes).length === 0 && (
                                <span className="text-muted-foreground text-xs">-</span>
                              )}
                            </div>
                          </td>
                          
                          {/* Price */}
                          <td className="p-3">
                            {editingVariationId === variation.id ? (
                              <Input
                                type="number"
                                step="0.01"
                                value={variation.price || ''}
                                onChange={(e) => handleUpdateVariation(variation.id, { 
                                  price: e.target.value ? parseFloat(e.target.value) : undefined 
                                })}
                                className="text-sm h-8 w-24"
                                placeholder="Inherits"
                              />
                            ) : (
                              variation.price ? `$${variation.price.toFixed(2)}` : (
                                <span className="text-muted-foreground text-xs">Inherits</span>
                              )
                            )}
                          </td>
                          
                          {/* Quantity */}
                          <td className="p-3">
                            {editingVariationId === variation.id ? (
                              <Input
                                type="number"
                                value={variation.quantity || ''}
                                onChange={(e) => handleUpdateVariation(variation.id, { 
                                  quantity: e.target.value ? parseInt(e.target.value) : undefined 
                                })}
                                className="text-sm h-8 w-20"
                              />
                            ) : (
                              variation.quantity ?? <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </td>
                          
                          {/* UPC */}
                          <td className="p-3">
                            {editingVariationId === variation.id ? (
                              <Input
                                value={variation.upc || ''}
                                onChange={(e) => handleUpdateVariation(variation.id, { upc: e.target.value || undefined })}
                                className="text-sm h-8"
                              />
                            ) : (
                              variation.upc || <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </td>
                          
                          {/* Actions */}
                          {!isReadOnly && (
                            <td className="p-3">
                              <div className="flex gap-1">
                                {editingVariationId === variation.id ? (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setEditingVariationId(null)}
                                  >
                                    <Save className="h-4 w-4" />
                                  </Button>
                                ) : (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setEditingVariationId(variation.id)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                  onClick={() => handleRemoveVariation(variation.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              !isAddingVariation && (
                <div className="border rounded-lg p-8 text-center text-muted-foreground">
                  <p className="text-sm">No variations added yet</p>
                  {!isReadOnly && (
                    <p className="text-xs mt-1">Click "Add Variation" or use "Bulk Import" to create product variations</p>
                  )}
                </div>
              )
            )}

            {/* Add Variation Form - Enhanced */}
            {isAddingVariation && !isReadOnly && (
              <div className="border rounded-lg p-4 bg-muted/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Add New Variation</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsAddingVariation(false);
                      setNewVariationSku("");
                      setNewVariationName("");
                      setNewVariationPrice("");
                      setNewVariationQuantity("");
                      setNewVariationUpc("");
                      setNewVariationImages([]);
                      setNewVariationAttributes([{key: "", value: ""}]);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Variation SKU *</Label>
                    <Input
                      placeholder="e.g., PROD-001-LG-BLU"
                      value={newVariationSku}
                      onChange={(e) => setNewVariationSku(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Variation Name *</Label>
                    <Input
                      placeholder="e.g., Large - Blue"
                      value={newVariationName}
                      onChange={(e) => setNewVariationName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Attributes</Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={addAttributeField}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Attribute
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {newVariationAttributes.map((attr, idx) => (
                      <div key={idx} className="flex gap-2">
                        <Input
                          placeholder="Attribute (e.g., Size)"
                          value={attr.key}
                          onChange={(e) => updateAttributeField(idx, 'key', e.target.value)}
                          className="flex-1"
                        />
                        <Input
                          placeholder="Value (e.g., Large)"
                          value={attr.value}
                          onChange={(e) => updateAttributeField(idx, 'value', e.target.value)}
                          className="flex-1"
                        />
                        {newVariationAttributes.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeAttributeField(idx)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Price (Optional)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Inherits from parent"
                      value={newVariationPrice}
                      onChange={(e) => setNewVariationPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Quantity (Optional)</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={newVariationQuantity}
                      onChange={(e) => setNewVariationQuantity(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>UPC (Optional)</Label>
                    <Input
                      placeholder="123456789012"
                      value={newVariationUpc}
                      onChange={(e) => setNewVariationUpc(e.target.value)}
                    />
                  </div>
                </div>

                {/* Variation Images */}
                <div className="space-y-2">
                  <Label>Variation Images (Optional)</Label>
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          const urls = await Promise.all(
                            files.map(file => {
                              return new Promise<string>((resolve) => {
                                const reader = new FileReader();
                                reader.onloadend = () => resolve(reader.result as string);
                                reader.readAsDataURL(file);
                              });
                            })
                          );
                          setNewVariationImages(prev => [...prev, ...urls]);
                          e.target.value = '';
                        }}
                        className="cursor-pointer"
                      />
                    </label>
                  </div>
                  {newVariationImages.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {newVariationImages.map((img, idx) => (
                        <div key={idx} className="relative group w-16 h-16">
                          <ImageWithFallback 
                            src={img} 
                            alt={`Variation ${idx + 1}`}
                            className="w-full h-full object-cover rounded border"
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => setNewVariationImages(prev => prev.filter((_, i) => i !== idx))}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingVariation(false);
                      setNewVariationSku("");
                      setNewVariationName("");
                      setNewVariationPrice("");
                      setNewVariationQuantity("");
                      setNewVariationUpc("");
                      setNewVariationImages([]);
                      setNewVariationAttributes([{key: "", value: ""}]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAddVariation}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variation
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Product Dimensions */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Product Dimensions</h2>
            <p className="text-sm text-muted-foreground">
              Optional - Provide item and package dimensions for shipping calculations
            </p>
            
            {/* Unit Selectors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Dimension Unit</Label>
                <Select 
                  value={dimensionUnit} 
                  onValueChange={(value: 'in' | 'cm') => setDimensionUnit(value)}
                  disabled={isReadOnly}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">Inches (in)</SelectItem>
                    <SelectItem value="cm">Centimeters (cm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Weight Unit</Label>
                <Select 
                  value={weightUnit} 
                  onValueChange={(value: 'lbs' | 'kg') => setWeightUnit(value)}
                  disabled={isReadOnly}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lbs">Pounds (lbs)</SelectItem>
                    <SelectItem value="kg">Kilograms (kg)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Item Dimensions */}
            <div className="border rounded-lg p-4 space-y-4">
              <h3 className="font-medium">Item Dimensions</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Length ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={itemLength}
                    onChange={(e) => setItemLength(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Width ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={itemWidth}
                    onChange={(e) => setItemWidth(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Height ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={itemHeight}
                    onChange={(e) => setItemHeight(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight ({weightUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={itemWeight}
                    onChange={(e) => setItemWeight(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>

            {/* Package Dimensions */}
            <div className="border rounded-lg p-4 space-y-4">
              <h3 className="font-medium">Package Dimensions</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Length ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={packageLength}
                    onChange={(e) => setPackageLength(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Width ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={packageWidth}
                    onChange={(e) => setPackageWidth(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Height ({dimensionUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={packageHeight}
                    onChange={(e) => setPackageHeight(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Weight ({weightUnit})</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    placeholder="0.00"
                    value={packageWeight}
                    onChange={(e) => setPackageWeight(e.target.value)}
                    readOnly={isReadOnly}
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Product Images</h2>
            {isReadOnly ? (
              productImages.length > 0 ? (
                <div className="grid grid-cols-4 gap-4">
                  {productImages.map((imageUrl, idx) => {
                    const fileName = imageUrl.split('/').pop() || `Image ${idx + 1}`;
                    return (
                      <div key={idx} className="relative">
                        <div className="aspect-square rounded-lg overflow-hidden border bg-white">
                          <ImageWithFallback 
                            src={imageUrl} 
                            alt={fileName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate text-center" title={fileName}>
                          {fileName}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground border rounded-lg p-4">No images uploaded</p>
              )
            ) : (
              <div className="space-y-3">
                <div
                  onDragEnter={handleImageDrag}
                  onDragLeave={handleImageDrag}
                  onDragOver={handleImageDrag}
                  onDrop={handleImageDrop}
                  className={`rounded-lg transition-all ${
                    imageDragActive ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                >
                  <Button 
                    variant="outline" 
                    className={`w-full transition-colors ${
                      imageDragActive ? 'bg-primary/5 border-primary border-2' : ''
                    }`}
                    onClick={() => setShowImageUploader(true)}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {imageDragActive ? 'Drop images here!' : 'Upload Images from Computer or Cloud'}
                  </Button>
                </div>
                {productImages.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium">{productImages.length} image(s) uploaded</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setProductImages([])}
                      >
                        Clear All
                      </Button>
                    </div>
                    <div className="grid grid-cols-5 gap-3">
                      {productImages.map((imageUrl, idx) => (
                        <div key={idx} className="relative group">
                          <div className="aspect-square rounded overflow-hidden border bg-white">
                            <ImageWithFallback 
                              src={imageUrl} 
                              alt={`Image ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => {
                              setProductImages(prev => prev.filter((_, i) => i !== idx));
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Marketplace & Country Availability */}
          <div className="space-y-4">
            <MarketplaceCountryGrid
              marketplacesByCountry={brand.marketplacesByCountry || {}}
              onUpdate={(updatedMapping) => {
                // This is read-only for products - they inherit from brand
                // We show this for reference only
              }}
              readOnly={true}
              title="Product Availability (Inherited from Brand)"
              description="This product inherits marketplace and country availability from the brand configuration"
            />
          </div>

          {/* SKU Hierarchy */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">SKU Hierarchy</h2>
              {globalSku && (
                <Badge variant="outline" className="bg-[#7cb342]/10 text-[#7cb342] border-[#7cb342]/30 text-xs">
                  Auto-Generated
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Global SKU</Label>
                <Input 
                  placeholder="Auto-generated when Product Name & MFNSKU are entered..."
                  value={globalSku}
                  onChange={(e) => setGlobalSku(e.target.value)}
                  readOnly={isReadOnly}
                  disabled={isReadOnly}
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Unique identifier across all regions
                </p>
              </div>
              <div className="space-y-2">
                <Label>Regional SKUs</Label>
                <div className="border rounded-lg p-3 bg-muted/30 max-h-[120px] overflow-y-auto space-y-1.5">
                  {Object.entries(regionalSkus).length > 0 ? (
                    Object.entries(regionalSkus).map(([region, sku]) => (
                      <div key={region} className="flex items-center justify-between text-sm">
                        <Badge variant="outline" className="text-xs">
                          {REGION_CODES[region as keyof typeof REGION_CODES] || region.toUpperCase()}
                        </Badge>
                        <code className="font-mono text-xs">{sku}</code>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground text-center py-2">
                      {globalSku 
                        ? "Select countries to generate regional SKUs" 
                        : "Enter Product Name & MFNSKU to generate SKUs"
                      }
                    </p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {Object.keys(regionalSkus).length > 0 
                    ? `${Object.keys(regionalSkus).length} region(s) configured`
                    : "Based on selected countries"
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Compliance Documents */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Compliance Documents</h2>
            {isReadOnly ? (
              productComplianceDocs.length > 0 ? (
                <div className="border rounded-lg p-4">
                  <p className="text-sm font-medium mb-3">{productComplianceDocs.length} document(s) uploaded</p>
                  <div className="space-y-2">
                    {productComplianceDocs.map((doc, idx) => {
                      const getFileName = (url: string) => {
                        if (url.startsWith('data:')) {
                          return `Document ${idx + 1}`;
                        }
                        try {
                          const urlObj = new URL(url);
                          const pathParts = urlObj.pathname.split('/');
                          const fileWithTimestamp = pathParts[pathParts.length - 1];
                          const parts = fileWithTimestamp.split('_');
                          return parts.length > 1 ? parts.slice(1).join('_') : fileWithTimestamp;
                        } catch {
                          return `Document ${idx + 1}`;
                        }
                      };

                      const handleDownload = async () => {
                        try {
                          const fileName = getFileName(doc);
                          
                          if (doc.startsWith('data:')) {
                            const link = document.createElement('a');
                            link.href = doc;
                            link.download = fileName;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          } else {
                            const response = await fetch(doc);
                            const blob = await response.blob();
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = fileName;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                          }
                          toast.success(`Downloaded ${fileName}`);
                        } catch (error) {
                          toast.error('Failed to download document');
                          console.error('Download error:', error);
                        }
                      };

                      return (
                        <div key={idx} className="flex items-center justify-between gap-2 text-sm p-2 bg-muted rounded group">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <a 
                              href={doc} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="truncate hover:underline cursor-pointer"
                              title="Click to view document"
                            >
                              {getFileName(doc)}
                            </a>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={handleDownload}
                            title="Download document"
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground border rounded-lg p-4">
                  No compliance documents uploaded
                </p>
              )
            ) : (
              <div className="space-y-3">
                <div
                  onDragEnter={handleComplianceDrag}
                  onDragLeave={handleComplianceDrag}
                  onDragOver={handleComplianceDrag}
                  onDrop={handleComplianceDrop}
                  className={`rounded-lg transition-all ${
                    complianceDragActive ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                >
                  <Button 
                    variant="outline" 
                    className={`w-full transition-colors ${
                      complianceDragActive ? 'bg-primary/5 border-primary border-2' : ''
                    }`}
                    onClick={() => setShowComplianceUploader(true)}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {complianceDragActive ? 'Drop documents here!' : 'Upload Compliance Documents from Computer or Cloud'}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload GMP, COA, safety certifications, and other compliance documents
                </p>
                {productComplianceDocs.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium">{productComplianceDocs.length} document(s) uploaded</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setProductComplianceDocs([])}
                      >
                        Clear All
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {productComplianceDocs.map((doc, idx) => {
                        // Extract filename from URL (handles both base64 and Supabase URLs)
                        const getFileName = (url: string) => {
                          if (url.startsWith('data:')) {
                            return `Document ${idx + 1}`;
                          }
                          // For Supabase signed URLs, extract the original filename from the path
                          try {
                            const urlObj = new URL(url);
                            const pathParts = urlObj.pathname.split('/');
                            const fileWithTimestamp = pathParts[pathParts.length - 1];
                            // Remove timestamp prefix (e.g., "1234567890_document.pdf" -> "document.pdf")
                            const parts = fileWithTimestamp.split('_');
                            return parts.length > 1 ? parts.slice(1).join('_') : fileWithTimestamp;
                          } catch {
                            return `Document ${idx + 1}`;
                          }
                        };
                        
                        const handleDownload = async () => {
                          try {
                            const fileName = getFileName(doc);
                            
                            // For base64 data URLs, create blob and download
                            if (doc.startsWith('data:')) {
                              const link = document.createElement('a');
                              link.href = doc;
                              link.download = fileName;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            } else {
                              // For Supabase signed URLs, fetch and download
                              const response = await fetch(doc);
                              const blob = await response.blob();
                              const url = window.URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = fileName;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              window.URL.revokeObjectURL(url);
                            }
                            toast.success(`Downloaded ${fileName}`);
                          } catch (error) {
                            toast.error('Failed to download document');
                            console.error('Download error:', error);
                          }
                        };
                        
                        return (
                          <div key={idx} className="flex items-center justify-between gap-2 text-sm p-2 bg-muted rounded group">
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                              <a 
                                href={doc} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="truncate hover:underline cursor-pointer"
                                title="Click to view document"
                              >
                                {getFileName(doc)}
                              </a>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={handleDownload}
                                title="Download document"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  setProductComplianceDocs(prev => prev.filter((_, i) => i !== idx));
                                }}
                                title="Remove document"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Status Info (View Mode Only) */}
          {mode === "view" && existingProduct && (
            <div className="border rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-3">Product Status</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <Badge className="ml-2" variant={
                    existingProduct.status === "approved" ? "default" :
                    existingProduct.status === "pending" ? "secondary" :
                    existingProduct.status === "rejected" ? "destructive" : "outline"
                  }>
                    {existingProduct.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground">Upload Progress:</span>
                  <span className="ml-2">{existingProduct.progress}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Cloud File Uploaders */}
      <CloudFileUploader
        open={showImageUploader}
        onClose={() => setShowImageUploader(false)}
        onFilesSelected={handleImageUpload}
        accept="image/*"
        multiple={true}
        title="Upload Product Images"
        description="Select images from your computer or cloud storage"
        fileType="image"
      />

      <CloudFileUploader
        open={showComplianceUploader}
        onClose={() => setShowComplianceUploader(false)}
        onFilesSelected={handleComplianceUpload}
        accept=".pdf,.doc,.docx,image/*"
        multiple={true}
        title="Upload Compliance Documents"
        description="Select compliance documents from your computer or cloud storage"
        fileType="document"
        brandId={brand.id}
        productId={existingProduct?.id}
      />
    </div>
  );
}
