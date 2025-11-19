import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { Progress } from "./ui/progress";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import {
  ArrowLeft,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Play,
  FileText,
  Eye,
  Trash2,
  Video,
  Image,
  Tag,
} from "lucide-react";

interface BulkSponsoredBrandsManagerProps {
  onBack: () => void;
  onApplyChanges?: (campaigns: any[]) => void;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

interface SponsoredBrandsRow {
  Product: string;
  Entity: string;
  Operation: string;
  "Campaign Id": string;
  "Portfolio Id": string;
  "Ad Group ID": string;
  "Ad ID": string;
  "Keyword ID": string;
  "Product Targeting ID": string;
  "Campaign Name": string;
  "Ad group name": string;
  "Ad name": string;
  "Start Date": string;
  "End Date": string;
  State: string;
  "Brand Entity ID": string;
  "Budget Type": string;
  Budget: string;
  "Bid Optimization": string;
  "Product location": string;
  Bid: string;
  Placement: string;
  Percentage: string;
  "Keyword Text": string;
  "Match Type": string;
  "Native language keyword": string;
  "Native language locale": string;
  "Product Targeting Expression": string;
  "Landing Page URL": string;
  "Landing page ASINs": string;
  "Landing page type": string;
  "Brand name": string;
  "Consent to translate": string;
  "Brand logo asset ID": string;
  "Brand logo crop": string;
  "Custom images": string;
  "Creative headline": string;
  "Creative ASINs": string;
  "Video asset IDs": string;
  "Sub-pages": string;
}

// Templates for different campaign types (Multi-Ad Group Format)
const VIDEO_CAMPAIGN_TEMPLATE: Partial<SponsoredBrandsRow>[] = [
  {
    Product: "Sponsored Brands",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "New Video Campaign",
    "Campaign Name": "New Video Campaign",
    State: "Enabled",
    "Budget Type": "Daily",
    Budget: "100",
    "Bid Optimization": "true",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "New Video Campaign",
    "Ad Group ID": "Video Ad Group 1",
    "Ad group name": "Video Ad Group 1",
    State: "Enabled",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Video ad",
    Operation: "Create",
    "Campaign Id": "New Video Campaign",
    "Ad Group ID": "Video Ad Group 1",
    "Ad name": "My Video Ad",
    State: "Enabled",
    "Brand Entity ID": "",
    "Brand name": "My Brand",
    "Brand logo asset ID": "amzn1.assetlibrary.asset1.38f47f3",
    "Creative ASINs": "B0099HD3Y",
    "Video asset IDs": "amzn1.assetlibrary.asset1.1031d1a8ae14a71cf04b6e428ec5d276",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Keyword",
    Operation: "Create",
    "Campaign Id": "New Video Campaign",
    "Ad Group ID": "Video Ad Group 1",
    State: "Enabled",
    Bid: "0.75",
    "Keyword Text": "example keyword",
    "Match Type": "exact",
  },
];

const PRODUCT_COLLECTION_TEMPLATE: Partial<SponsoredBrandsRow>[] = [
  {
    Product: "Sponsored Brands",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "New Product Collection",
    "Campaign Name": "New Product Collection",
    State: "Enabled",
    "Budget Type": "Daily",
    Budget: "100",
    "Bid Optimization": "false",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Bidding adjustment by placement",
    Operation: "Create",
    "Campaign Id": "New Product Collection",
    Placement: "Home",
    Percentage: "40",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "New Product Collection",
    "Ad Group ID": "New Ad group",
    "Ad group name": "New Ad group",
    State: "Enabled",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Product collection ad",
    Operation: "Create",
    "Campaign Id": "New Product Collection",
    "Ad Group ID": "New Ad group",
    "Ad name": "My Product Collection Ad",
    State: "Enabled",
    "Brand Entity ID": "",
    "Landing Page URL": "https://www.amazon.com/stores/page/23F9CB2E",
    "Landing page type": "Product list",
    "Brand name": "My Brand",
    "Brand logo asset ID": "amzn1.assetlibrary.asset1.38f47f3",
    "Brand logo crop": '{"left":"0","top":"0","width":"450","height":"450"}',
    "Custom images": '[{"assetId":"amzn1.assetlibrary.asset1.yourassetID1","crop":{"left":"0","top":"354","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.yourassetID2","crop":{"left":"0","top":"355","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.yourassetID3","crop":{"left":"0","top":"354","width":"4950","height":"2591"}}]',
    "Creative headline": "My Creative Headline",
    "Creative ASINs": "B000132WC0, B0CJ9F17HX, 1549232401",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Keyword",
    Operation: "Create",
    "Campaign Id": "New Product Collection",
    "Ad Group ID": "New Ad group",
    State: "Enabled",
    Bid: "0.75",
    "Keyword Text": "example keyword",
    "Match Type": "phrase",
  },
];

const PRODUCT_TARGETING_TEMPLATE: Partial<SponsoredBrandsRow>[] = [
  {
    Product: "Sponsored Brands",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "Product Targeting Campaign",
    "Campaign Name": "Product Targeting Campaign",
    State: "Enabled",
    "Budget Type": "Daily",
    Budget: "100",
    "Bid Optimization": "true",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "Product Targeting Campaign",
    "Ad Group ID": "Product Targeting Group",
    "Ad group name": "Product Targeting Group",
    State: "Enabled",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Product collection ad",
    Operation: "Create",
    "Campaign Id": "Product Targeting Campaign",
    "Ad Group ID": "Product Targeting Group",
    "Ad name": "My Product Collection Ad",
    State: "Enabled",
    "Brand Entity ID": "",
    "Landing Page URL": "https://www.amazon.com/stores/page/23F9CB2E",
    "Landing page type": "Store",
    "Brand name": "My Brand",
    "Brand logo asset ID": "amzn1.assetlibrary.asset1.38f47f3",
    "Custom images": '[{"assetId":"amzn1.assetlibrary.asset1.yourassetID1","crop":{"left":"0","top":"354","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.yourassetID2","crop":{"left":"0","top":"355","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.yourassetID3","crop":{"left":"0","top":"354","width":"4950","height":"2591"}}]',
    "Creative headline": "Shop Our Products",
    "Creative ASINs": "B000132WC0, B0CJ9F17HX, 1549232401",
  },
  {
    Product: "Sponsored Brands",
    Entity: "Product targeting",
    Operation: "Create",
    "Campaign Id": "Product Targeting Campaign",
    "Ad Group ID": "Product Targeting Group",
    State: "Enabled",
    Bid: "0.75",
    "Product Targeting Expression": 'asin="B0099HD3Y"',
  },
];

export default function BulkSponsoredBrandsManager({ onBack, onApplyChanges }: BulkSponsoredBrandsManagerProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "preview" | "documentation">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<SponsoredBrandsRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDownloadTemplate = (templateType: 'video' | 'productCollection' | 'productTargeting') => {
    let template: Partial<SponsoredBrandsRow>[];
    let filename: string;

    switch (templateType) {
      case 'video':
        template = VIDEO_CAMPAIGN_TEMPLATE;
        filename = 'sponsored_brands_video_template.csv';
        break;
      case 'productCollection':
        template = PRODUCT_COLLECTION_TEMPLATE;
        filename = 'sponsored_brands_product_collection_template.csv';
        break;
      case 'productTargeting':
        template = PRODUCT_TARGETING_TEMPLATE;
        filename = 'sponsored_brands_product_targeting_template.csv';
        break;
    }

    const headers = [
      "Product", "Entity", "Operation", "Campaign Id", "Portfolio Id", "Ad Group ID", "Ad ID",
      "Keyword ID", "Product Targeting ID", "Campaign Name", "Ad group name", "Ad name",
      "Start Date", "End Date", "State", "Brand Entity ID", "Budget Type", "Budget",
      "Bid Optimization", "Product location", "Bid", "Placement", "Percentage", "Keyword Text", "Match Type",
      "Native language keyword", "Native language locale",
      "Product Targeting Expression", "Landing Page URL", "Landing page ASINs", "Landing page type",
      "Brand name", "Consent to translate", "Brand logo asset ID", "Brand logo crop",
      "Custom images", "Creative headline", "Creative ASINs", "Video asset IDs", "Sub-pages"
    ];

    const rows = template.map(row => {
      return headers.map(header => {
        const value = row[header as keyof SponsoredBrandsRow] || '';
        if (value.includes(',') || value.includes('"')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Template downloaded: ${filename}`);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      toast.error("Please upload a CSV file");
      return;
    }

    setFile(selectedFile);
    setIsProcessing(true);
    setUploadProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(selectedFile);
  };

  const parseCSV = (text: string) => {
    try {
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      
      const data: SponsoredBrandsRow[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = parseCSVLine(lines[i]);
        const row: any = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        
        data.push(row as SponsoredBrandsRow);
        setUploadProgress(Math.round((i / lines.length) * 100));
      }

      setParsedData(data);
      validateData(data);
      setIsProcessing(false);
      setActiveTab("preview");
      
      toast.success(`Parsed ${data.length} rows successfully`);
    } catch (error) {
      console.error('CSV parsing error:', error);
      toast.error("Failed to parse CSV file");
      setIsProcessing(false);
    }
  };

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  };

  const validateData = (data: SponsoredBrandsRow[]) => {
    const errors: ValidationError[] = [];
    const campaigns = new Map<string, { hasFormat: boolean; adFormat?: string }>();

    data.forEach((row, index) => {
      const rowNum = index + 2; // +2 because row 1 is headers and array is 0-indexed

      // Validate Product field
      if (row.Product !== "Sponsored Brands") {
        errors.push({
          row: rowNum,
          field: "Product",
          message: `Must be "Sponsored Brands" (found: "${row.Product}")`,
          severity: 'error'
        });
      }

      // Validate Entity field
      const validEntities = [
        "Campaign", 
        "Bidding adjustment by placement",
        "Ad group", 
        "Product collection ad",
        "Store spotlight ad",
        "Video ad",
        "Brand video ad",
        "Keyword", 
        "Product targeting", 
        "Negative keyword", 
        "Negative product targeting"
      ];
      if (!validEntities.includes(row.Entity)) {
        errors.push({
          row: rowNum,
          field: "Entity",
          message: `Invalid entity type. Must be one of: ${validEntities.join(', ')}`,
          severity: 'error'
        });
      }

      // Validate Operation
      const validOperations = ["Create", "Update", "Archive"];
      if (!validOperations.includes(row.Operation)) {
        errors.push({
          row: rowNum,
          field: "Operation",
          message: `Invalid operation. Must be one of: ${validOperations.join(', ')}`,
          severity: 'error'
        });
      }

      // Validate Campaign entity
      if (row.Entity === "Campaign") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required for Campaign entity",
            severity: 'error'
          });
        }

        if (!row["Campaign Name"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Name",
            message: "Campaign Name is required for Campaign entity",
            severity: 'error'
          });
        }

        // Validate Start Date format
        if (row["Start Date"] && !/^\d{8}$/.test(row["Start Date"])) {
          errors.push({
            row: rowNum,
            field: "Start Date",
            message: "Start Date must be in yyyyMMdd format (e.g., 20241201)",
            severity: 'error'
          });
        }

        // Validate End Date format if provided
        if (row["End Date"] && !/^\d{8}$/.test(row["End Date"])) {
          errors.push({
            row: rowNum,
            field: "End Date",
            message: "End Date must be in yyyyMMdd format (e.g., 20241231)",
            severity: 'error'
          });
        }

        // Validate State
        if (!["Enabled", "Paused", "Archived"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be Enabled, Paused, or Archived",
            severity: 'error'
          });
        }

        // Validate Budget Type
        if (!["Daily", "Lifetime", "daily", "lifetime"].includes(row["Budget Type"])) {
          errors.push({
            row: rowNum,
            field: "Budget Type",
            message: "Budget Type must be Daily or Lifetime",
            severity: 'error'
          });
        }

        // Validate Budget (numeric, no symbols)
        if (row.Budget && (isNaN(parseFloat(row.Budget)) || /[$,]/.test(row.Budget))) {
          errors.push({
            row: rowNum,
            field: "Budget",
            message: "Budget must be a number without $ or commas (e.g., 100)",
            severity: 'error'
          });
        }

        // Validate Bid Optimization
        if (row["Bid Optimization"] && !["true", "false", "TRUE", "FALSE"].includes(row["Bid Optimization"])) {
          errors.push({
            row: rowNum,
            field: "Bid Optimization",
            message: "Bid Optimization must be true or false",
            severity: 'error'
          });
        }

        // Store campaign for child entity validation
        campaigns.set(row["Campaign Id"], {
          hasFormat: true,
          adFormat: "multi-ad-group"
        });
      }

      // Validate Bidding adjustment by placement entity
      if (row.Entity === "Bidding adjustment by placement") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required to associate bidding adjustment with campaign",
            severity: 'error'
          });
        }

        if (!row.Placement || !["Home", "Detail page", "Other"].includes(row.Placement)) {
          errors.push({
            row: rowNum,
            field: "Placement",
            message: "Placement must be Home, Detail page, or Other",
            severity: 'error'
          });
        }

        if (!row.Percentage || isNaN(parseFloat(row.Percentage))) {
          errors.push({
            row: rowNum,
            field: "Percentage",
            message: "Percentage is required and must be a number (e.g., 40 for 40%)",
            severity: 'error'
          });
        }
      }

      // Validate Ad group entity
      if (row.Entity === "Ad group") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required to associate ad group with campaign",
            severity: 'error'
          });
        }

        if (!row["Ad Group ID"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group ID",
            message: "Ad Group ID is required for new ad groups",
            severity: 'error'
          });
        }

        if (!row["Ad group name"]) {
          errors.push({
            row: rowNum,
            field: "Ad group name",
            message: "Ad group name is required",
            severity: 'error'
          });
        }

        if (!row.State || !["Enabled", "enabled"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be Enabled for ad groups",
            severity: 'error'
          });
        }
      }

      // Validate Product collection ad entity
      if (row.Entity === "Product collection ad") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group ID"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group ID",
            message: "Ad Group ID is required",
            severity: 'error'
          });
        }

        if (!row["Ad name"]) {
          errors.push({
            row: rowNum,
            field: "Ad name",
            message: "Ad name is required",
            severity: 'error'
          });
        }

        if (!row["Brand name"]) {
          errors.push({
            row: rowNum,
            field: "Brand name",
            message: "Brand name is required",
            severity: 'error'
          });
        }

        if (!row["Brand logo asset ID"]) {
          errors.push({
            row: rowNum,
            field: "Brand logo asset ID",
            message: "Brand logo asset ID is required",
            severity: 'error'
          });
        }

        if (!row["Creative headline"]) {
          errors.push({
            row: rowNum,
            field: "Creative headline",
            message: "Creative headline is required (max 50 characters)",
            severity: 'error'
          });
        } else if (row["Creative headline"].length > 50) {
          errors.push({
            row: rowNum,
            field: "Creative headline",
            message: "Creative headline must be 50 characters or less",
            severity: 'error'
          });
        }

        if (!row["Creative ASINs"]) {
          errors.push({
            row: rowNum,
            field: "Creative ASINs",
            message: "Creative ASINs is required (up to 3 ASINs, comma-separated)",
            severity: 'error'
          });
        } else {
          const asins = row["Creative ASINs"].split(',').map(a => a.trim());
          if (asins.length > 3) {
            errors.push({
              row: rowNum,
              field: "Creative ASINs",
              message: "Maximum 3 ASINs allowed for Creative ASINs",
              severity: 'error'
            });
          }
        }

        // Custom images required as of Jan 31, 2024
        if (!row["Custom images"]) {
          errors.push({
            row: rowNum,
            field: "Custom images",
            message: "Custom images is required for Product collection ad (as of Jan 31, 2024)",
            severity: 'error'
          });
        }

        if (row["Landing page type"] && !["Product list", "Store", "Custom URL"].includes(row["Landing page type"])) {
          errors.push({
            row: rowNum,
            field: "Landing page type",
            message: "Landing page type must be Product list, Store, or Custom URL",
            severity: 'warning'
          });
        }
      }

      // Validate Video ad entity
      if (row.Entity === "Video ad" || row.Entity === "Brand video ad") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group ID"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group ID",
            message: "Ad Group ID is required",
            severity: 'error'
          });
        }

        if (!row["Ad name"]) {
          errors.push({
            row: rowNum,
            field: "Ad name",
            message: "Ad name is required",
            severity: 'error'
          });
        }

        if (!row["Brand name"]) {
          errors.push({
            row: rowNum,
            field: "Brand name",
            message: "Brand name is required",
            severity: 'error'
          });
        }

        if (!row["Video asset IDs"]) {
          errors.push({
            row: rowNum,
            field: "Video asset IDs",
            message: "Video asset IDs is required for video ads",
            severity: 'error'
          });
        }

        if (!row["Creative ASINs"]) {
          errors.push({
            row: rowNum,
            field: "Creative ASINs",
            message: "Creative ASINs is required (1 ASIN for video ads)",
            severity: 'error'
          });
        } else {
          const asins = row["Creative ASINs"].split(',').map(a => a.trim());
          if (asins.length !== 1) {
            errors.push({
              row: rowNum,
              field: "Creative ASINs",
              message: "Exactly 1 ASIN required for video ads",
              severity: 'error'
            });
          }
        }
      }

      // Validate Keyword entity
      if (row.Entity === "Keyword") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required to associate keyword with campaign",
            severity: 'error'
          });
        }

        if (!row["Ad Group ID"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group ID",
            message: "Ad Group ID is required to associate keyword with ad group",
            severity: 'error'
          });
        }

        if (!row.State || !["Enabled", "Paused", "enabled", "paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be Enabled or Paused for keywords",
            severity: 'error'
          });
        }

        if (!row.Bid || isNaN(parseFloat(row.Bid))) {
          errors.push({
            row: rowNum,
            field: "Bid",
            message: "Bid is required and must be a valid number (e.g., 0.75 or 1)",
            severity: 'error'
          });
        } else {
          // Check for 2 decimal place limit
          const decimalPlaces = (row.Bid.split('.')[1] || '').length;
          if (decimalPlaces > 2) {
            errors.push({
              row: rowNum,
              field: "Bid",
              message: "Bid can have maximum 2 decimal places",
              severity: 'error'
            });
          }
        }

        if (!row["Keyword Text"]) {
          errors.push({
            row: rowNum,
            field: "Keyword Text",
            message: "Keyword Text is required",
            severity: 'error'
          });
        }

        if (!["broad", "phrase", "exact"].includes(row["Match Type"])) {
          errors.push({
            row: rowNum,
            field: "Match Type",
            message: "Match Type must be broad, phrase, or exact",
            severity: 'error'
          });
        }
      }

      // Validate Product targeting entity
      if (row.Entity === "Product targeting") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group ID"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group ID",
            message: "Ad Group ID is required to associate product targeting with ad group",
            severity: 'error'
          });
        }

        if (!row.State || !["Enabled", "Paused", "enabled", "paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be Enabled or Paused",
            severity: 'error'
          });
        }

        if (!row.Bid || isNaN(parseFloat(row.Bid))) {
          errors.push({
            row: rowNum,
            field: "Bid",
            message: "Bid is required and must be a valid number",
            severity: 'error'
          });
        }

        if (!row["Product Targeting Expression"]) {
          errors.push({
            row: rowNum,
            field: "Product Targeting Expression",
            message: "Product Targeting Expression is required (e.g., asin=\"B0099HD3Y\" or category=\"5524098011\")",
            severity: 'error'
          });
        }
      }

      // Validate Negative keyword entity
      if (row.Entity === "Negative keyword") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Keyword Text"]) {
          errors.push({
            row: rowNum,
            field: "Keyword Text",
            message: "Keyword Text is required for negative keywords",
            severity: 'error'
          });
        }

        if (!["negativeExact", "negativePhrase"].includes(row["Match Type"])) {
          errors.push({
            row: rowNum,
            field: "Match Type",
            message: "Match Type for negative keywords must be negativeExact or negativePhrase",
            severity: 'error'
          });
        }
      }

      // Validate Negative product targeting
      if (row.Entity === "Negative product targeting") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Product Targeting Expression"]) {
          errors.push({
            row: rowNum,
            field: "Product Targeting Expression",
            message: "Product Targeting Expression is required to exclude ASINs or brands",
            severity: 'error'
          });
        }
      }
    });

    setValidationErrors(errors);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setParsedData([]);
    setValidationErrors([]);
    setUploadProgress(0);
    setActiveTab("upload");
  };

  const handleApplyChanges = () => {
    if (validationErrors.filter(e => e.severity === 'error').length > 0) {
      toast.error("Please fix all errors before uploading");
      return;
    }

    toast.success(`Successfully processed ${parsedData.length} rows. Changes would be applied to Amazon Advertising.`);
    
    if (onApplyChanges) {
      onApplyChanges(parsedData);
    }

    // Simulate upload
    setTimeout(() => {
      onBack();
    }, 1500);
  };

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl">Sponsored Brands Bulk Upload</h1>
              <p className="text-sm text-muted-foreground">
                Create and manage Sponsored Brands campaigns at scale
              </p>
            </div>
          </div>
          <Badge variant="outline" className="gap-1">
            <FileSpreadsheet className="h-3 w-3" />
            CSV Format
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="preview" disabled={parsedData.length === 0}>
              Preview ({parsedData.length})
            </TabsTrigger>
            <TabsTrigger value="documentation">Documentation</TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Download Template
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Choose a template based on your campaign type. Each template includes the required fields
                  and example data to help you get started.
                </p>

                <div className="grid gap-4 md:grid-cols-3">
                  {/* Video Campaign Template */}
                  <Card className="border-2">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Video className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Video Campaign</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        For video ad format with a single featured product
                      </p>
                      <Button
                        onClick={() => handleDownloadTemplate('video')}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Product Collection Template */}
                  <Card className="border-2">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Image className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Product Collection</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        For product collection with store or custom URL landing page
                      </p>
                      <Button
                        onClick={() => handleDownloadTemplate('productCollection')}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Product Targeting Template */}
                  <Card className="border-2">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Tag className="h-5 w-5 text-primary" />
                        <h3 className="font-medium">Product Targeting</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Target by individual products or categories
                      </p>
                      <Button
                        onClick={() => handleDownloadTemplate('productTargeting')}
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload Your File
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!file ? (
                  <div className="border-2 border-dashed rounded-lg p-12 text-center space-y-4">
                    <div className="flex justify-center">
                      <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="mb-1">Upload CSV File</h3>
                      <p className="text-sm text-muted-foreground">
                        Select a CSV file with your campaign data
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="file-upload" className="cursor-pointer">
                        <div className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 hover:bg-primary/90">
                          <Upload className="h-4 w-4 mr-2" />
                          Choose File
                        </div>
                        <Input
                          id="file-upload"
                          type="file"
                          accept=".csv"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </Label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Alert>
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex items-center justify-between">
                          <span>File uploaded: {file.name}</span>
                          <Button variant="ghost" size="sm" onClick={handleRemoveFile}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </AlertDescription>
                    </Alert>

                    {isProcessing && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Processing...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6">
            {/* Validation Summary */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <p className="text-2xl">{parsedData.length}</p>
                    <p className="text-sm text-muted-foreground">Total Rows</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  {errorCount > 0 ? (
                    <XCircle className="h-8 w-8 text-destructive" />
                  ) : (
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  )}
                  <div>
                    <p className="text-2xl">{errorCount}</p>
                    <p className="text-sm text-muted-foreground">Errors</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertCircle className="h-8 w-8 text-yellow-600" />
                  <div>
                    <p className="text-2xl">{warningCount}</p>
                    <p className="text-sm text-muted-foreground">Warnings</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Validation Issues</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-2">
                      {validationErrors.map((error, index) => (
                        <Alert
                          key={index}
                          variant={error.severity === 'error' ? 'destructive' : 'default'}
                        >
                          {error.severity === 'error' ? (
                            <XCircle className="h-4 w-4" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                          <AlertDescription>
                            <span className="font-medium">Row {error.row}, {error.field}:</span>{' '}
                            {error.message}
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Data Preview */}
            <Card>
              <CardHeader>
                <CardTitle>Data Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Row</TableHead>
                        <TableHead>Entity</TableHead>
                        <TableHead>Operation</TableHead>
                        <TableHead>Campaign ID</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Budget/Bid</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.map((row, index) => (
                        <TableRow key={index}>
                          <TableCell>{index + 2}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{row.Entity}</Badge>
                          </TableCell>
                          <TableCell>{row.Operation}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {row["Campaign Id"]}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                row.State === "Enabled"
                                  ? "default"
                                  : row.State === "Paused"
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {row.State}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {row.Entity === "Campaign" ? row.Budget : row.Bid}
                          </TableCell>
                          <TableCell className="max-w-[250px] truncate text-sm text-muted-foreground">
                            {row.Entity === "Campaign" && row["Ad Format"]}
                            {row.Entity === "Keyword" && row["Keyword Text"]}
                            {row.Entity === "Product targeting" && "Product Targeting"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button variant="outline" onClick={handleRemoveFile}>
                <Trash2 className="h-4 w-4 mr-2" />
                Remove File
              </Button>
              <Button
                onClick={handleApplyChanges}
                disabled={errorCount > 0}
                className="gap-2"
              >
                <Play className="h-4 w-4" />
                Upload to Amazon
              </Button>
            </div>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="documentation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sponsored Brands Bulk Upload Guide</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none space-y-6">
                <div>
                  <h3>Overview</h3>
                  <p>
                    Create Sponsored Brands multi-ad group campaigns at scale using CSV bulksheets. This feature supports
                    video ads, product collection ads, store spotlight ads, and various targeting options.
                  </p>
                  <Alert className="mt-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Note:</strong> This uses the official Amazon multi-ad group format with hierarchical entities:
                      Campaign → Ad Group → Ad entities (with targeting at the ad group level).
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Multi-Ad Group Campaign Structure</h3>
                  <p>Each campaign requires the following entity hierarchy (each as a separate row):</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li><strong>Campaign</strong> - Top-level entity with budget and bid optimization settings</li>
                    <li><strong>Bidding adjustment by placement (Optional)</strong> - Custom bid adjustments for Home, Detail page, or Other placements</li>
                    <li><strong>Ad group</strong> - Organizational unit within the campaign</li>
                    <li><strong>Ad entity</strong> - Choose one ad format:
                      <ul className="list-disc list-inside ml-6">
                        <li>Product collection ad</li>
                        <li>Video ad</li>
                        <li>Brand video ad</li>
                        <li>Store spotlight ad</li>
                      </ul>
                    </li>
                    <li><strong>Targeting</strong> - Choose either:
                      <ul className="list-disc list-inside ml-6">
                        <li>Keywords (with match types: broad, phrase, exact)</li>
                        <li>Product targeting (ASINs or categories)</li>
                      </ul>
                    </li>
                    <li><strong>Negative Targeting (Optional)</strong> - Exclude keywords or products</li>
                  </ol>
                </div>

                <Separator />

                <div>
                  <h3>Required Fields by Entity</h3>
                  
                  <h4 className="mt-4">1. Campaign Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Product:</strong> Must be "Sponsored Brands"</li>
                    <li><strong>Entity:</strong> Campaign</li>
                    <li><strong>Operation:</strong> Create, Update, or Archive</li>
                    <li><strong>Campaign Id:</strong> Text-based name for new campaigns (becomes unique ID after upload)</li>
                    <li><strong>Campaign Name:</strong> Same as Campaign Id</li>
                    <li><strong>State:</strong> Enabled, Paused, or Archived</li>
                    <li><strong>Budget Type:</strong> Daily or Lifetime</li>
                    <li><strong>Budget:</strong> Number without symbols (e.g., 100)</li>
                    <li><strong>Bid Optimization:</strong> true or false (if false, add bidding adjustment entity)</li>
                  </ul>

                  <h4 className="mt-4">2. Bidding Adjustment by Placement (Optional)</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Bidding adjustment by placement</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Placement:</strong> Home, Detail page, or Other</li>
                    <li><strong>Percentage:</strong> Bid multiplier (e.g., 40 for +40%)</li>
                  </ul>

                  <h4 className="mt-4">3. Ad Group Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Ad group</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group ID:</strong> Text-based name for new ad groups (becomes unique ID after upload)</li>
                    <li><strong>Ad group name:</strong> Same as Ad Group ID</li>
                    <li><strong>State:</strong> Enabled</li>
                  </ul>

                  <h4 className="mt-4">4a. Product Collection Ad Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Product collection ad</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group ID:</strong> Must match parent ad group</li>
                    <li><strong>Ad name:</strong> Unique name for the ad</li>
                    <li><strong>State:</strong> Enabled</li>
                    <li><strong>Brand Entity ID:</strong> From Brand Assets tab (sellers only, vendors leave blank)</li>
                    <li><strong>Landing Page URL:</strong> Store URL or custom URL (optional - Amazon can create)</li>
                    <li><strong>Landing page type:</strong> Product list, Store, or Custom URL</li>
                    <li><strong>Brand name:</strong> Your brand name</li>
                    <li><strong>Brand logo asset ID:</strong> Logo asset ID from Brand Assets</li>
                    <li><strong>Brand logo crop:</strong> Optional resize (e.g., {`{"left":"0","top":"0","width":"400","height":"400"}`})</li>
                    <li><strong>Custom images:</strong> <span className="text-destructive">REQUIRED</span> as of Jan 31, 2024. JSON array format with asset IDs</li>
                    <li><strong>Creative headline:</strong> Up to 50 characters</li>
                    <li><strong>Creative ASINs:</strong> Up to 3 ASINs (comma-separated)</li>
                  </ul>

                  <h4 className="mt-4">4b. Video Ad Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Video ad or Brand video ad</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group ID:</strong> Must match parent ad group</li>
                    <li><strong>Ad name:</strong> Unique name for the ad</li>
                    <li><strong>State:</strong> Enabled</li>
                    <li><strong>Brand name:</strong> Your brand name</li>
                    <li><strong>Brand logo asset ID:</strong> Logo asset ID</li>
                    <li><strong>Video asset IDs:</strong> Video asset ID from Brand Assets</li>
                    <li><strong>Creative ASINs:</strong> Exactly 1 ASIN</li>
                  </ul>

                  <h4 className="mt-4">5a. Keyword Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Keyword</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group ID:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> Enabled or Paused</li>
                    <li><strong>Bid:</strong> CPC amount (max 2 decimal places)</li>
                    <li><strong>Keyword Text:</strong> The keyword or phrase</li>
                    <li><strong>Match Type:</strong> broad, phrase, or exact</li>
                  </ul>

                  <h4 className="mt-4">5b. Product Targeting Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Product targeting</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group ID:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> Enabled or Paused</li>
                    <li><strong>Bid:</strong> CPC amount</li>
                    <li><strong>Product Targeting Expression:</strong> Examples:
                      <ul className="list-disc list-inside ml-6 text-sm mt-1">
                        <li>asin="B0099HD3Y"</li>
                        <li>category="5524098011" price&lt;49.99 rating&gt;3</li>
                        <li>category="5524098011" prime-shipping-eligible="true"</li>
                      </ul>
                    </li>
                  </ul>
                </div>

                <Separator />

                <div>
                  <h3>Important Notes</h3>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li><strong>Effective Jan 31, 2024:</strong> Custom images are required for Product collection ads</li>
                        <li>Sponsored Brands campaigns must be reviewed before going live (up to 3 business days)</li>
                        <li>Do not edit or alter column headers - this will cause upload to fail</li>
                        <li>Campaign ID and Ad Group ID become unique identifiers after upload - use these for updates</li>
                        <li>Budget values should not include $ or commas (e.g., 100 not $100.00)</li>
                        <li>Bids have a 2 decimal place maximum (e.g., 0.75 not 0.755)</li>
                        <li>Start dates format: yyyyMMdd (e.g., 20241201) and cannot be in the past</li>
                        <li>Each entity (Campaign, Ad group, Ad, Targeting) must be on a separate row</li>
                        <li>Entity hierarchy must be maintained: Campaign → Ad group → Ad → Targeting</li>
                        <li>Brand logo crop and Custom images use JSON format - ensure proper formatting</li>
                        <li>Landing page type defaults to "Product list" if left blank</li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Example Workflow: Creating a Product Collection Campaign</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li><strong>Download template:</strong> Choose Product Collection template</li>
                    <li><strong>Gather Brand Assets data:</strong>
                      <ul className="list-disc list-inside ml-6">
                        <li>Go to Amazon Advertising → Bulk operations → Download campaign data</li>
                        <li>Check "Brand Assets Data" tab to find:</li>
                        <li style={{marginLeft: '2rem'}}>• Brand Entity ID (sellers only)</li>
                        <li style={{marginLeft: '2rem'}}>• Brand Logo Asset ID</li>
                        <li style={{marginLeft: '2rem'}}>• Custom Image Asset IDs (minimum 3 images)</li>
                      </ul>
                    </li>
                    <li><strong>Row 1 - Campaign entity:</strong> Fill in Campaign Id, Budget, State, etc.</li>
                    <li><strong>Row 2 - Bidding adjustment (optional):</strong> If Bid Optimization = false, add placement bids</li>
                    <li><strong>Row 3 - Ad group entity:</strong> Create ad group with Ad Group ID and name</li>
                    <li><strong>Row 4 - Product collection ad entity:</strong> Add brand assets, creative headline, ASINs, custom images</li>
                    <li><strong>Row 5+ - Targeting:</strong> Add keyword or product targeting rows (one per keyword/target)</li>
                    <li><strong>Optional:</strong> Add negative targeting rows</li>
                    <li><strong>Upload CSV:</strong> Review validation results and fix any errors</li>
                    <li><strong>Submit:</strong> Upload to Amazon Advertising (campaigns reviewed within 3 business days)</li>
                  </ol>
                  
                  <Alert className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <strong>Tip:</strong> The downloaded templates show the exact structure with all required entities in the correct order.
                      Simply fill in your brand-specific data and targeting preferences.
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Getting Brand Assets Data</h3>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <p className="mb-2">To find your Brand Assets IDs:</p>
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Go to Amazon Advertising Console → Bulk operations</li>
                        <li>Download existing campaign data</li>
                        <li>Check the "Brand Assets Data" tab in the downloaded file</li>
                        <li>Find your Brand Entity ID, Logo Asset ID, and Custom Image Asset IDs</li>
                        <li>For Custom Images, filter Column A to show only "custom images"</li>
                        <li>Copy the Asset IDs from Column B for use in your bulksheet</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Custom Images Format (Required for Product Collection Ads)</h3>
                  <p className="text-sm mb-2">
                    As of January 31, 2024, custom images are <strong>required</strong> for Product collection ads.
                    The Custom images field uses JSON array format:
                  </p>
                  <div className="bg-muted p-3 rounded text-xs font-mono overflow-x-auto">
                    {`[{"assetId":"amzn1.assetlibrary.asset1.ID1","crop":{"left":"0","top":"354","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.ID2","crop":{"left":"0","top":"355","width":"4950","height":"2591"}},{"assetId":"amzn1.assetlibrary.asset1.ID3","crop":{"left":"0","top":"354","width":"4950","height":"2591"}}]`}
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm mt-2">
                    <li>Replace "ID1", "ID2", "ID3" with your actual custom image asset IDs</li>
                    <li>You need 3 custom images for product collection ads</li>
                    <li>The crop values define which part of the image to use (optional - omit for full image)</li>
                    <li>Minimum image size: 400 x 400 pixels</li>
                    <li>Find asset IDs in the Brand Assets Data tab (filter for "custom images")</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
