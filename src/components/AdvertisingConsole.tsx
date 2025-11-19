import { useState, useEffect, Suspense, lazy } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { Checkbox } from "./ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "./ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { toast } from "sonner@2.0.3";
import { 
  ArrowLeft, 
  TrendingUp,
  TrendingDown,
  Settings, 
  Filter,
  Search,
  Plus,
  Play,
  Pause,
  DollarSign,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  ShoppingCart,
  MousePointerClick,
  Calendar,
  Archive,
  Trash2,
  X,
  BarChart3,
  Target,
  Copy,
  GripVertical,
  Upload
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts";

// Lazy load Bulk Campaign Managers
const BulkCampaignManager = lazy(() => import("./BulkCampaignManager"));
const BulkSponsoredBrandsManager = lazy(() => import("./BulkSponsoredBrandsManager"));
const BulkSponsoredDisplayManager = lazy(() => import("./BulkSponsoredDisplayManager"));

interface AdvertisingConsoleProps {
  onBack: () => void;
  onNavigate?: (page: string) => void;
}

interface Keyword {
  keyword: string;
  searchVolume: number;
  purchaseVolume: number;
  branded: boolean;
  selected: boolean;
}

interface SearchQuery {
  id: string;
  searchTerm: string;
  searchVolume: number; // Monthly search volume
  totalCount: number;  // Total purchases from this search term
  asinCount: number;   // Purchases specifically for this ASIN
  selected: boolean;
  branded: boolean;    // Whether the search term contains a brand name
}

interface Campaign {
  id: string;
  sku: string;
  productName: string;
  region: string;
  marketplace: string;
  status: 'active' | 'paused' | 'archived' | 'pending';
  campaignType?: 'Sponsored Products' | 'Sponsored Brands' | 'Sponsored Display';
  keywords?: string[];
  
  // Time & Budget
  avgTimeInBudget?: number;
  budgetConverted?: number;
  budget?: number;
  costType?: string;
  
  // Impressions & Visibility
  impressions: number;
  topOfSearchImpressionShare?: number;
  topOfSearchBidAdjustment?: number;
  
  // Clicks & Engagement
  clicks: number;
  ctr?: number;
  
  // Spend & Costs
  spendConverted?: number;
  spend: number;
  cpcConverted?: number;
  cpc?: number;
  
  // Conversions & Sales
  detailPageViews?: number;
  conversions: number;
  salesConverted?: number;
  revenue: number;
  acos: number;
  roas?: number;
  
  // New-to-Brand (NTB)
  ntbOrders?: number;
  percentOrdersNtb?: number;
  ntbSalesConverted?: number;
  ntbSales?: number;
  percentSalesNtb?: number;
  
  // Long-term
  longTermSalesConverted?: number;
  longTermSales?: number;
  longTermRoas?: number;
  
  // Reach
  cumulativeReach?: number;
  householdReach?: number;
  
  // Video
  viewableImpressions?: number;
  cpmConverted?: number;
  cpm?: number;
  vcpmConverted?: number;
  vcpm?: number;
  videoFirstQuartile?: number;
  videoMidpoint?: number;
  videoThirdQuartile?: number;
  videoComplete?: number;
  videoUnmute?: number;
  vtr?: number;
  vctr?: number;
}

interface ColumnConfig {
  id: string;
  label: string;
  key: keyof Campaign;
  visible: boolean;
  format?: 'currency' | 'percentage' | 'number' | 'text';
  category: 'basic' | 'budget' | 'impressions' | 'clicks' | 'spend' | 'conversions' | 'ntb' | 'longterm' | 'reach' | 'video';
}

// Default column configuration
const defaultColumnConfig: ColumnConfig[] = [
  // Basic Info
  { id: 'status', label: 'Status', key: 'status', visible: true, format: 'text', category: 'basic' },
  { id: 'productName', label: 'Product', key: 'productName', visible: true, format: 'text', category: 'basic' },
  { id: 'sku', label: 'SKU', key: 'sku', visible: true, format: 'text', category: 'basic' },
  { id: 'campaignType', label: 'Campaign Type', key: 'campaignType', visible: true, format: 'text', category: 'basic' },
  { id: 'region', label: 'Region', key: 'region', visible: true, format: 'text', category: 'basic' },
  { id: 'marketplace', label: 'Marketplace', key: 'marketplace', visible: true, format: 'text', category: 'basic' },
  
  // Budget & Time
  { id: 'avgTimeInBudget', label: 'Avg. time in budget', key: 'avgTimeInBudget', visible: false, format: 'percentage', category: 'budget' },
  { id: 'budgetConverted', label: 'Budget (converted)', key: 'budgetConverted', visible: false, format: 'currency', category: 'budget' },
  { id: 'budget', label: 'Budget', key: 'budget', visible: false, format: 'currency', category: 'budget' },
  { id: 'costType', label: 'Cost type', key: 'costType', visible: false, format: 'text', category: 'budget' },
  
  // Impressions
  { id: 'impressions', label: 'Impressions', key: 'impressions', visible: true, format: 'number', category: 'impressions' },
  { id: 'topOfSearchImpressionShare', label: 'Top-of-search impression share', key: 'topOfSearchImpressionShare', visible: false, format: 'percentage', category: 'impressions' },
  { id: 'topOfSearchBidAdjustment', label: 'Top-of-search bid adjustment', key: 'topOfSearchBidAdjustment', visible: false, format: 'percentage', category: 'impressions' },
  
  // Clicks
  { id: 'clicks', label: 'Clicks', key: 'clicks', visible: true, format: 'number', category: 'clicks' },
  { id: 'ctr', label: 'CTR', key: 'ctr', visible: false, format: 'percentage', category: 'clicks' },
  
  // Spend
  { id: 'spendConverted', label: 'Spend (converted)', key: 'spendConverted', visible: false, format: 'currency', category: 'spend' },
  { id: 'spend', label: 'Spend', key: 'spend', visible: true, format: 'currency', category: 'spend' },
  { id: 'cpcConverted', label: 'CPC (converted)', key: 'cpcConverted', visible: false, format: 'currency', category: 'spend' },
  { id: 'cpc', label: 'CPC', key: 'cpc', visible: false, format: 'currency', category: 'spend' },
  
  // Conversions & Sales
  { id: 'detailPageViews', label: 'Detail page views', key: 'detailPageViews', visible: false, format: 'number', category: 'conversions' },
  { id: 'conversions', label: 'Orders', key: 'conversions', visible: true, format: 'number', category: 'conversions' },
  { id: 'salesConverted', label: 'Sales (converted)', key: 'salesConverted', visible: false, format: 'currency', category: 'conversions' },
  { id: 'revenue', label: 'Sales', key: 'revenue', visible: true, format: 'currency', category: 'conversions' },
  { id: 'acos', label: 'ACOS', key: 'acos', visible: true, format: 'percentage', category: 'conversions' },
  { id: 'roas', label: 'ROAS', key: 'roas', visible: false, format: 'number', category: 'conversions' },
  
  // New-to-Brand
  { id: 'ntbOrders', label: 'NTB orders', key: 'ntbOrders', visible: false, format: 'number', category: 'ntb' },
  { id: 'percentOrdersNtb', label: '% of orders NTB', key: 'percentOrdersNtb', visible: false, format: 'percentage', category: 'ntb' },
  { id: 'ntbSalesConverted', label: 'NTB sales (converted)', key: 'ntbSalesConverted', visible: false, format: 'currency', category: 'ntb' },
  { id: 'ntbSales', label: 'NTB sales', key: 'ntbSales', visible: false, format: 'number', category: 'ntb' },
  { id: 'percentSalesNtb', label: '% of sales NTB', key: 'percentSalesNtb', visible: false, format: 'percentage', category: 'ntb' },
  
  // Long-term
  { id: 'longTermSalesConverted', label: 'Long-term sales (converted)', key: 'longTermSalesConverted', visible: false, format: 'currency', category: 'longterm' },
  { id: 'longTermSales', label: 'Long-term sales', key: 'longTermSales', visible: false, format: 'number', category: 'longterm' },
  { id: 'longTermRoas', label: 'Long-term ROAS', key: 'longTermRoas', visible: false, format: 'number', category: 'longterm' },
  
  // Reach
  { id: 'cumulativeReach', label: 'Cumulative reach', key: 'cumulativeReach', visible: false, format: 'number', category: 'reach' },
  { id: 'householdReach', label: 'Household reach', key: 'householdReach', visible: false, format: 'number', category: 'reach' },
  
  // Video
  { id: 'viewableImpressions', label: 'Viewable impressions', key: 'viewableImpressions', visible: false, format: 'number', category: 'video' },
  { id: 'cpmConverted', label: 'CPM (converted)', key: 'cpmConverted', visible: false, format: 'currency', category: 'video' },
  { id: 'cpm', label: 'CPM', key: 'cpm', visible: false, format: 'currency', category: 'video' },
  { id: 'vcpmConverted', label: 'VCPM (converted)', key: 'vcpmConverted', visible: false, format: 'currency', category: 'video' },
  { id: 'vcpm', label: 'VCPM', key: 'vcpm', visible: false, format: 'currency', category: 'video' },
  { id: 'videoFirstQuartile', label: 'Video first quartile', key: 'videoFirstQuartile', visible: false, format: 'number', category: 'video' },
  { id: 'videoMidpoint', label: 'Video midpoint', key: 'videoMidpoint', visible: false, format: 'number', category: 'video' },
  { id: 'videoThirdQuartile', label: 'Video third quartile', key: 'videoThirdQuartile', visible: false, format: 'number', category: 'video' },
  { id: 'videoComplete', label: 'Video complete', key: 'videoComplete', visible: false, format: 'number', category: 'video' },
  { id: 'videoUnmute', label: 'Video unmute', key: 'videoUnmute', visible: false, format: 'number', category: 'video' },
  { id: 'vtr', label: 'VTR', key: 'vtr', visible: false, format: 'percentage', category: 'video' },
  { id: 'vctr', label: 'vCTR', key: 'vctr', visible: false, format: 'percentage', category: 'video' },
];

// Mock data for campaigns
const initialMockCampaigns: Campaign[] = [
  {
    id: "cam-001",
    sku: "SAMSQ65-4K",
    productName: "Samsung 65\" QLED 4K Smart TV",
    region: "US",
    marketplace: "Amazon",
    status: "active",
    campaignType: "Sponsored Products",
    keywords: ["4k smart tv", "samsung tv", "65 inch tv"],
    
    avgTimeInBudget: 87.5,
    budgetConverted: 1500,
    budget: 1500,
    costType: "CPC",
    
    impressions: 245680,
    topOfSearchImpressionShare: 42.3,
    topOfSearchBidAdjustment: 15.0,
    
    clicks: 3456,
    ctr: 1.41,
    
    spendConverted: 842.50,
    spend: 842.50,
    cpcConverted: 0.24,
    cpc: 0.24,
    
    detailPageViews: 2845,
    conversions: 164,
    salesConverted: 32789.50,
    revenue: 32789.50,
    acos: 2.57,
    roas: 38.94,
    
    ntbOrders: 42,
    percentOrdersNtb: 25.6,
    ntbSalesConverted: 8356.20,
    ntbSales: 8356.20,
    percentSalesNtb: 25.5,
    
    longTermSalesConverted: 45230.80,
    longTermSales: 45230.80,
    longTermRoas: 53.68,
    
    cumulativeReach: 182450,
    householdReach: 145230,
    
    viewableImpressions: 198450,
    cpmConverted: 4.25,
    cpm: 4.25,
    vcpmConverted: 5.12,
    vcpm: 5.12,
    videoFirstQuartile: 28450,
    videoMidpoint: 21340,
    videoThirdQuartile: 18230,
    videoComplete: 15200,
    videoUnmute: 12340,
    vtr: 39.8,
    vctr: 1.86,
  },
  {
    id: "cam-002",
    sku: "LGOLED55",
    productName: "LG 55\" OLED 4K HDR TV",
    region: "US",
    marketplace: "Amazon",
    status: "active",
    campaignType: "Sponsored Brands",
    keywords: ["lg oled", "oled tv", "4k hdr tv"],
    
    avgTimeInBudget: 92.3,
    budgetConverted: 850,
    budget: 850,
    costType: "CPC",
    
    impressions: 178320,
    topOfSearchImpressionShare: 38.7,
    topOfSearchBidAdjustment: 20.0,
    
    clicks: 2134,
    ctr: 1.20,
    
    spendConverted: 567.30,
    spend: 567.30,
    cpcConverted: 0.27,
    cpc: 0.27,
    
    detailPageViews: 1845,
    conversions: 89,
    salesConverted: 17802.40,
    revenue: 17802.40,
    acos: 3.19,
    roas: 31.38,
    
    ntbOrders: 28,
    percentOrdersNtb: 31.5,
    ntbSalesConverted: 5607.55,
    ntbSales: 5607.55,
    percentSalesNtb: 31.5,
    
    longTermSalesConverted: 24223.26,
    longTermSales: 24223.26,
    longTermRoas: 42.70,
    
    cumulativeReach: 135670,
    householdReach: 108540,
  },
  {
    id: "cam-003",
    sku: "SONYLED43",
    productName: "Sony 43\" LED Full HD Smart TV",
    region: "US",
    marketplace: "eBay",
    status: "paused",
    campaignType: "Sponsored Products",
    keywords: ["sony tv", "43 inch tv", "full hd tv"],
    
    avgTimeInBudget: 78.9,
    budgetConverted: 800,
    budget: 800,
    costType: "CPC",
    
    impressions: 156780,
    topOfSearchImpressionShare: 35.2,
    topOfSearchBidAdjustment: 10.0,
    
    clicks: 1876,
    ctr: 1.20,
    
    spendConverted: 324.80,
    spend: 324.80,
    cpcConverted: 0.17,
    cpc: 0.17,
    
    detailPageViews: 1523,
    conversions: 42,
    salesConverted: 8394.60,
    revenue: 8394.60,
    acos: 3.87,
    roas: 25.84,
    
    ntbOrders: 15,
    percentOrdersNtb: 35.7,
    ntbSalesConverted: 2996.91,
    ntbSales: 2996.91,
    percentSalesNtb: 35.7,
    
    longTermSalesConverted: 11352.72,
    longTermSales: 11352.72,
    longTermRoas: 34.95,
    
    cumulativeReach: 98230,
    householdReach: 78540,
  },
  {
    id: "cam-004",
    sku: "TCLQLED50",
    productName: "TCL 50\" QLED 4K Google TV",
    region: "US",
    marketplace: "Walmart",
    status: "pending",
    campaignType: "Sponsored Display",
    keywords: ["tcl tv", "google tv", "50 inch tv"],
    
    budget: 600,
    impressions: 0,
    clicks: 0,
    spend: 0,
    conversions: 0,
    revenue: 0,
    acos: 0,
  }
];

// Performance trend data
const performanceTrendData = [
  { date: 'Jan 8', impressions: 180000, clicks: 2100, sales: 28000, spend: 650, orders: 120 },
  { date: 'Jan 9', impressions: 195000, clicks: 2300, sales: 31000, spend: 720, orders: 135 },
  { date: 'Jan 10', impressions: 210000, clicks: 2500, sales: 34000, spend: 780, orders: 145 },
  { date: 'Jan 11', impressions: 225000, clicks: 2700, sales: 38000, spend: 850, orders: 160 },
  { date: 'Jan 12', impressions: 240000, clicks: 2900, sales: 42000, spend: 920, orders: 175 },
  { date: 'Jan 13', impressions: 255000, clicks: 3100, sales: 45000, spend: 980, orders: 185 },
  { date: 'Jan 14', impressions: 245680, clicks: 3456, sales: 32790, spend: 842, orders: 164 },
];

// Mock keyword data for keyword research
const mockKeywords: Keyword[] = [
  { keyword: "4k smart tv", searchVolume: 245000, purchaseVolume: 12500, branded: false, selected: false },
  { keyword: "samsung 65 inch tv", searchVolume: 89000, purchaseVolume: 5600, branded: true, selected: false },
  { keyword: "qled tv", searchVolume: 156000, purchaseVolume: 8900, branded: false, selected: false },
  { keyword: "65 inch television", searchVolume: 178000, purchaseVolume: 9200, branded: false, selected: false },
  { keyword: "samsung qled", searchVolume: 67000, purchaseVolume: 4200, branded: true, selected: false },
  { keyword: "smart tv 4k ultra hd", searchVolume: 198000, purchaseVolume: 10500, branded: false, selected: false },
  { keyword: "best 65 inch tv", searchVolume: 134000, purchaseVolume: 7800, branded: false, selected: false },
  { keyword: "4k hdr tv", searchVolume: 167000, purchaseVolume: 8600, branded: false, selected: false },
];

// Common brand names to detect in search queries
const BRAND_NAMES = [
  'samsung', 'lg', 'sony', 'panasonic', 'vizio', 'tcl', 'hisense', 
  'sharp', 'philips', 'toshiba', 'insignia', 'roku', 'apple', 'google',
  'amazon', 'microsoft', 'dell', 'hp', 'lenovo', 'asus', 'acer'
];

// Function to detect if a search term contains a brand name
const isBrandedKeyword = (searchTerm: string): boolean => {
  const lowerTerm = searchTerm.toLowerCase();
  return BRAND_NAMES.some(brand => lowerTerm.includes(brand));
};

// Mock Search Query Performance data (Amazon Brand Analytics - top 100 search queries for an ASIN)
const generateMockSearchQueries = (asin: string): SearchQuery[] => {
  const queries = [
    { searchTerm: "samsung 65 inch qled tv", searchVolume: 89000, totalCount: 3542, asinCount: 892 },
    { searchTerm: "4k smart tv", searchVolume: 245000, totalCount: 3214, asinCount: 456 },
    { searchTerm: "65 inch television", searchVolume: 178000, totalCount: 2987, asinCount: 734 },
    { searchTerm: "qled tv 65 inch", searchVolume: 76000, totalCount: 2845, asinCount: 823 },
    { searchTerm: "samsung qled", searchVolume: 67000, totalCount: 2654, asinCount: 687 },
    { searchTerm: "smart tv 4k ultra hd", searchVolume: 198000, totalCount: 2534, asinCount: 412 },
    { searchTerm: "best 65 inch tv", searchVolume: 134000, totalCount: 2398, asinCount: 567 },
    { searchTerm: "4k hdr tv", searchVolume: 167000, totalCount: 2287, asinCount: 489 },
    { searchTerm: "samsung tv 65", searchVolume: 54000, totalCount: 2176, asinCount: 756 },
    { searchTerm: "65 inch smart tv", searchVolume: 123000, totalCount: 2098, asinCount: 523 },
    { searchTerm: "qled television", searchVolume: 45000, totalCount: 1987, asinCount: 612 },
    { searchTerm: "samsung 4k tv", searchVolume: 92000, totalCount: 1876, asinCount: 534 },
    { searchTerm: "65 inch tv 4k", searchVolume: 98000, totalCount: 1765, asinCount: 445 },
    { searchTerm: "samsung qled 4k", searchVolume: 38000, totalCount: 1654, asinCount: 589 },
    { searchTerm: "4k tv 65 inch", searchVolume: 87000, totalCount: 1598, asinCount: 398 },
    { searchTerm: "ultra hd tv", searchVolume: 156000, totalCount: 1487, asinCount: 312 },
    { searchTerm: "samsung smart tv", searchVolume: 112000, totalCount: 1398, asinCount: 467 },
    { searchTerm: "qled 4k tv", searchVolume: 67000, totalCount: 1287, asinCount: 389 },
    { searchTerm: "65 tv", searchVolume: 203000, totalCount: 1198, asinCount: 278 },
    { searchTerm: "samsung 65 inch", searchVolume: 43000, totalCount: 1156, asinCount: 423 },
    { searchTerm: "4k television", searchVolume: 189000, totalCount: 1087, asinCount: 234 },
    { searchTerm: "qled samsung", searchVolume: 29000, totalCount: 1023, asinCount: 378 },
    { searchTerm: "large screen tv", searchVolume: 145000, totalCount: 987, asinCount: 187 },
    { searchTerm: "smart tv samsung", searchVolume: 78000, totalCount: 945, asinCount: 312 },
    { searchTerm: "65 inch qled", searchVolume: 52000, totalCount: 898, asinCount: 367 },
  ];
  
  return queries.map((q, index) => ({
    id: `query-${index + 1}`,
    searchTerm: q.searchTerm,
    searchVolume: q.searchVolume,
    totalCount: q.totalCount,
    asinCount: q.asinCount,
    selected: false,
    branded: isBrandedKeyword(q.searchTerm)
  }));
};

// Draggable Table Header Component
interface DraggableHeaderProps {
  id: string;
  children: React.ReactNode;
  index: number;
  moveColumn: (dragIndex: number, hoverIndex: number) => void;
  className?: string;
}

const DraggableHeader = ({ id, children, index, moveColumn, className }: DraggableHeaderProps) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'column',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'column',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveColumn(item.index, index);
        item.index = index;
      }
    },
  });

  return (
    <TableHead
      ref={(node) => drag(drop(node))}
      className={`${className || ''} ${isDragging ? 'opacity-50' : ''} cursor-move`}
    >
      <div className="flex items-center gap-1">
        <GripVertical className="h-3 w-3 text-muted-foreground" />
        {children}
      </div>
    </TableHead>
  );
};

export default function AdvertisingConsole({
  onBack,
  onNavigate
}: AdvertisingConsoleProps) {
  // Main tab state
  const [activeTab, setActiveTab] = useState<"campaigns" | "search-analytics">("campaigns");
  
  // State management
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialMockCampaigns);
  const [dateRange, setDateRange] = useState("Last 7 days");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<string>("spend");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  
  // Search Query Performance state
  const [sqpAsin, setSqpAsin] = useState("");
  const [sqpReportingRange, setSqpReportingRange] = useState<"weekly" | "monthly" | "quarterly">("weekly");
  const [sqpYear, setSqpYear] = useState(new Date().getFullYear().toString());
  const [sqpMonth, setSqpMonth] = useState("1");
  const [sqpQuarter, setSqpQuarter] = useState("Q1");
  const [sqpWeek, setSqpWeek] = useState("");
  const [searchQueryResults, setSearchQueryResults] = useState<SearchQuery[]>([]);
  const [sqpLoading, setSqpLoading] = useState(false);
  const [showAddToAdDialog, setShowAddToAdDialog] = useState(false);
  
  // Filters
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedCampaignTypes, setSelectedCampaignTypes] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  
  // Campaign actions
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [campaignToDelete, setCampaignToDelete] = useState<string | null>(null);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  
  // Column customization
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(defaultColumnConfig);
  const [showColumnCustomizer, setShowColumnCustomizer] = useState(false);
  
  // Bulk operations
  const [showBulkManager, setShowBulkManager] = useState(false);
  const [bulkManagerType, setBulkManagerType] = useState<'sponsored-products' | 'sponsored-brands' | 'sponsored-display'>('sponsored-products');
  
  // Create campaign
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [createCampaignStep, setCreateCampaignStep] = useState(1);
  const [newCampaign, setNewCampaign] = useState({
    productName: '',
    sku: '',
    marketplace: '',
    region: '',
    campaignType: 'Sponsored Products' as const,
    budget: '',
    bidAmount: '',
  });
  const [keywords, setKeywords] = useState<Keyword[]>(mockKeywords);
  const [keywordSearch, setKeywordSearch] = useState('');
  
  // Search Query Table column order
  const [sqColumnOrder, setSqColumnOrder] = useState<string[]>([
    'select',
    'rank',
    'searchTerm',
    'type',
    'searchVolume',
    'totalCount',
    'asinCount'
  ]);

  // Calculate aggregate metrics
  const activeCampaigns = campaigns.filter(c => c.status === 'active');
  const totalImpressions = activeCampaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = activeCampaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalSpend = activeCampaigns.reduce((sum, c) => sum + c.spend, 0);
  const totalOrders = activeCampaigns.reduce((sum, c) => sum + c.conversions, 0);
  const totalSales = activeCampaigns.reduce((sum, c) => sum + c.revenue, 0);
  const avgAcos = totalSales > 0 ? (totalSpend / totalSales) * 100 : 0;
  const avgRoas = totalSpend > 0 ? totalSales / totalSpend : 0;

  // Format value based on column format
  const formatValue = (value: any, format?: string) => {
    if (value === null || value === undefined) return '-';
    
    switch (format) {
      case 'currency':
        return `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case 'percentage':
        return `${Number(value).toFixed(2)}%`;
      case 'number':
        return Number(value).toLocaleString();
      case 'text':
      default:
        return String(value);
    }
  };

  // Get visible columns
  const visibleColumns = columnConfig.filter(col => col.visible);

  // Column management functions
  const handleToggleColumn = (columnId: string) => {
    setColumnConfig(prev => 
      prev.map(col => col.id === columnId ? { ...col, visible: !col.visible } : col)
    );
  };

  const handleMoveColumn = (columnId: string, direction: 'up' | 'down') => {
    setColumnConfig(prev => {
      const index = prev.findIndex(col => col.id === columnId);
      if (index === -1) return prev;
      if (direction === 'up' && index === 0) return prev;
      if (direction === 'down' && index === prev.length - 1) return prev;
      
      const newConfig = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newConfig[index], newConfig[targetIndex]] = [newConfig[targetIndex], newConfig[index]];
      return newConfig;
    });
  };

  const handleResetColumns = () => {
    setColumnConfig(defaultColumnConfig);
    toast.success("Column configuration reset to default");
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("desc");
    }
  };

  const handleToggleRegion = (region: string) => {
    setSelectedRegions(prev =>
      prev.includes(region)
        ? prev.filter(r => r !== region)
        : [...prev, region]
    );
  };

  const handleToggleMarketplace = (marketplace: string) => {
    setSelectedMarketplaces(prev =>
      prev.includes(marketplace)
        ? prev.filter(m => m !== marketplace)
        : [...prev, marketplace]
    );
  };

  const handleToggleStatus = (status: string) => {
    setSelectedStatuses(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  const handleToggleCampaignType = (type: string) => {
    setSelectedCampaignTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleClearFilters = () => {
    setSelectedRegions([]);
    setSelectedMarketplaces([]);
    setSelectedStatuses([]);
    setSelectedCampaignTypes([]);
    setSearchQuery("");
  };

  const handleBulkAction = (action: string) => {
    if (selectedCampaigns.length === 0) {
      toast.error("Please select campaigns first");
      return;
    }

    switch (action) {
      case "activate":
        setCampaigns(prev =>
          prev.map(c =>
            selectedCampaigns.includes(c.id) ? { ...c, status: "active" } : c
          )
        );
        toast.success(`${selectedCampaigns.length} campaign(s) activated`);
        break;
      case "pause":
        setCampaigns(prev =>
          prev.map(c =>
            selectedCampaigns.includes(c.id) ? { ...c, status: "paused" } : c
          )
        );
        toast.success(`${selectedCampaigns.length} campaign(s) paused`);
        break;
      case "archive":
        setCampaigns(prev =>
          prev.map(c =>
            selectedCampaigns.includes(c.id) ? { ...c, status: "archived" } : c
          )
        );
        toast.success(`${selectedCampaigns.length} campaign(s) archived`);
        break;
    }
    setSelectedCampaigns([]);
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaignToDelete(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (campaignToDelete) {
      setCampaigns(prev => prev.filter(c => c.id !== campaignToDelete));
      toast.success("Campaign deleted successfully");
      setCampaignToDelete(null);
    }
    setShowDeleteDialog(false);
  };

  const handleDuplicateCampaign = (campaignId: string) => {
    const campaignToDuplicate = campaigns.find(c => c.id === campaignId);
    if (!campaignToDuplicate) {
      toast.error("Campaign not found");
      return;
    }

    // Create a duplicate with a new ID and modified name
    const duplicatedCampaign: Campaign = {
      ...campaignToDuplicate,
      id: `cam-${Date.now()}`,
      productName: `${campaignToDuplicate.productName} (Copy)`,
      status: 'pending', // New campaigns start as pending
      // Reset performance metrics for the new campaign
      impressions: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
      revenue: 0,
      acos: 0,
    };

    setCampaigns(prev => [...prev, duplicatedCampaign]);
    
    toast.success("Campaign duplicated successfully", {
      description: `"${duplicatedCampaign.productName}" created as a new campaign`,
      duration: 4000,
    });
  };

  const handleBulkCampaignsApply = (bulkCampaigns: any[]) => {
    setCampaigns(prev => [...prev, ...bulkCampaigns]);
    setShowBulkManager(false);
  };

  // Filtering logic
  const filteredCampaigns = campaigns.filter(campaign => {
    // Search filter
    if (searchQuery && !campaign.productName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !campaign.sku.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Region filter
    if (selectedRegions.length > 0 && !selectedRegions.includes(campaign.region)) {
      return false;
    }

    // Marketplace filter
    if (selectedMarketplaces.length > 0 && !selectedMarketplaces.includes(campaign.marketplace)) {
      return false;
    }

    // Status filter
    if (selectedStatuses.length > 0 && !selectedStatuses.includes(campaign.status)) {
      return false;
    }

    // Campaign type filter
    if (selectedCampaignTypes.length > 0 && campaign.campaignType && !selectedCampaignTypes.includes(campaign.campaignType)) {
      return false;
    }

    return true;
  });

  // Sorting logic
  const sortedCampaigns = [...filteredCampaigns].sort((a, b) => {
    const aValue = a[sortColumn as keyof Campaign];
    const bValue = b[sortColumn as keyof Campaign];

    if (aValue === undefined || aValue === null) return 1;
    if (bValue === undefined || bValue === null) return -1;

    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortDirection === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const activeFiltersCount = selectedRegions.length + selectedMarketplaces.length + selectedStatuses.length + selectedCampaignTypes.length;

  // Search Query Performance functions
  const handleApplySQP = () => {
    if (!sqpAsin.trim()) {
      toast.error("Please enter an ASIN");
      return;
    }

    // Validate date selection based on reporting range
    if (sqpReportingRange === "weekly" && !sqpWeek) {
      toast.error("Please select a week");
      return;
    }
    if (sqpReportingRange === "monthly" && !sqpMonth) {
      toast.error("Please select a month");
      return;
    }
    if (sqpReportingRange === "quarterly" && !sqpQuarter) {
      toast.error("Please select a quarter");
      return;
    }

    setSqpLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockData = generateMockSearchQueries(sqpAsin);
      setSearchQueryResults(mockData);
      setSqpLoading(false);
      toast.success(`Loaded top 100 search queries for ASIN: ${sqpAsin}`);
    }, 1000);
  };

  const handleToggleSearchQuery = (id: string) => {
    setSearchQueryResults(prev =>
      prev.map(q => q.id === id ? { ...q, selected: !q.selected } : q)
    );
  };

  const handleSelectAllSearchQueries = (checked: boolean) => {
    setSearchQueryResults(prev =>
      prev.map(q => ({ ...q, selected: checked }))
    );
  };

  const moveSQColumn = (dragIndex: number, hoverIndex: number) => {
    setSqColumnOrder(prev => {
      const newOrder = [...prev];
      const [removed] = newOrder.splice(dragIndex, 1);
      newOrder.splice(hoverIndex, 0, removed);
      return newOrder;
    });
  };

  const handleCreateAdFromQueries = () => {
    const selectedQueries = searchQueryResults.filter(q => q.selected);
    if (selectedQueries.length === 0) {
      toast.error("Please select at least one search query");
      return;
    }

    // Pre-populate create campaign dialog with selected keywords
    const selectedKeywordStrings = selectedQueries.map(q => q.searchTerm);
    setKeywords(prevKeywords => {
      const newKeywords = selectedKeywordStrings.map(kw => ({
        keyword: kw,
        searchVolume: 0,
        purchaseVolume: 0,
        branded: false,
        selected: true
      }));
      return [...prevKeywords, ...newKeywords];
    });

    setNewCampaign(prev => ({
      ...prev,
      sku: sqpAsin
    }));

    setShowCreateCampaign(true);
    setCreateCampaignStep(1);
    setShowAddToAdDialog(false);
    
    // Show success message with keyword details
    const keywordPreview = selectedQueries.slice(0, 3).map(q => q.searchTerm).join(", ");
    const moreText = selectedQueries.length > 3 ? ` and ${selectedQueries.length - 3} more` : "";
    toast.success(
      `✓ ${selectedQueries.length} keyword${selectedQueries.length === 1 ? '' : 's'} added to campaign builder`,
      {
        description: `${keywordPreview}${moreText}`,
        duration: 4000,
      }
    );
  };

  const handleAddToExistingCampaign = (campaignId: string) => {
    const selectedQueries = searchQueryResults.filter(q => q.selected);
    if (selectedQueries.length === 0) {
      toast.error("Please select at least one search query");
      return;
    }

    let campaignName = "";
    setCampaigns(prev =>
      prev.map(c => {
        if (c.id === campaignId) {
          campaignName = c.productName;
          const newKeywords = selectedQueries.map(q => q.searchTerm);
          return {
            ...c,
            keywords: [...(c.keywords || []), ...newKeywords]
          };
        }
        return c;
      })
    );

    setShowAddToAdDialog(false);
    
    // Show success message with campaign and keyword details
    const keywordPreview = selectedQueries.slice(0, 3).map(q => q.searchTerm).join(", ");
    const moreText = selectedQueries.length > 3 ? ` and ${selectedQueries.length - 3} more` : "";
    toast.success(
      `✓ ${selectedQueries.length} keyword${selectedQueries.length === 1 ? '' : 's'} added to campaign`,
      {
        description: `Campaign: ${campaignName}\nKeywords: ${keywordPreview}${moreText}`,
        duration: 4000,
      }
    );
  };

  // Generate week options for the last 2 years
  const generateWeekOptions = () => {
    const weeks = [];
    const currentDate = new Date();
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(currentDate.getFullYear() - 2);

    let date = new Date(twoYearsAgo);
    while (date <= currentDate) {
      const weekStart = new Date(date);
      const weekEnd = new Date(date);
      weekEnd.setDate(weekEnd.getDate() + 6);

      weeks.push({
        value: `${weekStart.toISOString().split('T')[0]}`,
        label: `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
      });

      date.setDate(date.getDate() + 7);
    }

    return weeks.reverse().slice(0, 104); // Last 2 years of weeks (approx 104 weeks)
  };

  const weekOptions = generateWeekOptions();

  // Get top 25 queries sorted by Total Count
  const top25Queries = [...searchQueryResults]
    .sort((a, b) => b.totalCount - a.totalCount)
    .slice(0, 25);

  // Show Bulk Campaign Manager if active
  if (showBulkManager) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        {bulkManagerType === 'sponsored-products' ? (
          <BulkCampaignManager 
            onBack={() => setShowBulkManager(false)}
            onApplyChanges={handleBulkCampaignsApply}
          />
        ) : bulkManagerType === 'sponsored-brands' ? (
          <BulkSponsoredBrandsManager 
            onBack={() => setShowBulkManager(false)}
            onApplyChanges={handleBulkCampaignsApply}
          />
        ) : (
          <BulkSponsoredDisplayManager 
            onBack={() => setShowBulkManager(false)}
            onApplyChanges={handleBulkCampaignsApply}
          />
        )}
      </Suspense>
    );
  }

  return (
    <div className="h-screen overflow-y-auto bg-background">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl">Advertising Console</h1>
              <p className="text-sm text-muted-foreground">Manage campaigns and analyze search performance</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "campaigns" && (
              <>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-[180px]">
                    <Calendar className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Today">Today</SelectItem>
                    <SelectItem value="Yesterday">Yesterday</SelectItem>
                    <SelectItem value="Last 7 days">Last 7 days</SelectItem>
                    <SelectItem value="Last 14 days">Last 14 days</SelectItem>
                    <SelectItem value="Last 30 days">Last 30 days</SelectItem>
                    <SelectItem value="Last 60 days">Last 60 days</SelectItem>
                    <SelectItem value="Last 90 days">Last 90 days</SelectItem>
                    <SelectItem value="This month">This month</SelectItem>
                    <SelectItem value="Last month">Last month</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button onClick={() => onNavigate?.('admin')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Marketplace OAuth
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Bulk Upload
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => {
                      setBulkManagerType('sponsored-products');
                      setShowBulkManager(true);
                    }}>
                      Sponsored Products Campaigns
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setBulkManagerType('sponsored-brands');
                      setShowBulkManager(true);
                    }}>
                      Sponsored Brands Campaigns
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setBulkManagerType('sponsored-display');
                      setShowBulkManager(true);
                    }}>
                      Sponsored Display Campaigns
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button onClick={() => {
                  setShowCreateCampaign(true);
                  setCreateCampaignStep(1);
                }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Campaign
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList>
              <TabsTrigger value="campaigns" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Campaign Manager
              </TabsTrigger>
              <TabsTrigger value="search-analytics" className="gap-2">
                <Target className="h-4 w-4" />
                Search Query Performance
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <div className="p-6 space-y-6 h-full overflow-y-auto">
          {/* Campaign Manager Tab */}
          <TabsContent value="campaigns" className="mt-0 space-y-6" hidden={activeTab !== "campaigns"}>
        {/* Key Metrics Cards */}
        <div className="grid grid-cols-7 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Impressions</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">{totalImpressions.toLocaleString()}</div>
            <div className="text-xs text-green-600">+12.5% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Clicks</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">{totalClicks.toLocaleString()}</div>
            <div className="text-xs text-green-600">+8.3% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">CTR</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">{totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : 0}%</div>
            <div className="text-xs text-green-600">+3.2% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Spend</span>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-2xl mb-1">${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="text-xs text-red-600">+15.7% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Orders</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">{totalOrders.toLocaleString()}</div>
            <div className="text-xs text-green-600">+18.4% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Sales</span>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">${totalSales.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
            <div className="text-xs text-green-600">+21.6% vs prev period</div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">ACOS</span>
              <TrendingDown className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl mb-1">{avgAcos.toFixed(2)}%</div>
            <div className="text-xs text-green-600">-2.8% vs prev period</div>
          </Card>
        </div>

        {/* Performance Chart */}
        <Card className="p-6">
          <h3 className="text-lg mb-4">Performance Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <RechartsTooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="impressions" stroke="#8884d8" name="Impressions" />
              <Line yAxisId="left" type="monotone" dataKey="clicks" stroke="#82ca9d" name="Clicks" />
              <Line yAxisId="right" type="monotone" dataKey="sales" stroke="#ffc658" name="Sales ($)" />
              <Line yAxisId="right" type="monotone" dataKey="spend" stroke="#ff7c7c" name="Spend ($)" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Campaign Type Filters */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Campaign type:</span>
          {['Sponsored Products', 'Sponsored Brands', 'Sponsored Display'].map(type => (
            <Badge
              key={type}
              variant={selectedCampaignTypes.includes(type) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => handleToggleCampaignType(type)}
            >
              {type}
              {selectedCampaignTypes.includes(type) && (
                <X className="ml-1 h-3 w-3" />
              )}
            </Badge>
          ))}
        </div>

        {/* Search and Filters */}
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search campaigns by product name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t grid grid-cols-4 gap-4">
              <div>
                <Label className="mb-2 block">Region</Label>
                <div className="space-y-2">
                  {['US', 'UK', 'CA'].map(region => (
                    <div key={region} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedRegions.includes(region)}
                        onCheckedChange={() => handleToggleRegion(region)}
                      />
                      <Label className="cursor-pointer">{region}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Marketplace</Label>
                <div className="space-y-2">
                  {['Amazon', 'eBay', 'Walmart'].map(marketplace => (
                    <div key={marketplace} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedMarketplaces.includes(marketplace)}
                        onCheckedChange={() => handleToggleMarketplace(marketplace)}
                      />
                      <Label className="cursor-pointer">{marketplace}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Status</Label>
                <div className="space-y-2">
                  {['active', 'paused', 'pending', 'archived'].map(status => (
                    <div key={status} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={() => handleToggleStatus(status)}
                      />
                      <Label className="cursor-pointer capitalize">{status}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-end">
                <Button variant="outline" onClick={handleClearFilters} className="w-full">
                  Clear All Filters
                </Button>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {activeFiltersCount > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {selectedRegions.map(region => (
                  <Badge key={region} variant="secondary">
                    Region: {region}
                    <X
                      className="ml-1 h-3 w-3 cursor-pointer"
                      onClick={() => handleToggleRegion(region)}
                    />
                  </Badge>
                ))}
                {selectedMarketplaces.map(marketplace => (
                  <Badge key={marketplace} variant="secondary">
                    Marketplace: {marketplace}
                    <X
                      className="ml-1 h-3 w-3 cursor-pointer"
                      onClick={() => handleToggleMarketplace(marketplace)}
                    />
                  </Badge>
                ))}
                {selectedStatuses.map(status => (
                  <Badge key={status} variant="secondary">
                    Status: {status}
                    <X
                      className="ml-1 h-3 w-3 cursor-pointer"
                      onClick={() => handleToggleStatus(status)}
                    />
                  </Badge>
                ))}
                {selectedCampaignTypes.map(type => (
                  <Badge key={type} variant="secondary">
                    Type: {type}
                    <X
                      className="ml-1 h-3 w-3 cursor-pointer"
                      onClick={() => handleToggleCampaignType(type)}
                    />
                  </Badge>
                ))}
                <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                  Clear all
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Campaigns Table */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg">Campaigns</h3>
              <p className="text-sm text-muted-foreground">
                Showing {sortedCampaigns.length} of {campaigns.length} campaigns
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selectedCampaigns.length > 0 && (
                <>
                  <Button size="sm" variant="outline" onClick={() => handleBulkAction("activate")}>
                    <Play className="mr-2 h-4 w-4" />
                    Activate
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkAction("pause")}>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkAction("archive")}>
                    <Archive className="mr-2 h-4 w-4" />
                    Archive
                  </Button>
                </>
              )}
              <Button size="sm" variant="outline" onClick={() => setShowColumnCustomizer(true)}>
                <Settings className="mr-2 h-4 w-4" />
                Customize Columns
              </Button>
              <Button size="sm" variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedCampaigns.length === sortedCampaigns.length && sortedCampaigns.length > 0}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedCampaigns(sortedCampaigns.map(c => c.id));
                        } else {
                          setSelectedCampaigns([]);
                        }
                      }}
                    />
                  </TableHead>
                  {visibleColumns.map((col) => (
                    <TableHead
                      key={col.id}
                      className={col.key !== 'status' && col.key !== 'productName' && col.key !== 'sku' ? "cursor-pointer" : ""}
                      onClick={() => col.key !== 'status' && col.key !== 'productName' && col.key !== 'sku' && handleSort(col.key as string)}
                    >
                      <div className="flex items-center gap-1">
                        {col.label}
                        {sortColumn === col.key && (sortDirection === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                      </div>
                    </TableHead>
                  ))}
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedCampaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedCampaigns.includes(campaign.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedCampaigns(prev => [...prev, campaign.id]);
                          } else {
                            setSelectedCampaigns(prev => prev.filter(id => id !== campaign.id));
                          }
                        }}
                      />
                    </TableCell>
                    {visibleColumns.map((col) => (
                      <TableCell key={col.id}>
                        {col.key === 'status' ? (
                          <>
                            {campaign.status === "active" && (
                              <Badge variant="default" className="bg-green-600">
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Active
                              </Badge>
                            )}
                            {campaign.status === "paused" && (
                              <Badge variant="destructive">
                                <Pause className="mr-1 h-3 w-3" />
                                Paused
                              </Badge>
                            )}
                            {campaign.status === "pending" && (
                              <Badge variant="secondary">
                                <AlertCircle className="mr-1 h-3 w-3" />
                                Pending
                              </Badge>
                            )}
                            {campaign.status === "archived" && (
                              <Badge variant="outline">
                                <Archive className="mr-1 h-3 w-3" />
                                Archived
                              </Badge>
                            )}
                          </>
                        ) : col.key === 'productName' ? (
                          <span className="max-w-[200px] truncate block">{campaign.productName}</span>
                        ) : col.key === 'campaignType' ? (
                          campaign.campaignType ? (
                            <Badge variant="outline">{campaign.campaignType}</Badge>
                          ) : '-'
                        ) : col.key === 'region' || col.key === 'marketplace' ? (
                          <Badge variant="outline">{campaign[col.key]}</Badge>
                        ) : col.key === 'acos' ? (
                          <span className={campaign.acos < 3 ? "text-green-600" : campaign.acos < 5 ? "text-orange-600" : "text-red-600"}>
                            {formatValue(campaign[col.key], col.format)}
                          </span>
                        ) : (
                          formatValue(campaign[col.key], col.format)
                        )}
                      </TableCell>
                    ))}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button size="sm" variant="ghost">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>View Details</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        {/* Show pause button for active campaigns */}
                        {campaign.status === "active" && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setCampaigns(prev =>
                                      prev.map(c =>
                                        c.id === campaign.id ? { ...c, status: "paused" } : c
                                      )
                                    );
                                    toast.success("Campaign paused");
                                  }}
                                >
                                  <Pause className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Pause Campaign</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        {/* Show play button for all non-active, non-archived campaigns */}
                        {campaign.status !== "active" && campaign.status !== "archived" && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setCampaigns(prev =>
                                      prev.map(c =>
                                        c.id === campaign.id ? { ...c, status: "active" } : c
                                      )
                                    );
                                    toast.success("Campaign activated");
                                  }}
                                >
                                  <Play className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Activate Campaign</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        {campaign.status !== "archived" && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setCampaigns(prev =>
                                      prev.map(c =>
                                        c.id === campaign.id ? { ...c, status: "archived" } : c
                                      )
                                    );
                                    toast.success("Campaign archived");
                                  }}
                                >
                                  <Archive className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Archive Campaign</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDuplicateCampaign(campaign.id)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Duplicate Campaign</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteCampaign(campaign.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>Delete Campaign</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
        </TabsContent>

        {/* Search Query Performance Tab */}
        <TabsContent value="search-analytics" className="mt-0 space-y-6" hidden={activeTab !== "search-analytics"}>
          {/* ASIN Input and Date Range Selection */}
          <Card className="p-6">
            <h3 className="text-lg mb-4">Amazon Brand Analytics - Search Query Performance</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Analyze the top search queries driving purchases for your ASIN
            </p>

            <div className="grid grid-cols-2 gap-6">
              {/* Left Column - ASIN Input */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="sqp-asin">ASIN</Label>
                  <Input
                    id="sqp-asin"
                    placeholder="Enter ASIN (e.g., B08N5WRWNW)"
                    value={sqpAsin}
                    onChange={(e) => setSqpAsin(e.target.value.toUpperCase())}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Right Column - Date Range Selection */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="reporting-range">Reporting Range</Label>
                  <Select
                    value={sqpReportingRange}
                    onValueChange={(value: any) => setSqpReportingRange(value)}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Weekly Selection */}
                {sqpReportingRange === "weekly" && (
                  <div>
                    <Label htmlFor="sqp-week">Select Week</Label>
                    <Select value={sqpWeek} onValueChange={setSqpWeek}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select a week within the last 2 years" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {weekOptions.map((week) => (
                          <SelectItem key={week.value} value={week.value}>
                            {week.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Monthly Selection */}
                {sqpReportingRange === "monthly" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sqp-year">Year</Label>
                      <Select value={sqpYear} onValueChange={setSqpYear}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={new Date().getFullYear().toString()}>
                            {new Date().getFullYear()}
                          </SelectItem>
                          <SelectItem value={(new Date().getFullYear() - 1).toString()}>
                            {new Date().getFullYear() - 1}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="sqp-month">Month</Label>
                      <Select value={sqpMonth} onValueChange={setSqpMonth}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">January</SelectItem>
                          <SelectItem value="2">February</SelectItem>
                          <SelectItem value="3">March</SelectItem>
                          <SelectItem value="4">April</SelectItem>
                          <SelectItem value="5">May</SelectItem>
                          <SelectItem value="6">June</SelectItem>
                          <SelectItem value="7">July</SelectItem>
                          <SelectItem value="8">August</SelectItem>
                          <SelectItem value="9">September</SelectItem>
                          <SelectItem value="10">October</SelectItem>
                          <SelectItem value="11">November</SelectItem>
                          <SelectItem value="12">December</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Quarterly Selection */}
                {sqpReportingRange === "quarterly" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sqp-year-q">Year</Label>
                      <Select value={sqpYear} onValueChange={setSqpYear}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={new Date().getFullYear().toString()}>
                            {new Date().getFullYear()}
                          </SelectItem>
                          <SelectItem value={(new Date().getFullYear() - 1).toString()}>
                            {new Date().getFullYear() - 1}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="sqp-quarter">Quarter</Label>
                      <Select value={sqpQuarter} onValueChange={setSqpQuarter}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Q1">Q1 (Jan - Mar)</SelectItem>
                          <SelectItem value="Q2">Q2 (Apr - Jun)</SelectItem>
                          <SelectItem value="Q3">Q3 (Jul - Sep)</SelectItem>
                          <SelectItem value="Q4">Q4 (Oct - Dec)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <Button onClick={handleApplySQP} disabled={sqpLoading}>
                {sqpLoading ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Apply"
                )}
              </Button>
              {searchQueryResults.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Showing top 25 of 100 search queries for ASIN: <span className="font-medium">{sqpAsin}</span>
                </p>
              )}
            </div>
          </Card>

          {/* Search Query Results Table */}
          {searchQueryResults.length > 0 && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg">Top Search Queries by Total Count</h3>
                  <p className="text-sm text-muted-foreground">
                    Select keywords to create or add to advertising campaigns
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {searchQueryResults.filter(q => q.selected).length > 0 && (
                    <Button onClick={() => setShowAddToAdDialog(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Use Selected Keywords ({searchQueryResults.filter(q => q.selected).length})
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </div>
              </div>

              <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                <GripVertical className="h-4 w-4" />
                <span>Drag column headers to reorder</span>
              </div>
              <div className="overflow-x-auto">
                <DndProvider backend={HTML5Backend}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {sqColumnOrder.map((colId, index) => {
                          if (colId === 'select') {
                            return (
                              <DraggableHeader key="select" id="select" index={index} moveColumn={moveSQColumn} className="w-[50px]">
                                <Checkbox
                                  checked={top25Queries.length > 0 && top25Queries.every(q => q.selected)}
                                  onCheckedChange={(checked) => {
                                    const top25Ids = top25Queries.map(q => q.id);
                                    setSearchQueryResults(prev =>
                                      prev.map(q => 
                                        top25Ids.includes(q.id) ? { ...q, selected: !!checked } : q
                                      )
                                    );
                                  }}
                                />
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'rank') {
                            return (
                              <DraggableHeader key="rank" id="rank" index={index} moveColumn={moveSQColumn}>
                                Rank
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'searchTerm') {
                            return (
                              <DraggableHeader key="searchTerm" id="searchTerm" index={index} moveColumn={moveSQColumn}>
                                Search Term
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'type') {
                            return (
                              <DraggableHeader key="type" id="type" index={index} moveColumn={moveSQColumn}>
                                <div className="flex items-center gap-1">
                                  Type
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <AlertCircle className="h-3 w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Branded keywords contain a brand name, generic keywords don't
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'searchVolume') {
                            return (
                              <DraggableHeader key="searchVolume" id="searchVolume" index={index} moveColumn={moveSQColumn} className="text-right">
                                <div className="flex items-center justify-end gap-1">
                                  Search Volume
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <AlertCircle className="h-3 w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Estimated monthly search volume for this term
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'totalCount') {
                            return (
                              <DraggableHeader key="totalCount" id="totalCount" index={index} moveColumn={moveSQColumn} className="text-right">
                                <div className="flex items-center justify-end gap-1">
                                  Total Count
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <AlertCircle className="h-3 w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Total purchases from this search term across all products
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </DraggableHeader>
                            );
                          }
                          if (colId === 'asinCount') {
                            return (
                              <DraggableHeader key="asinCount" id="asinCount" index={index} moveColumn={moveSQColumn} className="text-right">
                                <div className="flex items-center justify-end gap-1">
                                  ASIN Count
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <AlertCircle className="h-3 w-3 text-muted-foreground" />
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Purchases specifically for your ASIN from this search term
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                </div>
                              </DraggableHeader>
                            );
                          }
                          return null;
                        })}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                    {top25Queries.map((query, queryIndex) => {
                      return (
                        <TableRow key={query.id} className={query.selected ? "bg-accent" : ""}>
                          {sqColumnOrder.map((colId) => {
                            if (colId === 'select') {
                              return (
                                <TableCell key="select">
                                  <Checkbox
                                    checked={query.selected}
                                    onCheckedChange={() => handleToggleSearchQuery(query.id)}
                                  />
                                </TableCell>
                              );
                            }
                            if (colId === 'rank') {
                              return (
                                <TableCell key="rank">
                                  <Badge variant="secondary">#{queryIndex + 1}</Badge>
                                </TableCell>
                              );
                            }
                            if (colId === 'searchTerm') {
                              return (
                                <TableCell key="searchTerm" className="font-medium">
                                  {query.searchTerm}
                                </TableCell>
                              );
                            }
                            if (colId === 'type') {
                              return (
                                <TableCell key="type">
                                  <Badge variant={query.branded ? "default" : "outline"} className={query.branded ? "bg-blue-600" : ""}>
                                    {query.branded ? "Branded" : "Generic"}
                                  </Badge>
                                </TableCell>
                              );
                            }
                            if (colId === 'searchVolume') {
                              return (
                                <TableCell key="searchVolume" className="text-right">
                                  {query.searchVolume.toLocaleString()}
                                </TableCell>
                              );
                            }
                            if (colId === 'totalCount') {
                              return (
                                <TableCell key="totalCount" className="text-right">
                                  {query.totalCount.toLocaleString()}
                                </TableCell>
                              );
                            }
                            if (colId === 'asinCount') {
                              return (
                                <TableCell key="asinCount" className="text-right">
                                  {query.asinCount.toLocaleString()}
                                </TableCell>
                              );
                            }
                            return null;
                          })}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                </DndProvider>
              </div>
            </Card>
          )}

          {/* Empty State */}
          {searchQueryResults.length === 0 && !sqpLoading && (
            <Card className="p-12">
              <div className="text-center space-y-3">
                <div className="flex justify-center">
                  <div className="rounded-full bg-accent p-6">
                    <Search className="h-12 w-12 text-muted-foreground" />
                  </div>
                </div>
                <h3 className="text-lg">No Search Query Data</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Enter an ASIN and select a reporting range to view the top search queries driving purchases for your product.
                </p>
              </div>
            </Card>
          )}
        </TabsContent>
        </div>
      </Tabs>

      {/* Add Keywords to Campaign Dialog */}
      <AlertDialog open={showAddToAdDialog} onOpenChange={setShowAddToAdDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Add {searchQueryResults.filter(q => q.selected).length} Keyword{searchQueryResults.filter(q => q.selected).length === 1 ? '' : 's'} to Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Would you like to create a new campaign or add these keywords to an existing campaign? Your selections will remain after adding so you can add to multiple campaigns.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-3 my-4">
            <Button
              onClick={handleCreateAdFromQueries}
              className="w-full justify-start"
              variant="outline"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Campaign
            </Button>
            {campaigns.filter(c => c.status !== 'archived').length > 0 && (
              <div className="border-t pt-3 space-y-2">
                <p className="text-sm text-muted-foreground">Or add to existing campaign:</p>
                {campaigns.filter(c => c.status !== 'archived').map(campaign => (
                  <Button
                    key={campaign.id}
                    onClick={() => handleAddToExistingCampaign(campaign.id)}
                    className="w-full justify-start"
                    variant="ghost"
                  >
                    {campaign.productName} ({campaign.marketplace})
                  </Button>
                ))}
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this campaign? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Column Customizer Sheet */}
      <Sheet open={showColumnCustomizer} onOpenChange={setShowColumnCustomizer}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Customize Columns</SheetTitle>
            <SheetDescription>
              Select which columns to display and reorder them as needed.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            {['basic', 'budget', 'impressions', 'clicks', 'spend', 'conversions', 'ntb', 'longterm', 'reach', 'video'].map(category => {
              const categoryColumns = columnConfig.filter(col => col.category === category);
              const categoryLabels: Record<string, string> = {
                basic: 'Basic Information',
                budget: 'Budget & Time',
                impressions: 'Impressions',
                clicks: 'Clicks & Engagement',
                spend: 'Spend & Costs',
                conversions: 'Conversions & Sales',
                ntb: 'New-to-Brand (NTB)',
                longterm: 'Long-term Performance',
                reach: 'Reach Metrics',
                video: 'Video Metrics'
              };

              return (
                <div key={category} className="space-y-3">
                  <h4 className="font-medium">{categoryLabels[category]}</h4>
                  <div className="space-y-2">
                    {categoryColumns.map((col) => (
                      <div key={col.id} className="flex items-center justify-between p-2 border rounded-md hover:bg-accent">
                        <div className="flex items-center gap-3 flex-1">
                          <Checkbox
                            checked={col.visible}
                            onCheckedChange={() => handleToggleColumn(col.id)}
                          />
                          <Label className="cursor-pointer flex-1">{col.label}</Label>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleMoveColumn(col.id, 'up')}
                            disabled={columnConfig.indexOf(col) === 0}
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleMoveColumn(col.id, 'down')}
                            disabled={columnConfig.indexOf(col) === columnConfig.length - 1}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <SheetFooter className="mt-6">
            <Button variant="outline" onClick={handleResetColumns}>
              Reset to Default
            </Button>
            <Button onClick={() => setShowColumnCustomizer(false)}>
              Done
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Create Campaign Dialog */}
      <Sheet open={showCreateCampaign} onOpenChange={setShowCreateCampaign}>
        <SheetContent className="w-[800px] sm:max-w-[800px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Create New Campaign</SheetTitle>
            <SheetDescription>
              {createCampaignStep === 1 && "Set up your campaign details"}
              {createCampaignStep === 2 && "Research and select keywords for your campaign"}
              {createCampaignStep === 3 && "Review and launch your campaign"}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6">
            {/* Step Indicator */}
            <div className="flex items-center justify-between mb-8">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center flex-1">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                    createCampaignStep >= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}>
                    {step}
                  </div>
                  <div className="flex-1 mx-2">
                    {step < 3 && (
                      <div className={`h-1 ${
                        createCampaignStep > step ? 'bg-primary' : 'bg-muted'
                      }`} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Step 1: Campaign Details */}
            {createCampaignStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="campaignType">Campaign Type</Label>
                  <Select
                    value={newCampaign.campaignType}
                    onValueChange={(value) => setNewCampaign({ ...newCampaign, campaignType: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sponsored Products">Sponsored Products</SelectItem>
                      <SelectItem value="Sponsored Brands">Sponsored Brands</SelectItem>
                      <SelectItem value="Sponsored Display">Sponsored Display</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      value={newCampaign.productName}
                      onChange={(e) => setNewCampaign({ ...newCampaign, productName: e.target.value })}
                      placeholder='e.g., Samsung 65" QLED TV'
                    />
                  </div>
                  <div>
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={newCampaign.sku}
                      onChange={(e) => setNewCampaign({ ...newCampaign, sku: e.target.value })}
                      placeholder="e.g., SAMSQ65-4K"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="marketplace">Marketplace</Label>
                    <Select
                      value={newCampaign.marketplace}
                      onValueChange={(value) => setNewCampaign({ ...newCampaign, marketplace: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select marketplace" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Amazon">Amazon</SelectItem>
                        <SelectItem value="eBay">eBay</SelectItem>
                        <SelectItem value="Walmart">Walmart</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="region">Region</Label>
                    <Select
                      value={newCampaign.region}
                      onValueChange={(value) => setNewCampaign({ ...newCampaign, region: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="UK">United Kingdom</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="EU">Europe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="budget">Daily Budget ($)</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={newCampaign.budget}
                      onChange={(e) => setNewCampaign({ ...newCampaign, budget: e.target.value })}
                      placeholder="e.g., 50.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bidAmount">Default Bid Amount ($)</Label>
                    <Input
                      id="bidAmount"
                      type="number"
                      value={newCampaign.bidAmount}
                      onChange={(e) => setNewCampaign({ ...newCampaign, bidAmount: e.target.value })}
                      placeholder="e.g., 0.75"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Keyword Research */}
            {createCampaignStep === 2 && (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MousePointerClick className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">Keyword Research Tool</h4>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                        Select high-performing keywords for your {newCampaign.campaignType} campaign. 
                        Choose keywords with good search volume and purchase intent.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search keywords or enter custom keywords..."
                    value={keywordSearch}
                    onChange={(e) => setKeywordSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {keywords.filter(k => k.selected).length} keywords selected
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setKeywords(keywords.map(k => ({ ...k, selected: true })));
                      }}
                    >
                      Select All
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setKeywords(keywords.map(k => ({ ...k, selected: false })));
                      }}
                    >
                      Deselect All
                    </Button>
                  </div>
                </div>

                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]"></TableHead>
                        <TableHead>Keyword</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Search Volume</TableHead>
                        <TableHead>Purchase Volume</TableHead>
                        <TableHead>Opportunity Score</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {keywords
                        .filter(k => !keywordSearch || k.keyword.toLowerCase().includes(keywordSearch.toLowerCase()))
                        .map((keyword, index) => {
                          const opportunityScore = Math.round((keyword.purchaseVolume / keyword.searchVolume) * 100);
                          return (
                            <TableRow key={index}>
                              <TableCell>
                                <Checkbox
                                  checked={keyword.selected}
                                  onCheckedChange={() => {
                                    setKeywords(keywords.map((k, i) => 
                                      i === index ? { ...k, selected: !k.selected } : k
                                    ));
                                  }}
                                />
                              </TableCell>
                              <TableCell className="font-medium">{keyword.keyword}</TableCell>
                              <TableCell>
                                <Badge variant={keyword.branded ? "default" : "outline"}>
                                  {keyword.branded ? "Branded" : "Generic"}
                                </Badge>
                              </TableCell>
                              <TableCell>{keyword.searchVolume.toLocaleString()}</TableCell>
                              <TableCell>{keyword.purchaseVolume.toLocaleString()}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${
                                        opportunityScore >= 7 ? 'bg-green-500' : 
                                        opportunityScore >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                                      }`}
                                      style={{ width: `${opportunityScore}%` }}
                                    />
                                  </div>
                                  <span className="text-sm text-muted-foreground w-12">
                                    {opportunityScore}%
                                  </span>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {createCampaignStep === 3 && (
              <div className="space-y-6">
                <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-100">Campaign Ready to Launch</h4>
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        Review your campaign settings below and click "Launch Campaign" to activate.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-3">Campaign Details</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Campaign Type:</span>
                          <p className="font-medium">{newCampaign.campaignType}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Product:</span>
                          <p className="font-medium">{newCampaign.productName || 'Not set'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">SKU:</span>
                          <p className="font-medium">{newCampaign.sku || 'Not set'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Marketplace:</span>
                          <p className="font-medium">{newCampaign.marketplace || 'Not set'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Region:</span>
                          <p className="font-medium">{newCampaign.region || 'Not set'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Daily Budget:</span>
                          <p className="font-medium">${newCampaign.budget || '0.00'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Default Bid:</span>
                          <p className="font-medium">${newCampaign.bidAmount || '0.00'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <h4 className="font-medium mb-3">Selected Keywords ({keywords.filter(k => k.selected).length})</h4>
                      <div className="flex flex-wrap gap-2">
                        {keywords.filter(k => k.selected).map((keyword, index) => (
                          <Badge key={index} variant="secondary">
                            {keyword.keyword}
                          </Badge>
                        ))}
                        {keywords.filter(k => k.selected).length === 0 && (
                          <p className="text-sm text-muted-foreground">No keywords selected</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>

          <SheetFooter className="mt-6">
            {createCampaignStep > 1 && (
              <Button
                variant="outline"
                onClick={() => setCreateCampaignStep(createCampaignStep - 1)}
              >
                Back
              </Button>
            )}
            {createCampaignStep < 3 ? (
              <Button
                onClick={() => setCreateCampaignStep(createCampaignStep + 1)}
                disabled={
                  createCampaignStep === 1 &&
                  (!newCampaign.productName || !newCampaign.sku || !newCampaign.marketplace || !newCampaign.region || !newCampaign.budget)
                }
              >
                Continue
              </Button>
            ) : (
              <Button
                onClick={() => {
                  const selectedKeywords = keywords.filter(k => k.selected).map(k => k.keyword);
                  const newCampaignData: Campaign = {
                    id: `cam-${Date.now()}`,
                    sku: newCampaign.sku,
                    productName: newCampaign.productName,
                    region: newCampaign.region,
                    marketplace: newCampaign.marketplace,
                    campaignType: newCampaign.campaignType,
                    status: 'pending',
                    keywords: selectedKeywords,
                    budget: parseFloat(newCampaign.budget),
                    impressions: 0,
                    clicks: 0,
                    spend: 0,
                    conversions: 0,
                    revenue: 0,
                    acos: 0,
                  };
                  setCampaigns([...campaigns, newCampaignData]);
                  setShowCreateCampaign(false);
                  setCreateCampaignStep(1);
                  setNewCampaign({
                    productName: '',
                    sku: '',
                    marketplace: '',
                    region: '',
                    campaignType: 'Sponsored Products',
                    budget: '',
                    bidAmount: '',
                  });
                  setKeywords(mockKeywords);
                  toast.success("Campaign created successfully!");
                }}
              >
                Launch Campaign
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
