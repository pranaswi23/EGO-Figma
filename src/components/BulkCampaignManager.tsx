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
} from "lucide-react";

interface BulkCampaignManagerProps {
  onBack: () => void;
  onApplyChanges?: (campaigns: any[]) => void;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

interface BulkSheetRow {
  Product: string;
  Entity: string;
  Operation: string;
  "Campaign Id": string;
  "Ad Group Id": string;
  "Portfolio Id": string;
  "Ad Id": string;
  "Keyword Id": string;
  "Product Targeting Id": string;
  "Campaign Name": string;
  "Ad Group Name": string;
  "Start Date": string;
  "End Date": string;
  "Targeting Type": string;
  State: string;
  "Daily Budget": string;
  sku: string;
  asin: string;
  "Ad Group Default Bid": string;
  Bid: string;
  "Keyword Text": string;
  "Match Type": string;
  "Bidding Strategy": string;
  Placement: string;
  Percentage: string;
  "Product Targeting Expression": string;
}

const BULK_SHEET_TEMPLATE: Partial<BulkSheetRow>[] = [
  {
    Product: "Sponsored Products",
    Entity: "Campaign",
    Operation: "Create",
    "Campaign Id": "My Campaign 2024",
    "Campaign Name": "My Campaign 2024",
    "Start Date": "20241017",
    "Targeting Type": "Manual",
    State: "Enabled",
    "Daily Budget": "100",
    "Bidding Strategy": "Fixed bid",
  },
  {
    Product: "Sponsored Products",
    Entity: "Ad group",
    Operation: "Create",
    "Campaign Id": "My Campaign 2024",
    "Ad Group Id": "Ad Group 1",
    "Ad Group Name": "Ad Group 1",
    State: "Enabled",
    "Ad Group Default Bid": "0.75",
  },
  {
    Product: "Sponsored Products",
    Entity: "Product ad",
    Operation: "Create",
    "Campaign Id": "My Campaign 2024",
    "Ad Group Id": "Ad Group 1",
    State: "Enabled",
    sku: "YOUR-SKU-HERE",
  },
  {
    Product: "Sponsored Products",
    Entity: "Keyword",
    Operation: "Create",
    "Campaign Id": "My Campaign 2024",
    "Ad Group Id": "Ad Group 1",
    State: "Enabled",
    Bid: "1.00",
    "Keyword Text": "example keyword",
    "Match Type": "exact",
  },
];

export default function BulkCampaignManager({ onBack, onApplyChanges }: BulkCampaignManagerProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "validate" | "preview">("upload");
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<BulkSheetRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDownloadTemplate = () => {
    // Convert template to CSV
    const headers = [
      "Product", "Entity", "Operation", "Campaign Id", "Ad Group Id", "Portfolio Id",
      "Ad Id", "Keyword Id", "Product Targeting Id", "Campaign Name", "Ad Group Name",
      "Start Date", "End Date", "Targeting Type", "State", "Daily Budget", "sku", "asin",
      "Ad Group Default Bid", "Bid", "Keyword Text", "Match Type", "Bidding Strategy",
      "Placement", "Percentage", "Product Targeting Expression"
    ];

    const rows = BULK_SHEET_TEMPLATE.map(row => {
      return headers.map(header => {
        const value = row[header as keyof BulkSheetRow] || '';
        // Escape values that contain commas or quotes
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
    link.download = 'sponsored_products_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Template downloaded successfully", {
      description: "Use this template to create your bulk upload file"
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (!uploadedFile) return;

    if (!uploadedFile.name.endsWith('.csv') && !uploadedFile.name.endsWith('.tsv')) {
      toast.error("Invalid file type", {
        description: "Please upload a CSV or TSV file"
      });
      return;
    }

    setFile(uploadedFile);
    setIsProcessing(true);
    setUploadProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const delimiter = uploadedFile.name.endsWith('.tsv') ? '\t' : ',';
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          throw new Error("File must contain headers and at least one data row");
        }

        // Parse CSV/TSV
        const headers = parseCSVLine(lines[0], delimiter);
        const data: BulkSheetRow[] = [];

        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVLine(lines[i], delimiter);
          const row: any = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          data.push(row);
          setUploadProgress(Math.round((i / lines.length) * 100));
        }

        setParsedData(data);
        setUploadProgress(100);
        
        // Validate data
        const errors = validateBulkSheet(data);
        setValidationErrors(errors);

        if (errors.filter(e => e.severity === 'error').length === 0) {
          setActiveTab("preview");
          toast.success("File uploaded successfully", {
            description: `${data.length} rows parsed. Ready for review.`
          });
        } else {
          setActiveTab("validate");
          toast.warning("Validation errors found", {
            description: `${errors.filter(e => e.severity === 'error').length} errors need to be fixed`
          });
        }
      } catch (error: any) {
        toast.error("Failed to parse file", {
          description: error.message
        });
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsText(uploadedFile);
  };

  const parseCSVLine = (line: string, delimiter: string): string[] => {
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
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  };

  const validateBulkSheet = (data: BulkSheetRow[]): ValidationError[] => {
    const errors: ValidationError[] = [];
    const campaignIds = new Set<string>();

    data.forEach((row, index) => {
      const rowNum = index + 2; // +2 for header row and 0-based index

      // Validate Product field
      if (row.Product !== "Sponsored Products") {
        errors.push({
          row: rowNum,
          field: "Product",
          message: "Must be 'Sponsored Products'",
          severity: 'error'
        });
      }

      // Validate Entity field
      const validEntities = ["Campaign", "Bidding adjustment", "Ad group", "Product ad", "Keyword", "Product targeting", "Campaign negative keyword", "Negative keyword", "Negative product targeting"];
      if (!validEntities.includes(row.Entity)) {
        errors.push({
          row: rowNum,
          field: "Entity",
          message: `Invalid entity type. Must be one of: ${validEntities.join(', ')}`,
          severity: 'error'
        });
      }

      // Validate Operation field
      const validOperations = ["Create", "Update", "Archive"];
      if (!validOperations.includes(row.Operation)) {
        errors.push({
          row: rowNum,
          field: "Operation",
          message: "Must be 'Create', 'Update', or 'Archive'",
          severity: 'error'
        });
      }

      // Entity-specific validation
      if (row.Entity === "Campaign") {
        if (!row["Campaign Id"]) {
          errors.push({ row: rowNum, field: "Campaign Id", message: "Required for Campaign entity", severity: 'error' });
        } else {
          campaignIds.add(row["Campaign Id"]);
        }
        if (!row["Campaign Name"]) {
          errors.push({ row: rowNum, field: "Campaign Name", message: "Required for Campaign entity", severity: 'error' });
        }
        if (!row["Targeting Type"] || !["Auto", "Manual"].includes(row["Targeting Type"])) {
          errors.push({ row: rowNum, field: "Targeting Type", message: "Must be 'Auto' or 'Manual'", severity: 'error' });
        }
        if (!row.State || !["Enabled", "Paused"].includes(row.State)) {
          errors.push({ row: rowNum, field: "State", message: "Must be 'Enabled' or 'Paused'", severity: 'error' });
        }
        if (!row["Daily Budget"] || isNaN(parseFloat(row["Daily Budget"]))) {
          errors.push({ row: rowNum, field: "Daily Budget", message: "Must be a valid number", severity: 'error' });
        }
        if (row["Start Date"]) {
          const dateRegex = /^\d{8}$/;
          if (!dateRegex.test(row["Start Date"])) {
            errors.push({ row: rowNum, field: "Start Date", message: "Must be in format yyyyMMdd (e.g., 20240401)", severity: 'error' });
          }
        }
      }

      if (row.Entity === "Ad group") {
        if (!row["Campaign Id"]) {
          errors.push({ row: rowNum, field: "Campaign Id", message: "Required for Ad group entity", severity: 'error' });
        }
        if (!row["Ad Group Id"]) {
          errors.push({ row: rowNum, field: "Ad Group Id", message: "Required for Ad group entity", severity: 'error' });
        }
        if (!row["Ad Group Name"]) {
          errors.push({ row: rowNum, field: "Ad Group Name", message: "Required for Ad group entity", severity: 'error' });
        }
        if (!row.State || !["Enabled", "Paused"].includes(row.State)) {
          errors.push({ row: rowNum, field: "State", message: "Must be 'Enabled' or 'Paused'", severity: 'error' });
        }
        if (!row["Ad Group Default Bid"] || isNaN(parseFloat(row["Ad Group Default Bid"]))) {
          errors.push({ row: rowNum, field: "Ad Group Default Bid", message: "Must be a valid number", severity: 'error' });
        }
      }

      if (row.Entity === "Product ad") {
        if (!row["Campaign Id"]) {
          errors.push({ row: rowNum, field: "Campaign Id", message: "Required for Product ad entity", severity: 'error' });
        }
        if (!row["Ad Group Id"]) {
          errors.push({ row: rowNum, field: "Ad Group Id", message: "Required for Product ad entity", severity: 'error' });
        }
        if (!row.sku && !row.asin) {
          errors.push({ row: rowNum, field: "sku/asin", message: "Either sku or asin is required", severity: 'error' });
        }
        if (!row.State || !["Enabled", "Paused"].includes(row.State)) {
          errors.push({ row: rowNum, field: "State", message: "Must be 'Enabled' or 'Paused'", severity: 'error' });
        }
      }

      if (row.Entity === "Keyword") {
        if (!row["Campaign Id"]) {
          errors.push({ row: rowNum, field: "Campaign Id", message: "Required for Keyword entity", severity: 'error' });
        }
        if (!row["Ad Group Id"]) {
          errors.push({ row: rowNum, field: "Ad Group Id", message: "Required for Keyword entity", severity: 'error' });
        }
        if (!row["Keyword Text"]) {
          errors.push({ row: rowNum, field: "Keyword Text", message: "Required for Keyword entity", severity: 'error' });
        }
        if (!row["Match Type"] || !["exact", "broad", "phrase"].includes(row["Match Type"])) {
          errors.push({ row: rowNum, field: "Match Type", message: "Must be 'exact', 'broad', or 'phrase'", severity: 'error' });
        }
        if (!row.State || !["Enabled", "Paused"].includes(row.State)) {
          errors.push({ row: rowNum, field: "State", message: "Must be 'Enabled' or 'Paused'", severity: 'error' });
        }
      }

      if (row.Entity === "Product targeting") {
        if (!row["Campaign Id"]) {
          errors.push({ row: rowNum, field: "Campaign Id", message: "Required for Product targeting entity", severity: 'error' });
        }
        if (!row["Ad Group Id"]) {
          errors.push({ row: rowNum, field: "Ad Group Id", message: "Required for Product targeting entity", severity: 'error' });
        }
        if (!row["Product Targeting Expression"]) {
          errors.push({ row: rowNum, field: "Product Targeting Expression", message: "Required for Product targeting entity", severity: 'error' });
        }
        if (!row.State || !["Enabled", "Paused"].includes(row.State)) {
          errors.push({ row: rowNum, field: "State", message: "Must be 'Enabled' or 'Paused'", severity: 'error' });
        }
      }
    });

    return errors;
  };

  const handleApply = () => {
    if (onApplyChanges) {
      // Group rows by campaign
      const campaigns = groupByCampaign(parsedData);
      onApplyChanges(campaigns);
      toast.success("Campaigns imported successfully", {
        description: `${campaigns.length} campaign(s) processed`
      });
      onBack();
    }
  };

  const groupByCampaign = (data: BulkSheetRow[]) => {
    const campaignMap = new Map<string, any>();

    data.forEach(row => {
      const campaignId = row["Campaign Id"];
      
      if (row.Entity === "Campaign") {
        campaignMap.set(campaignId, {
          id: `cam-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          sku: '',
          productName: row["Campaign Name"],
          region: "US",
          marketplace: "Amazon",
          status: row.State.toLowerCase() as 'enabled' | 'paused',
          campaignType: 'Sponsored Products',
          targetingType: row["Targeting Type"],
          budget: parseFloat(row["Daily Budget"]),
          biddingStrategy: row["Bidding Strategy"],
          startDate: row["Start Date"],
          endDate: row["End Date"],
          keywords: [],
          adGroups: [],
          impressions: 0,
          clicks: 0,
          spend: 0,
          conversions: 0,
          revenue: 0,
          acos: 0,
        });
      }
    });

    // Add ad groups, products, keywords, etc.
    data.forEach(row => {
      const campaignId = row["Campaign Id"];
      const campaign = campaignMap.get(campaignId);
      
      if (!campaign) return;

      if (row.Entity === "Ad group") {
        if (!campaign.adGroups) campaign.adGroups = [];
        campaign.adGroups.push({
          id: row["Ad Group Id"],
          name: row["Ad Group Name"],
          defaultBid: parseFloat(row["Ad Group Default Bid"]),
          state: row.State,
        });
      }

      if (row.Entity === "Product ad") {
        campaign.sku = row.sku || row.asin;
      }

      if (row.Entity === "Keyword") {
        if (!campaign.keywords) campaign.keywords = [];
        campaign.keywords.push(row["Keyword Text"]);
      }
    });

    return Array.from(campaignMap.values());
  };

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl">Bulk Campaign Manager</h1>
              <p className="text-sm text-muted-foreground">
                Create and manage campaigns at scale using CSV bulksheets
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleDownloadTemplate}>
              <Download className="mr-2 h-4 w-4" />
              Download Template
            </Button>
          </div>
        </div>

      </div>

      {/* Tabs - Main Content Wrapper */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        {/* Tab List in Header */}
        <div className="px-4 border-b bg-background sticky top-[72px] z-10">
          <TabsList>
            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="validate" className="gap-2" disabled={parsedData.length === 0}>
              <FileText className="h-4 w-4" />
              Validation
              {errorCount > 0 && (
                <Badge variant="destructive" className="ml-1">{errorCount}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="preview" className="gap-2" disabled={parsedData.length === 0}>
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="p-6 max-w-7xl mx-auto space-y-6">
          <TabsContent value="upload" className="mt-0">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Bulksheet</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <FileSpreadsheet className="h-4 w-4" />
                <AlertDescription>
                  Upload a CSV or TSV file following the Amazon Sponsored Products bulksheet format.
                  Not sure how to get started? Download the template to see the required format.
                </AlertDescription>
              </Alert>

              <div className="border-2 border-dashed rounded-lg p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="rounded-full bg-accent p-6">
                    <Upload className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg mb-2">Upload Your Bulksheet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Drag and drop or click to browse
                    </p>
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                        <FileSpreadsheet className="h-4 w-4" />
                        Choose File
                      </div>
                      <Input
                        id="file-upload"
                        type="file"
                        accept=".csv,.tsv"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </Label>
                    {file && (
                      <p className="text-sm text-muted-foreground mt-4">
                        Selected: {file.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Processing file...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} />
                </div>
              )}

              {/* Instructions */}
              <div className="bg-accent rounded-lg p-4 space-y-3">
                <h4 className="font-medium">Bulksheet Format Requirements:</h4>
                <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
                  <li>First row must contain column headers</li>
                  <li>Each row represents one entity (Campaign, Ad Group, Product Ad, Keyword, etc.)</li>
                  <li>Campaign entities must be created before their child entities</li>
                  <li>Required fields vary by entity type (see template for examples)</li>
                  <li>Date format must be yyyyMMdd (e.g., 20241017)</li>
                  <li>State must be either "Enabled" or "Paused"</li>
                  <li>Targeting Type must be either "Auto" or "Manual"</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validate" className="mt-0">
          {/* Validation Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Validation Results</span>
                <div className="flex items-center gap-2">
                  {errorCount > 0 && (
                    <Badge variant="destructive" className="gap-1">
                      <XCircle className="h-3 w-3" />
                      {errorCount} Error{errorCount !== 1 ? 's' : ''}
                    </Badge>
                  )}
                  {warningCount > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {warningCount} Warning{warningCount !== 1 ? 's' : ''}
                    </Badge>
                  )}
                  {errorCount === 0 && warningCount === 0 && (
                    <Badge variant="default" className="gap-1 bg-green-600">
                      <CheckCircle2 className="h-3 w-3" />
                      All Valid
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {validationErrors.length > 0 ? (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[80px]">Row</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Field</TableHead>
                        <TableHead>Message</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {validationErrors.map((error, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Badge variant="outline">{error.row}</Badge>
                          </TableCell>
                          <TableCell>
                            {error.severity === 'error' ? (
                              <Badge variant="destructive" className="gap-1">
                                <XCircle className="h-3 w-3" />
                                Error
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Warning
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">{error.field}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {error.message}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              ) : (
                <div className="text-center py-12">
                  <div className="flex justify-center mb-4">
                    <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-6">
                      <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                  <h3 className="text-lg mb-2">All Validation Passed!</h3>
                  <p className="text-sm text-muted-foreground">
                    Your bulksheet is ready to be imported. Click "Preview" to review the changes.
                  </p>
                </div>
              )}

              {errorCount === 0 && (
                <div className="flex justify-end mt-4">
                  <Button onClick={() => setActiveTab("preview")}>
                    Continue to Preview
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="mt-0">
          {/* Preview Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Preview Changes</span>
                <Badge variant="outline">{parsedData.length} rows</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Review the data below before applying changes. This will create/update the specified campaigns and entities.
                </AlertDescription>
              </Alert>

              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Entity</TableHead>
                      <TableHead>Operation</TableHead>
                      <TableHead>Campaign</TableHead>
                      <TableHead>Ad Group</TableHead>
                      <TableHead>State</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="outline">{row.Entity}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={row.Operation === 'Create' ? 'default' : row.Operation === 'Archive' ? 'destructive' : 'secondary'}
                          >
                            {row.Operation}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{row["Campaign Id"] || '-'}</TableCell>
                        <TableCell>{row["Ad Group Id"] || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={row.State === 'Enabled' ? 'default' : 'secondary'}>
                            {row.State || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {row.Entity === 'Campaign' && `Budget: $${row["Daily Budget"]}`}
                          {row.Entity === 'Keyword' && `${row["Keyword Text"]} (${row["Match Type"]})`}
                          {row.Entity === 'Product ad' && `SKU: ${row.sku || row.asin}`}
                          {row.Entity === 'Ad group' && `Bid: $${row["Ad Group Default Bid"]}`}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>

              <div className="flex items-center justify-between pt-4 border-t">
                <Button variant="outline" onClick={() => {
                  setParsedData([]);
                  setValidationErrors([]);
                  setFile(null);
                  setActiveTab("upload");
                }}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Clear & Start Over
                </Button>
                <Button onClick={handleApply} disabled={errorCount > 0}>
                  <Play className="mr-2 h-4 w-4" />
                  Apply Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
