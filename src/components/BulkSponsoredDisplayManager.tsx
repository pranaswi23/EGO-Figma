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
  Target,
  Users,
  ShoppingCart,
} from "lucide-react";

interface BulkSponsoredDisplayManagerProps {
  onBack: () => void;
  onApplyChanges?: (campaigns: any[]) => void;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

interface SponsoredDisplayRow {
  Product: string;
  Entity: string;
  Operation: string;
  "Campaign Id": string;
  "Ad Group Id": string;
  "Campaign Name": string;
  "Ad Group Name": string;
  "Start Date": string;
  "End Date": string;
  State: string;
  Tactic: string;
  "Budget Type": string;
  Budget: string;
  "Cost Type": string;
  "Bid Optimization": string;
  SKU: string;
  ASIN: string;
  "Ad Group Default Bid": string;
  Bid: string;
  "Targeting Expression": string;
  "Ad Id": string;
  "Targeting Id": string;
}

// Templates for different campaign types
// 🎯 CUSTOMIZE THESE TEMPLATES TO MATCH YOUR BUSINESS NEEDS
const AUDIENCE_TARGETING_TEMPLATE: Partial<SponsoredDisplayRow>[] = [
  {
    Product: "Sponsored Display",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Audience-Campaign-2025",
    "Campaign Name": "Epic Global - Audience Remarketing",
    "Start Date": "20250120",  // Change to your desired start date (YYYYMMDD format)
    State: "enabled",
    Tactic: "T00030",  // DO NOT CHANGE - Required for audience targeting
    "Budget Type": "daily",  // DO NOT CHANGE - Amazon only supports daily budgets
    Budget: "500",  // Change to your desired daily budget (no $ sign)
    "Cost Type": "CPC",  // CPC or vCPM
  },
  {
    Product: "Sponsored Display",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Audience-Campaign-2025",
    "Ad Group Id": "Premium-Electronics-AdGroup",
    "Ad Group Name": "Premium Electronics - Retargeting",
    State: "enabled",
    "Bid Optimization": "Optimize for page visits",  // or "Optimize for conversions"
    "Ad Group Default Bid": "2.50",  // Change to your default bid
  },
  {
    Product: "Sponsored Display",
    Entity: "Product ad",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Audience-Campaign-2025",
    "Ad Group Id": "Premium-Electronics-AdGroup",
    State: "enabled",
    SKU: "SAMSQ65-4K",  // Change to your actual SKU
  },
  {
    Product: "Sponsored Display",
    Entity: "Audience targeting",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Audience-Campaign-2025",
    "Ad Group Id": "Premium-Electronics-AdGroup",
    State: "enabled",
    Bid: "1.75",  // Change to your desired bid for this audience
    "Targeting Expression": "purchases=(exact-product lookback=30)",  // Customize targeting
  },
];

const CONTEXTUAL_TARGETING_TEMPLATE: Partial<SponsoredDisplayRow>[] = [
  {
    Product: "Sponsored Display",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Contextual-Campaign-2025",
    "Campaign Name": "Epic Global - Category Targeting",
    "Start Date": "20250120",  // Change to your desired start date (YYYYMMDD format)
    State: "enabled",
    Tactic: "T00020",  // DO NOT CHANGE - Required for contextual targeting
    "Budget Type": "daily",  // DO NOT CHANGE - Amazon only supports daily budgets
    Budget: "300",  // Change to your desired daily budget (no $ sign)
    "Cost Type": "CPC",  // CPC or vCPM
  },
  {
    Product: "Sponsored Display",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Contextual-Campaign-2025",
    "Ad Group Id": "Electronics-Category-AdGroup",
    "Ad Group Name": "Consumer Electronics Category",
    State: "enabled",
    "Bid Optimization": "Optimize for conversions",  // or "Optimize for page visits"
    "Ad Group Default Bid": "1.50",  // Change to your default bid
  },
  {
    Product: "Sponsored Display",
    Entity: "Product ad",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Contextual-Campaign-2025",
    "Ad Group Id": "Electronics-Category-AdGroup",
    State: "enabled",
    SKU: "SAMSQ65-4K",  // Change to your actual SKU
  },
  {
    Product: "Sponsored Display",
    Entity: "Contextual targeting",
    Operation: "Create",
    "Campaign Id": "Epic-Global-Contextual-Campaign-2025",
    "Ad Group Id": "Electronics-Category-AdGroup",
    State: "enabled",
    Bid: "1.25",  // Change to your desired bid
    "Targeting Expression": 'category="5524098011" price<799.99 rating>4',  // Customize your targeting
  },
];

const VCPM_TEMPLATE: Partial<SponsoredDisplayRow>[] = [
  {
    Product: "Sponsored Display",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "Epic-Global-vCPM-Campaign-2025",
    "Campaign Name": "Epic Global - Brand Awareness (vCPM)",
    "Start Date": "20250120",  // Change to your desired start date (YYYYMMDD format)
    State: "enabled",
    Tactic: "T00030",  // DO NOT CHANGE - Required for vCPM
    "Budget Type": "daily",  // DO NOT CHANGE - Amazon only supports daily budgets
    Budget: "1000",  // Change to your desired daily budget (no $ sign)
    "Cost Type": "vCPM",  // DO NOT CHANGE - This template is specifically for vCPM
  },
  {
    Product: "Sponsored Display",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "Epic-Global-vCPM-Campaign-2025",
    "Ad Group Id": "Brand-Awareness-AdGroup",
    "Ad Group Name": "Brand Awareness - High Visibility",
    State: "enabled",
    "Bid Optimization": "Optimize for viewable impressions",  // DO NOT CHANGE for vCPM
    "Ad Group Default Bid": "8.00",  // vCPM bids are typically higher (per 1000 impressions)
  },
  {
    Product: "Sponsored Display",
    Entity: "Product ad",
    Operation: "Create",
    "Campaign Id": "Epic-Global-vCPM-Campaign-2025",
    "Ad Group Id": "Brand-Awareness-AdGroup",
    State: "enabled",
    SKU: "SAMSQ65-4K",  // Change to your actual SKU
  },
  {
    Product: "Sponsored Display",
    Entity: "Audience targeting",
    Operation: "Create",
    "Campaign Id": "Epic-Global-vCPM-Campaign-2025",
    "Ad Group Id": "Brand-Awareness-AdGroup",
    State: "enabled",
    Bid: "5.00",  // vCPM bid per 1000 viewable impressions
    "Targeting Expression": "views=(similar-product lookback=30)",  // Customize targeting
  },
];

export default function BulkSponsoredDisplayManager({ onBack, onApplyChanges }: BulkSponsoredDisplayManagerProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "preview" | "documentation">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<SponsoredDisplayRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDownloadTemplate = (templateType: 'audience' | 'contextual' | 'vcpm') => {
    let template: Partial<SponsoredDisplayRow>[];
    let filename: string;

    switch (templateType) {
      case 'audience':
        template = AUDIENCE_TARGETING_TEMPLATE;
        filename = 'sponsored_display_audience_template.csv';
        break;
      case 'contextual':
        template = CONTEXTUAL_TARGETING_TEMPLATE;
        filename = 'sponsored_display_contextual_template.csv';
        break;
      case 'vcpm':
        template = VCPM_TEMPLATE;
        filename = 'sponsored_display_vcpm_template.csv';
        break;
    }

    const headers = [
      "Product", "Entity", "Operation", "Campaign Id", "Ad Group Id", "Campaign Name",
      "Ad Group Name", "Start Date", "End Date", "State", "Tactic", "Budget Type",
      "Budget", "Cost Type", "Bid Optimization", "SKU", "ASIN", "Ad Group Default Bid",
      "Bid", "Targeting Expression", "Ad Id", "Targeting Id"
    ];

    const rows = template.map(row => 
      headers.map(header => {
        const value = row[header as keyof SponsoredDisplayRow];
        // Escape quotes and wrap in quotes if contains comma or quote
        if (value && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(`Template downloaded: ${filename}`);
  };

  const parseCSV = (text: string): SponsoredDisplayRow[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    const data: SponsoredDisplayRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values: string[] = [];
      let currentValue = '';
      let insideQuotes = false;

      for (let char of lines[i]) {
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());

      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      data.push(row as SponsoredDisplayRow);
    }

    return data;
  };

  const validateData = (data: SponsoredDisplayRow[]): ValidationError[] => {
    const errors: ValidationError[] = [];
    const campaigns = new Map<string, { tactic: string; costType: string }>();

    data.forEach((row, index) => {
      const rowNum = index + 2; // +2 because row 1 is headers and we're 0-indexed

      // Validate Product field
      if (row.Product !== "Sponsored Display") {
        errors.push({
          row: rowNum,
          field: "Product",
          message: `Must be "Sponsored Display" (found: "${row.Product}")`,
          severity: 'error'
        });
      }

      // Validate Entity field
      const validEntities = [
        "Campaign", 
        "Ad group", 
        "Product ad",
        "Audience targeting",
        "Contextual targeting",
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
            message: "Start Date must be in yyyyMMdd format (e.g., 20250118)",
            severity: 'error'
          });
        }

        // Validate State
        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
            severity: 'error'
          });
        }

        // Validate Tactic
        if (!["T00030", "T00020"].includes(row.Tactic)) {
          errors.push({
            row: rowNum,
            field: "Tactic",
            message: "Tactic must be T00030 (audience) or T00020 (contextual)",
            severity: 'error'
          });
        }

        // Validate Budget Type
        if (row["Budget Type"] !== "daily") {
          errors.push({
            row: rowNum,
            field: "Budget Type",
            message: "Budget Type must be daily",
            severity: 'error'
          });
        }

        // Validate Budget
        if (!row.Budget || isNaN(parseFloat(row.Budget)) || /[$,]/.test(row.Budget)) {
          errors.push({
            row: rowNum,
            field: "Budget",
            message: "Budget must be a number without $ or commas (e.g., 100)",
            severity: 'error'
          });
        }

        // Validate Cost Type
        if (!["CPC", "vCPM"].includes(row["Cost Type"])) {
          errors.push({
            row: rowNum,
            field: "Cost Type",
            message: "Cost Type must be CPC or vCPM",
            severity: 'error'
          });
        }

        // Store campaign info for child entity validation
        campaigns.set(row["Campaign Id"], {
          tactic: row.Tactic,
          costType: row["Cost Type"]
        });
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

        if (!row["Ad Group Id"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Id",
            message: "Ad Group Id is required for new ad groups",
            severity: 'error'
          });
        }

        if (!row["Ad Group Name"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Name",
            message: "Ad Group Name is required",
            severity: 'error'
          });
        }

        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
            severity: 'error'
          });
        }

        // Validate Bid Optimization
        const validBidOpts = [
          "Optimize for page visits",
          "Optimize for conversions",
          "Optimize for viewable impressions"
        ];
        if (row["Bid Optimization"] && !validBidOpts.includes(row["Bid Optimization"])) {
          errors.push({
            row: rowNum,
            field: "Bid Optimization",
            message: `Bid Optimization must be one of: ${validBidOpts.join(', ')}`,
            severity: 'error'
          });
        }

        // Validate alignment between Bid Optimization and Cost Type
        const campaignInfo = campaigns.get(row["Campaign Id"]);
        if (campaignInfo) {
          const isVCPM = row["Bid Optimization"] === "Optimize for viewable impressions";
          if (isVCPM && campaignInfo.costType !== "vCPM") {
            errors.push({
              row: rowNum,
              field: "Bid Optimization",
              message: "Campaign Cost Type must be vCPM when using 'Optimize for viewable impressions'",
              severity: 'error'
            });
          } else if (!isVCPM && campaignInfo.costType === "vCPM") {
            errors.push({
              row: rowNum,
              field: "Bid Optimization",
              message: "Bid Optimization must be 'Optimize for viewable impressions' when Cost Type is vCPM",
              severity: 'error'
            });
          }
        }

        // Validate Ad Group Default Bid if provided
        if (row["Ad Group Default Bid"] && isNaN(parseFloat(row["Ad Group Default Bid"]))) {
          errors.push({
            row: rowNum,
            field: "Ad Group Default Bid",
            message: "Ad Group Default Bid must be a valid number (e.g., 1 or 0.75)",
            severity: 'error'
          });
        }
      }

      // Validate Product ad entity
      if (row.Entity === "Product ad") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group Id"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Id",
            message: "Ad Group Id is required",
            severity: 'error'
          });
        }

        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
            severity: 'error'
          });
        }

        // Either SKU or ASIN must be provided, not both
        if (!row.SKU && !row.ASIN) {
          errors.push({
            row: rowNum,
            field: "SKU/ASIN",
            message: "Either SKU (for sellers) or ASIN (for vendors) is required",
            severity: 'error'
          });
        }

        if (row.SKU && row.ASIN) {
          errors.push({
            row: rowNum,
            field: "SKU/ASIN",
            message: "Provide either SKU or ASIN, not both",
            severity: 'warning'
          });
        }
      }

      // Validate Audience targeting entity
      if (row.Entity === "Audience targeting") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group Id"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Id",
            message: "Ad Group Id is required",
            severity: 'error'
          });
        }

        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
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
        } else {
          const decimalPlaces = (row.Bid.split('.')[1] || '').length;
          if (decimalPlaces > 2) {
            errors.push({
              row: rowNum,
              field: "Bid",
              message: "Bid has maximum 2 decimal places (will be rounded)",
              severity: 'warning'
            });
          }
        }

        if (!row["Targeting Expression"]) {
          errors.push({
            row: rowNum,
            field: "Targeting Expression",
            message: "Targeting Expression is required (e.g., purchases=(exact-product lookback=30))",
            severity: 'error'
          });
        }

        // Verify campaign has audience tactic
        const campaignInfo = campaigns.get(row["Campaign Id"]);
        if (campaignInfo && campaignInfo.tactic !== "T00030") {
          errors.push({
            row: rowNum,
            field: "Entity",
            message: "Audience targeting requires campaign Tactic to be T00030",
            severity: 'error'
          });
        }
      }

      // Validate Contextual targeting entity
      if (row.Entity === "Contextual targeting") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group Id"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Id",
            message: "Ad Group Id is required",
            severity: 'error'
          });
        }

        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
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

        if (!row["Targeting Expression"]) {
          errors.push({
            row: rowNum,
            field: "Targeting Expression",
            message: "Targeting Expression is required (e.g., category=\"5524098011\" or similar-product)",
            severity: 'error'
          });
        }

        // Verify campaign has contextual tactic
        const campaignInfo = campaigns.get(row["Campaign Id"]);
        if (campaignInfo && campaignInfo.tactic !== "T00020") {
          errors.push({
            row: rowNum,
            field: "Entity",
            message: "Contextual targeting requires campaign Tactic to be T00020",
            severity: 'error'
          });
        }
      }

      // Validate Negative product targeting entity
      if (row.Entity === "Negative product targeting") {
        if (!row["Campaign Id"]) {
          errors.push({
            row: rowNum,
            field: "Campaign Id",
            message: "Campaign Id is required",
            severity: 'error'
          });
        }

        if (!row["Ad Group Id"]) {
          errors.push({
            row: rowNum,
            field: "Ad Group Id",
            message: "Ad Group Id is required",
            severity: 'error'
          });
        }

        if (!["enabled", "paused", "Enabled", "Paused"].includes(row.State)) {
          errors.push({
            row: rowNum,
            field: "State",
            message: "State must be enabled or paused",
            severity: 'error'
          });
        }

        if (!row["Targeting Expression"]) {
          errors.push({
            row: rowNum,
            field: "Targeting Expression",
            message: "Targeting Expression is required (e.g., asin=\"B09LYCN35V\" or brand=\"ABCDE\")",
            severity: 'error'
          });
        }
      }
    });

    return errors;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (!uploadedFile) return;

    if (!uploadedFile.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setFile(uploadedFile);
    setIsProcessing(true);
    setUploadProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        setUploadProgress(30);
        
        const data = parseCSV(text);
        setUploadProgress(60);
        
        const errors = validateData(data);
        setUploadProgress(90);
        
        setParsedData(data);
        setValidationErrors(errors);
        setUploadProgress(100);
        
        if (errors.length === 0) {
          toast.success(`File parsed successfully! ${data.length} rows loaded.`);
          setActiveTab('preview');
        } else {
          const errorCount = errors.filter(e => e.severity === 'error').length;
          const warningCount = errors.filter(e => e.severity === 'warning').length;
          toast.warning(`File parsed with ${errorCount} errors and ${warningCount} warnings`);
          setActiveTab('preview');
        }
        
        setIsProcessing(false);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        toast.error('Failed to parse CSV file');
        setIsProcessing(false);
      }
    };
    
    reader.readAsText(uploadedFile);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setParsedData([]);
    setValidationErrors([]);
    setUploadProgress(0);
    toast.info('File removed');
  };

  const handleApplyChanges = () => {
    if (validationErrors.filter(e => e.severity === 'error').length > 0) {
      toast.error('Please fix all errors before uploading');
      return;
    }

    toast.success('Uploading to Amazon Advertising...');
    
    // Simulate upload
    setTimeout(() => {
      toast.success(`Successfully uploaded ${parsedData.length} campaign entities to Amazon`);
      if (onApplyChanges) {
        onApplyChanges(parsedData);
      }
    }, 2000);
  };

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center gap-4 px-6 py-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Advertising
          </Button>
          <div className="flex-1">
            <h1>Sponsored Display - Bulk Campaign Upload</h1>
            <p className="text-sm text-muted-foreground">
              Create and manage Sponsored Display campaigns using CSV bulksheets
            </p>
          </div>
          <Badge variant="outline" className="gap-1">
            <FileSpreadsheet className="h-3 w-3" />
            Sponsored Display
          </Badge>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="preview" disabled={!file}>
              <Eye className="h-4 w-4 mr-2" />
              Preview ({parsedData.length})
            </TabsTrigger>
            <TabsTrigger value="documentation">
              <FileText className="h-4 w-4 mr-2" />
              Documentation
            </TabsTrigger>
          </TabsList>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Download Template</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Choose a template based on your targeting strategy. Each template includes the required entity structure.
                </p>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="border-2">
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                          <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="text-sm">Audience Targeting</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Remarketing based on views, purchases, or similar products
                          </p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => handleDownloadTemplate('audience')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-2">
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                          <Target className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <h3 className="text-sm">Contextual Targeting</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Target by categories, ASINs, or similar products
                          </p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => handleDownloadTemplate('contextual')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-2">
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                          <ShoppingCart className="h-6 w-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <h3 className="text-sm">vCPM Bidding</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Optimize for viewable impressions with audience targeting
                          </p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => handleDownloadTemplate('vcpm')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upload Bulksheet File</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <Label htmlFor="csv-upload" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <span className="text-sm">
                        Click to upload or drag and drop
                      </span>
                      <span className="text-xs text-muted-foreground">
                        CSV files only
                      </span>
                    </div>
                  </Label>
                </div>

                {isProcessing && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Processing file...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}

                {file && !isProcessing && (
                  <Alert>
                    <FileSpreadsheet className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">
                          {file.name} ({parsedData.length} rows)
                        </span>
                        <Button variant="ghost" size="sm" onClick={handleRemoveFile}>
                          Remove
                        </Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6 mt-6">
            {/* Validation Summary */}
            {validationErrors.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    Validation Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex gap-4">
                      {errorCount > 0 && (
                        <Badge variant="destructive" className="gap-1">
                          <XCircle className="h-3 w-3" />
                          {errorCount} Errors
                        </Badge>
                      )}
                      {warningCount > 0 && (
                        <Badge variant="secondary" className="gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {warningCount} Warnings
                        </Badge>
                      )}
                    </div>
                    <ScrollArea className="h-64 border rounded-md p-4">
                      <div className="space-y-2">
                        {validationErrors.map((error, idx) => (
                          <div 
                            key={idx}
                            className={`p-2 rounded text-sm ${
                              error.severity === 'error' 
                                ? 'bg-destructive/10 text-destructive' 
                                : 'bg-secondary'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {error.severity === 'error' ? (
                                <XCircle className="h-4 w-4 mt-0.5" />
                              ) : (
                                <AlertCircle className="h-4 w-4 mt-0.5" />
                              )}
                              <div>
                                <div>
                                  <strong>Row {error.row}</strong> - {error.field}
                                </div>
                                <div className="text-xs mt-1">{error.message}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Data Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Campaign Preview
                  {errorCount === 0 && (
                    <Badge variant="default" className="gap-1 ml-2">
                      <CheckCircle2 className="h-3 w-3" />
                      Ready to Upload
                    </Badge>
                  )}
                </CardTitle>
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
                                row.State === "enabled" || row.State === "Enabled"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {row.State}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[250px] truncate text-sm text-muted-foreground">
                            {row.Entity === "Campaign" && `${row["Cost Type"]} - ${row.Tactic === "T00030" ? "Audience" : "Contextual"}`}
                            {row.Entity === "Ad group" && row["Bid Optimization"]}
                            {row.Entity === "Product ad" && (row.SKU || row.ASIN)}
                            {(row.Entity === "Audience targeting" || row.Entity === "Contextual targeting") && row["Targeting Expression"]}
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
                <CardTitle>Sponsored Display Bulk Upload Guide</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none space-y-6">
                <div>
                  <h3>Overview</h3>
                  <p>
                    Create Sponsored Display campaigns at scale using CSV bulksheets. Sponsored Display allows you to
                    reach audiences both on and off Amazon through audience-based or contextual targeting.
                  </p>
                </div>

                <Separator />

                <div>
                  <h3>Campaign Structure</h3>
                  <p>Each Sponsored Display campaign requires the following hierarchy (each as a separate row):</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li><strong>Campaign</strong> - Top-level entity with budget, tactic, and cost type</li>
                    <li><strong>Ad group</strong> - Contains bid optimization strategy and default bid</li>
                    <li><strong>Product ad</strong> - The products to advertise (SKU or ASIN)</li>
                    <li><strong>Targeting</strong> - Choose either:
                      <ul className="list-disc list-inside ml-6">
                        <li><strong>Audience targeting</strong> (Tactic T00030) - Remarketing based on views/purchases</li>
                        <li><strong>Contextual targeting</strong> (Tactic T00020) - Target by category/ASIN/similar products</li>
                      </ul>
                    </li>
                    <li><strong>Negative product targeting (Optional)</strong> - Exclude specific brands or ASINs</li>
                  </ol>
                </div>

                <Separator />

                <div>
                  <h3>Required Fields by Entity</h3>
                  
                  <h4 className="mt-4">1. Campaign Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Product:</strong> Must be "Sponsored Display"</li>
                    <li><strong>Entity:</strong> Campaign</li>
                    <li><strong>Operation:</strong> Create, Update, or Archive</li>
                    <li><strong>Campaign Id:</strong> Text-based name for new campaigns (becomes unique ID after upload)</li>
                    <li><strong>Campaign Name:</strong> Same as Campaign Id</li>
                    <li><strong>Start Date:</strong> Format yyyyMMdd (e.g., 20250118). Optional - defaults to today</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>Tactic:</strong> T00030 (audience targeting) or T00020 (contextual targeting)</li>
                    <li><strong>Budget Type:</strong> daily</li>
                    <li><strong>Budget:</strong> Number without symbols (e.g., 100)</li>
                    <li><strong>Cost Type:</strong> CPC or vCPM (must align with Bid Optimization in ad group)</li>
                  </ul>

                  <h4 className="mt-4">2. Ad Group Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Ad group</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group Id:</strong> Text-based name for new ad groups (becomes unique ID after upload)</li>
                    <li><strong>Ad Group Name:</strong> Same as Ad Group Id</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>Bid Optimization:</strong> Choose one:
                      <ul className="list-disc list-inside ml-6 text-sm mt-1">
                        <li>Optimize for page visits (requires Cost Type = CPC)</li>
                        <li>Optimize for conversions (requires Cost Type = CPC)</li>
                        <li>Optimize for viewable impressions (requires Cost Type = vCPM)</li>
                      </ul>
                    </li>
                    <li><strong>Ad Group Default Bid:</strong> Optional CPC or vCPM bid amount (e.g., 1 or 0.75)</li>
                  </ul>

                  <h4 className="mt-4">3. Product Ad Entity</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Product ad</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group Id:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>SKU:</strong> For sellers - your product SKU</li>
                    <li><strong>ASIN:</strong> For vendors - your product ASIN</li>
                    <li className="text-muted-foreground">Note: Provide either SKU or ASIN, not both</li>
                  </ul>

                  <h4 className="mt-4">4a. Audience Targeting Entity (for Tactic T00030)</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Audience targeting</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group Id:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>Bid:</strong> CPC or vCPM amount (max 2 decimal places)</li>
                    <li><strong>Targeting Expression:</strong> Examples:
                      <ul className="list-disc list-inside ml-6 text-sm mt-1">
                        <li>views=(category="2748212011" price=10-50 lookback=30)</li>
                        <li>views=(similar-product lookback=30)</li>
                        <li>purchases=(related-product lookback=30)</li>
                        <li>purchases=(exact-product lookback=30)</li>
                        <li>audience="360733347960105375"</li>
                      </ul>
                    </li>
                  </ul>

                  <h4 className="mt-4">4b. Contextual Targeting Entity (for Tactic T00020)</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Contextual targeting</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group Id:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>Bid:</strong> CPC amount (max 2 decimal places)</li>
                    <li><strong>Targeting Expression:</strong> Examples:
                      <ul className="list-disc list-inside ml-6 text-sm mt-1">
                        <li>category="5524098011" price&lt;49.99 rating&gt;3</li>
                        <li>category="5524098011" prime-shipping-eligible="true"</li>
                        <li>asin="A000000000000"</li>
                        <li>similar-product</li>
                      </ul>
                    </li>
                  </ul>

                  <h4 className="mt-4">5. Negative Product Targeting (Optional)</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Entity:</strong> Negative product targeting</li>
                    <li><strong>Campaign Id:</strong> Must match parent campaign</li>
                    <li><strong>Ad Group Id:</strong> Must match parent ad group</li>
                    <li><strong>State:</strong> enabled or paused</li>
                    <li><strong>Targeting Expression:</strong> Examples:
                      <ul className="list-disc list-inside ml-6 text-sm mt-1">
                        <li>asin="B09LYCN35V"</li>
                        <li>brand="ABCDE"</li>
                      </ul>
                    </li>
                  </ul>
                </div>

                <Separator />

                <div>
                  <h3>Cost Type and Bid Optimization Alignment</h3>
                  <p className="text-sm">
                    The Campaign Cost Type and Ad Group Bid Optimization must be aligned:
                  </p>
                  <div className="bg-muted p-3 rounded text-xs space-y-2 mt-2">
                    <div><strong>CPC Campaigns:</strong></div>
                    <ul className="list-disc list-inside ml-4">
                      <li>Optimize for page visits</li>
                      <li>Optimize for conversions</li>
                    </ul>
                    <div className="mt-2"><strong>vCPM Campaigns:</strong></div>
                    <ul className="list-disc list-inside ml-4">
                      <li>Optimize for viewable impressions</li>
                    </ul>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3>Important Notes</h3>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Do not edit or alter column headers - this will cause upload to fail</li>
                        <li>Campaign Id and Ad Group Id become unique identifiers after upload</li>
                        <li>You cannot use both audience and contextual targeting in the same campaign</li>
                        <li>Budget values should not include $ or commas (e.g., 100 not $100.00)</li>
                        <li>Bids have a 2 decimal place maximum and will be automatically rounded</li>
                        <li>Start dates format: yyyyMMdd (e.g., 20250118). Leave blank for today</li>
                        <li>Each entity (Campaign, Ad group, Product ad, Targeting) must be on a separate row</li>
                        <li>Fields marked with * cannot be updated after campaign creation</li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Example Workflow: Creating an Audience Targeting Campaign</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    <li><strong>Download template:</strong> Choose Audience Targeting template</li>
                    <li><strong>Row 1 - Campaign entity:</strong> Set Tactic=T00030, Cost Type=CPC, Budget, etc.</li>
                    <li><strong>Row 2 - Ad group entity:</strong> Set Bid Optimization="Optimize for page visits"</li>
                    <li><strong>Row 3 - Product ad entity:</strong> Add your SKU (sellers) or ASIN (vendors)</li>
                    <li><strong>Row 4+ - Audience targeting:</strong> Add targeting expressions (one per row)</li>
                    <li><strong>Optional:</strong> Add negative product targeting rows to exclude brands/ASINs</li>
                    <li><strong>Upload CSV:</strong> Review validation results and fix any errors</li>
                    <li><strong>Submit:</strong> Upload to Amazon Advertising</li>
                  </ol>
                  
                  <Alert className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <strong>Tip:</strong> To find category IDs and targeting expression formats, download existing
                      campaign data from Amazon Bulk Operations and check the "Resolved targeting expression" column
                      to see the IDs corresponding to your targeting criteria.
                    </AlertDescription>
                  </Alert>
                </div>

                <Separator />

                <div>
                  <h3>Getting Targeting Expression IDs</h3>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      <p className="mb-2">To find category IDs and audience IDs for targeting expressions:</p>
                      <ol className="list-decimal list-inside space-y-1">
                        <li>Go to Amazon Advertising Console → Bulk operations</li>
                        <li>Download existing Sponsored Display campaign data</li>
                        <li>Check the "Resolved targeting expression (read only)" column for human-readable values</li>
                        <li>Find the corresponding ID in the "Targeting expression" column in the same row</li>
                        <li>Use these IDs when creating new campaigns with similar targeting</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
