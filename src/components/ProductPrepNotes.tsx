import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { 
  ArrowLeft, Save, Copy, AlertTriangle, CheckCircle2,
  Package, Tag, Truck, Globe, FileText, Plus, Edit, Trash2, 
  Link as LinkIcon, Search, Filter
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface ProductPrepNotesProps {
  onBack: () => void;
  productSku?: string;
  onNavigate?: (page: string) => void;
}

interface PrepNote {
  region: string;
  marketplace: string;
  notes: {
    labeling: string;
    packaging: string;
    quality: string;
    compliance: string;
    shipping: string;
  };
  checklistItems: {
    id: string;
    label: string;
    checked: boolean;
    required: boolean;
  }[];
}

interface PrepTemplate {
  id: string;
  name: string;
  region: string;
  marketplace: string;
  notes: {
    labeling: string;
    packaging: string;
    quality: string;
    compliance: string;
    shipping: string;
  };
  checklistItems: {
    id: string;
    label: string;
    checked: boolean;
    required: boolean;
  }[];
}

interface ProductSKU {
  sku: string;
  productName: string;
  assignedTemplates: string[]; // template IDs
}

export default function ProductPrepNotes({ onBack, productSku, onNavigate }: ProductPrepNotesProps) {
  const [selectedRegion, setSelectedRegion] = useState("US");
  const [selectedMarketplace, setSelectedMarketplace] = useState("Amazon");
  const [activeMainTab, setActiveMainTab] = useState(productSku ? "current-product" : "templates");
  const [showCreateTemplateDialog, setShowCreateTemplateDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Mock templates
  const [templates, setTemplates] = useState<PrepTemplate[]>([
    {
      id: "template-1",
      name: "Amazon US FBA Standard",
      region: "US",
      marketplace: "Amazon",
      notes: {
        labeling: "• Apply FNSKU label on each unit\n• Cover existing barcodes completely\n• Ensure label is scannable and not wrinkled",
        packaging: "• Poly bag required for units (suffocation warning if >5mil)\n• Box must be sturdy with 6 sides intact\n• Maximum weight: 50 lbs per box",
        quality: "• Inspect for damage before shipping\n• Test all electronic functions\n• Ensure remote and accessories included",
        compliance: "• FCC compliant - certification on file\n• Energy Star certified\n• CA Prop 65 warning label required",
        shipping: "• Ship to FBA warehouse: PHX6\n• Pallet shipments only for >150 units\n• Fragile stickers required on all sides"
      },
      checklistItems: [
        { id: "1", label: "FNSKU labels applied", checked: false, required: true },
        { id: "2", label: "Poly bag with warning", checked: false, required: true },
        { id: "3", label: "Box weight verified (<50 lbs)", checked: false, required: true },
        { id: "4", label: "Quality inspection complete", checked: false, required: true },
      ]
    },
    {
      id: "template-2",
      name: "Walmart WFS Standard",
      region: "US",
      marketplace: "Walmart",
      notes: {
        labeling: "• Use Walmart WFS labels\n• GS1 barcode must be visible\n• Item number on outside of carton",
        packaging: "• Standard shipping box (200# test)\n• Maximum 30 lbs per carton for WFS\n• Clear shipping labels",
        quality: "• Must pass Walmart quality standards\n• No cosmetic damage\n• Original manufacturer packaging preferred",
        compliance: "• CPSC certified if applicable\n• Walmart supplier compliance required\n• COO labeling mandatory",
        shipping: "• Ship to nearest WFS facility\n• Appointment required for delivery\n• ASN must be submitted 24hrs prior"
      },
      checklistItems: [
        { id: "1", label: "WFS labels applied", checked: false, required: true },
        { id: "2", label: "Carton weight <30 lbs", checked: false, required: true },
        { id: "3", label: "Quality check passed", checked: false, required: true },
      ]
    },
    {
      id: "template-3",
      name: "Amazon Canada Bilingual",
      region: "Canada",
      marketplace: "Amazon",
      notes: {
        labeling: "• FNSKU labels (same as US)\n• Bilingual labels required (EN/FR)\n• Country of origin must be visible",
        packaging: "• Same as US requirements\n• Weight limits apply\n• Temperature sensitive items need special packaging",
        quality: "• CSA or cUL certification for electronics\n• French language manual included\n• Warranty information in both languages",
        compliance: "• Health Canada approved if applicable\n• ISED certification for wireless\n• French language requirements met",
        shipping: "• Ship to YYZ or YVR fulfillment centers\n• Customs documentation required\n• CBSA regulations must be followed"
      },
      checklistItems: [
        { id: "1", label: "Bilingual labels applied", checked: false, required: true },
        { id: "2", label: "French manual included", checked: false, required: true },
        { id: "3", label: "Canadian certifications verified", checked: false, required: true },
      ]
    }
  ]);

  // Mock product SKUs
  const [products, setProducts] = useState<ProductSKU[]>([
    { sku: "PROD-001", productName: "Premium Wireless Headphones", assignedTemplates: ["template-1"] },
    { sku: "PROD-002", productName: "Bluetooth Speaker", assignedTemplates: ["template-1", "template-2"] },
    { sku: "PROD-003", productName: "USB-C Cable 6ft", assignedTemplates: [] },
    { sku: "PROD-004", productName: "Phone Stand Adjustable", assignedTemplates: ["template-1"] },
    { sku: "PROD-005", productName: "Laptop Sleeve 15 inch", assignedTemplates: [] },
    { sku: "PROD-006", productName: "Portable Charger 20000mAh", assignedTemplates: ["template-1"] },
    { sku: "PROD-007", productName: "Wireless Mouse", assignedTemplates: ["template-2"] },
    { sku: "PROD-008", productName: "Keyboard Mechanical", assignedTemplates: [] },
  ]);

  const [prepNotes, setPrepNotes] = useState<Record<string, PrepNote>>({
    "US-Amazon": {
      region: "US",
      marketplace: "Amazon",
      notes: {
        labeling: "• Apply FNSKU label on each unit\n• Cover existing barcodes completely\n• Ensure label is scannable and not wrinkled",
        packaging: "• Poly bag required for units (suffocation warning if >5mil)\n• Box must be sturdy with 6 sides intact\n• Maximum weight: 50 lbs per box",
        quality: "• Inspect for damage before shipping\n• Test all electronic functions\n• Ensure remote and accessories included",
        compliance: "• FCC compliant - certification on file\n• Energy Star certified\n• CA Prop 65 warning label required",
        shipping: "• Ship to FBA warehouse: PHX6\n• Pallet shipments only for >150 units\n• Fragile stickers required on all sides"
      },
      checklistItems: [
        { id: "1", label: "FNSKU labels applied", checked: false, required: true },
        { id: "2", label: "Poly bag with warning", checked: false, required: true },
        { id: "3", label: "Box weight verified (<50 lbs)", checked: false, required: true },
        { id: "4", label: "Quality inspection complete", checked: false, required: true },
        { id: "5", label: "Accessories included", checked: false, required: true },
        { id: "6", label: "Compliance labels attached", checked: false, required: true },
      ]
    },
    "US-Walmart": {
      region: "US",
      marketplace: "Walmart",
      notes: {
        labeling: "• Use Walmart WFS labels\n• GS1 barcode must be visible\n• Item number on outside of carton",
        packaging: "• Standard shipping box (200# test)\n• Maximum 30 lbs per carton for WFS\n• Clear shipping labels",
        quality: "• Must pass Walmart quality standards\n• No cosmetic damage\n• Original manufacturer packaging preferred",
        compliance: "• CPSC certified if applicable\n• Walmart supplier compliance required\n• COO labeling mandatory",
        shipping: "• Ship to nearest WFS facility\n• Appointment required for delivery\n• ASN must be submitted 24hrs prior"
      },
      checklistItems: [
        { id: "1", label: "WFS labels applied", checked: false, required: true },
        { id: "2", label: "Carton weight <30 lbs", checked: false, required: true },
        { id: "3", label: "Quality check passed", checked: false, required: true },
        { id: "4", label: "ASN submitted", checked: false, required: true },
      ]
    },
    "Canada-Amazon": {
      region: "Canada",
      marketplace: "Amazon",
      notes: {
        labeling: "• FNSKU labels (same as US)\n• Bilingual labels required (EN/FR)\n• Country of origin must be visible",
        packaging: "• Same as US requirements\n• Weight limits apply\n• Temperature sensitive items need special packaging",
        quality: "• CSA or cUL certification for electronics\n• French language manual included\n• Warranty information in both languages",
        compliance: "• Health Canada approved if applicable\n• ISED certification for wireless\n• French language requirements met",
        shipping: "• Ship to YYZ or YVR fulfillment centers\n• Customs documentation required\n• CBSA regulations must be followed"
      },
      checklistItems: [
        { id: "1", label: "Bilingual labels applied", checked: false, required: true },
        { id: "2", label: "French manual included", checked: false, required: true },
        { id: "3", label: "Canadian certifications verified", checked: false, required: true },
        { id: "4", label: "Customs forms completed", checked: false, required: true },
      ]
    }
  });

  const getCurrentKey = () => `${selectedRegion}-${selectedMarketplace}`;
  
  const currentNotes = prepNotes[getCurrentKey()] || {
    region: selectedRegion,
    marketplace: selectedMarketplace,
    notes: {
      labeling: "",
      packaging: "",
      quality: "",
      compliance: "",
      shipping: ""
    },
    checklistItems: []
  };

  const updateNotes = (section: keyof typeof currentNotes.notes, value: string) => {
    const key = getCurrentKey();
    setPrepNotes({
      ...prepNotes,
      [key]: {
        ...currentNotes,
        notes: {
          ...currentNotes.notes,
          [section]: value
        }
      }
    });
  };

  const toggleChecklistItem = (itemId: string) => {
    const key = getCurrentKey();
    const newChecklist = currentNotes.checklistItems.map(item =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    setPrepNotes({
      ...prepNotes,
      [key]: {
        ...currentNotes,
        checklistItems: newChecklist
      }
    });
  };

  const saveNotes = () => {
    toast.success("Prep notes saved successfully!");
  };

  const copyFromAnotherRegion = () => {
    toast.success("Copied prep notes from US-Amazon");
  };

  const saveAsTemplate = () => {
    toast.success("Saved as new template!");
    setShowCreateTemplateDialog(false);
  };

  const deleteTemplate = (templateId: string) => {
    setTemplates(templates.filter(t => t.id !== templateId));
    toast.success("Template deleted");
  };

  const assignTemplateToProducts = (templateId: string, skus: string[]) => {
    setProducts(products.map(p => 
      skus.includes(p.sku) 
        ? { ...p, assignedTemplates: [...p.assignedTemplates, templateId] }
        : p
    ));
    toast.success(`Template assigned to ${skus.length} product(s)`);
    setShowAssignDialog(false);
  };

  const removeTemplateFromProduct = (sku: string, templateId: string) => {
    setProducts(products.map(p => 
      p.sku === sku 
        ? { ...p, assignedTemplates: p.assignedTemplates.filter(t => t !== templateId) }
        : p
    ));
    toast.success("Template removed from product");
  };

  const getTemplateById = (id: string) => templates.find(t => t.id === id);

  const filteredProducts = products.filter(p => 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCompletionPercentage = () => {
    const total = currentNotes.checklistItems.length;
    const completed = currentNotes.checklistItems.filter(item => item.checked).length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  const getRequiredIncomplete = () => {
    return currentNotes.checklistItems.filter(item => item.required && !item.checked).length;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Product Prep Notes & Templates
                </h1>
                <p className="text-sm text-muted-foreground">
                  {productSku ? `SKU: ${productSku} • ${selectedRegion} • ${selectedMarketplace}` : "Manage prep templates and assign to products"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {activeMainTab === "current-product" && (
                <>
                  <Button variant="outline" onClick={copyFromAnotherRegion}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy from Template
                  </Button>
                  <Button variant="outline" onClick={() => onNavigate?.('wms-integration')}>
                    <Truck className="mr-2 h-4 w-4" />
                    Send to WMS
                  </Button>
                  <Button onClick={saveNotes}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Notes
                  </Button>
                </>
              )}
              {activeMainTab === "templates" && (
                <>
                  <Button variant="outline" onClick={() => onNavigate?.('wms-integration')}>
                    <Truck className="mr-2 h-4 w-4" />
                    WMS Integration Hub
                  </Button>
                  <Button onClick={() => setShowCreateTemplateDialog(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Template
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 max-w-7xl mx-auto">
        <Tabs value={activeMainTab} onValueChange={setActiveMainTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            {productSku && <TabsTrigger value="current-product">Current Product</TabsTrigger>}
            <TabsTrigger value="templates">Template Library</TabsTrigger>
            <TabsTrigger value="assign">Assign to SKUs</TabsTrigger>
          </TabsList>

          {/* Current Product Tab */}
          {productSku && (
            <TabsContent value="current-product">
              <div className="grid grid-cols-12 gap-6">
          {/* Main Content */}
          <div className="col-span-8 space-y-6">
            {/* Region & Marketplace Selection */}
            <Card>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Region</Label>
                    <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="Canada">Canada</SelectItem>
                        <SelectItem value="Mexico">Mexico</SelectItem>
                        <SelectItem value="UK">United Kingdom</SelectItem>
                        <SelectItem value="EU">European Union</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Marketplace</Label>
                    <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Amazon">Amazon</SelectItem>
                        <SelectItem value="Walmart">Walmart</SelectItem>
                        <SelectItem value="eBay">eBay</SelectItem>
                        <SelectItem value="TikTok">TikTok Shop</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Prep Notes Tabs */}
            <Tabs defaultValue="labeling">
              <TabsList className="grid grid-cols-5 w-full">
                <TabsTrigger value="labeling">Labeling</TabsTrigger>
                <TabsTrigger value="packaging">Packaging</TabsTrigger>
                <TabsTrigger value="quality">Quality</TabsTrigger>
                <TabsTrigger value="compliance">Compliance</TabsTrigger>
                <TabsTrigger value="shipping">Shipping</TabsTrigger>
              </TabsList>

              <TabsContent value="labeling" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Labeling Requirements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Textarea
                        value={currentNotes.notes.labeling}
                        onChange={(e) => updateNotes("labeling", e.target.value)}
                        rows={8}
                        placeholder="Enter labeling requirements and instructions..."
                      />
                      <p className="text-xs text-muted-foreground">
                        Specify label placement, barcode requirements, and any marketplace-specific labeling needs
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="packaging" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Packaging Requirements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Textarea
                        value={currentNotes.notes.packaging}
                        onChange={(e) => updateNotes("packaging", e.target.value)}
                        rows={8}
                        placeholder="Enter packaging requirements..."
                      />
                      <p className="text-xs text-muted-foreground">
                        Include box type, weight limits, poly bag requirements, and cushioning needs
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="quality" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Quality Control
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Textarea
                        value={currentNotes.notes.quality}
                        onChange={(e) => updateNotes("quality", e.target.value)}
                        rows={8}
                        placeholder="Enter quality control requirements..."
                      />
                      <p className="text-xs text-muted-foreground">
                        Define inspection criteria, testing requirements, and quality standards
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="compliance" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Compliance Requirements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Textarea
                        value={currentNotes.notes.compliance}
                        onChange={(e) => updateNotes("compliance", e.target.value)}
                        rows={8}
                        placeholder="Enter compliance requirements..."
                      />
                      <p className="text-xs text-muted-foreground">
                        List certifications, warnings labels, and regulatory requirements
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="shipping" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      Shipping Instructions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label>Instructions</Label>
                      <Textarea
                        value={currentNotes.notes.shipping}
                        onChange={(e) => updateNotes("shipping", e.target.value)}
                        rows={8}
                        placeholder="Enter shipping instructions..."
                      />
                      <p className="text-xs text-muted-foreground">
                        Include destination warehouse, carrier requirements, and special handling
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Prep Checklist */}
            <Card>
              <CardHeader>
                <CardTitle>Preparation Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentNotes.checklistItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={item.checked}
                          onCheckedChange={() => toggleChecklistItem(item.id)}
                        />
                        <span className={item.checked ? "line-through text-muted-foreground" : ""}>
                          {item.label}
                        </span>
                      </div>
                      {item.required && (
                        <Badge variant={item.checked ? "default" : "destructive"}>
                          Required
                        </Badge>
                      )}
                    </div>
                  ))}

                  {currentNotes.checklistItems.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No checklist items for this region/marketplace combination
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-6">
            {/* Completion Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Completion Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Overall Progress</span>
                    <span className="text-sm font-semibold">{getCompletionPercentage().toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${getCompletionPercentage()}%` }}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Required Items</span>
                    <Badge variant={getRequiredIncomplete() === 0 ? "default" : "destructive"}>
                      {currentNotes.checklistItems.filter(i => i.required && !i.checked).length} pending
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Optional Items</span>
                    <span className="text-sm">
                      {currentNotes.checklistItems.filter(i => !i.required && i.checked).length} / {currentNotes.checklistItems.filter(i => !i.required).length}
                    </span>
                  </div>
                </div>

                {getRequiredIncomplete() > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-yellow-800 dark:text-yellow-200">
                        {getRequiredIncomplete()} required item(s) must be completed before shipping
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Reference */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Reference</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="border-l-2 border-primary pl-3">
                  <p className="font-semibold mb-1">Region: {selectedRegion}</p>
                  <p className="text-muted-foreground">Marketplace: {selectedMarketplace}</p>
                </div>

                <Separator />

                <div>
                  <p className="text-muted-foreground mb-2">Common Requirements:</p>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• Proper labeling per marketplace</li>
                    <li>• Quality inspection</li>
                    <li>• Compliance verification</li>
                    <li>• Secure packaging</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Available Regions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Configured Regions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.keys(prepNotes).map((key) => {
                  const note = prepNotes[key];
                  const isActive = key === getCurrentKey();
                  return (
                    <Button
                      key={key}
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => {
                        setSelectedRegion(note.region);
                        setSelectedMarketplace(note.marketplace);
                      }}
                    >
                      <Globe className="mr-2 h-3 w-3" />
                      {note.region} - {note.marketplace}
                    </Button>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
            </TabsContent>
          )}

          {/* Template Library Tab */}
          <TabsContent value="templates">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Prep Note Templates</CardTitle>
                  <CardDescription>
                    Create and manage reusable prep note templates for different regions and marketplaces
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates.map((template) => (
                      <Card key={template.id} className="hover:shadow-md transition-shadow">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{template.name}</CardTitle>
                              <div className="flex gap-2 mt-2">
                                <Badge variant="outline">{template.region}</Badge>
                                <Badge variant="outline">{template.marketplace}</Badge>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4" />
                              {template.checklistItems.length} checklist items
                            </p>
                            <p className="mt-1 text-xs">
                              {products.filter(p => p.assignedTemplates.includes(template.id)).length} products using this template
                            </p>
                          </div>
                          <Separator />
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex-1"
                              onClick={() => {
                                setSelectedTemplate(template.id);
                                setShowAssignDialog(true);
                              }}
                            >
                              <LinkIcon className="h-3 w-3 mr-1" />
                              Assign
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => deleteTemplate(template.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Assign to SKUs Tab */}
          <TabsContent value="assign">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Product Template Assignments</CardTitle>
                      <CardDescription>
                        View and manage which prep templates are assigned to each product SKU
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search products..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-8 w-64"
                        />
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Assigned Templates</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow key={product.sku}>
                          <TableCell>
                            <code className="text-sm">{product.sku}</code>
                          </TableCell>
                          <TableCell>{product.productName}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-2">
                              {product.assignedTemplates.length === 0 ? (
                                <Badge variant="outline" className="text-muted-foreground">
                                  No templates
                                </Badge>
                              ) : (
                                product.assignedTemplates.map((templateId) => {
                                  const template = getTemplateById(templateId);
                                  return template ? (
                                    <Badge key={templateId} variant="secondary" className="gap-1">
                                      {template.name}
                                      <button
                                        onClick={() => removeTemplateFromProduct(product.sku, templateId)}
                                        className="ml-1 hover:text-red-600"
                                      >
                                        ×
                                      </button>
                                    </Badge>
                                  ) : null;
                                })
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Plus className="h-3 w-3 mr-1" />
                                  Assign Template
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Assign Template to {product.sku}</DialogTitle>
                                  <DialogDescription>
                                    Select a prep template to assign to this product
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-3 mt-4">
                                  {templates.map((template) => {
                                    const isAssigned = product.assignedTemplates.includes(template.id);
                                    return (
                                      <div
                                        key={template.id}
                                        className={`p-3 border rounded-lg cursor-pointer hover:bg-muted/50 ${
                                          isAssigned ? 'border-primary bg-primary/5' : ''
                                        }`}
                                        onClick={() => {
                                          if (!isAssigned) {
                                            assignTemplateToProducts(template.id, [product.sku]);
                                          }
                                        }}
                                      >
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="font-medium">{template.name}</p>
                                            <div className="flex gap-2 mt-1">
                                              <Badge variant="outline" className="text-xs">{template.region}</Badge>
                                              <Badge variant="outline" className="text-xs">{template.marketplace}</Badge>
                                            </div>
                                          </div>
                                          {isAssigned && (
                                            <CheckCircle2 className="h-5 w-5 text-primary" />
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Create Template Dialog */}
        <Dialog open={showCreateTemplateDialog} onOpenChange={setShowCreateTemplateDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Prep Template</DialogTitle>
              <DialogDescription>
                Create a reusable prep note template that can be assigned to multiple products
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Template Name</Label>
                <Input placeholder="e.g., Amazon US FBA Standard" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Region</Label>
                  <Select defaultValue="US">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">United States</SelectItem>
                      <SelectItem value="Canada">Canada</SelectItem>
                      <SelectItem value="Mexico">Mexico</SelectItem>
                      <SelectItem value="UK">United Kingdom</SelectItem>
                      <SelectItem value="EU">European Union</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Marketplace</Label>
                  <Select defaultValue="Amazon">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Amazon">Amazon</SelectItem>
                      <SelectItem value="Walmart">Walmart</SelectItem>
                      <SelectItem value="eBay">eBay</SelectItem>
                      <SelectItem value="TikTok">TikTok Shop</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea placeholder="Brief description of when to use this template..." rows={3} />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowCreateTemplateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={saveAsTemplate}>
                  Create Template
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Assign Template Dialog */}
        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Assign Template to Products</DialogTitle>
              <DialogDescription>
                Select products to assign the template "{selectedTemplate ? getTemplateById(selectedTemplate)?.name : ''}"
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredProducts.map((product) => {
                  const isAssigned = selectedTemplate ? product.assignedTemplates.includes(selectedTemplate) : false;
                  return (
                    <div
                      key={product.sku}
                      className={`p-3 border rounded-lg cursor-pointer hover:bg-muted/50 ${
                        isAssigned ? 'border-primary bg-primary/5' : ''
                      }`}
                      onClick={() => {
                        if (selectedTemplate && !isAssigned) {
                          assignTemplateToProducts(selectedTemplate, [product.sku]);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{product.productName}</p>
                          <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
                        </div>
                        {isAssigned && (
                          <Badge variant="default">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Assigned
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
