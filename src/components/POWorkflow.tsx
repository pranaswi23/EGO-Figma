import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Checkbox } from "./ui/checkbox";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  ArrowLeft, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Send, 
  Edit, 
  Eye,
  AlertCircle,
  Building2,
  Package,
  DollarSign,
  Calendar,
  Mail,
  Download,
  RefreshCw,
  Truck,
  FileCheck,
  CreditCard,
  Plus,
  PackageCheck,
  ShoppingCart,
  ExternalLink,
  MapPin,
  Brain,
  Sparkles
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { PORecommendationCard, PORecommendationData } from "./PORecommendationCard";
import { PORecommendationEngine } from "../utils/poRecommendationEngine";
import { usePOStatus } from "../contexts/POStatusContext";

interface POWorkflowProps {
  onBack: () => void;
  initialSection?: POWorkflowSection;
  initialBrandId?: string;
  productInfo?: {
    sku: string;
    productName: string;
    reorderQuantity: number;
    currentStock: number;
    reorderPoint: number;
    avgDailySales?: number;
    leadTimeDays?: number;
    caseQuantity?: number;
    unitPrice?: number;
    cogs?: number;
  };
}

type POWorkflowSection = 'create' | 'review' | 'financial-approval' | 'partial' | 'submit-vendor' | 'awaiting' | 'arrange-shipping' | 'in-transit' | 'partial-received' | 'invoice' | 'pay' | 'complete';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  brandName: string;
  brandId: string;
  vendors: string[];
  createdDate: string;
  totalValue: number;
  itemCount: number;
  status: POWorkflowSection;
  createdBy: string;
  createdByAI?: boolean;
  reviewedBy?: string;
  reviewDate?: string;
  sentToFinancialBy?: string;
  sentToFinancialDate?: string;
  financialApprovedBy?: string;
  financialApprovalDate?: string;
  partialApprovalDate?: string;
  resubmittedToFinancialDate?: string;
  sentToVendorBy?: string;
  sentDate?: string;
  vendorConfirmedBy?: string;
  confirmedDate?: string;
  shippingArrangedBy?: string;
  shippingInstructions?: string;
  shippingArrangedDate?: string;
  inTransitBy?: string;
  inTransitDate?: string;
  trackingNumber?: string;
  trackingCarrier?: 'FedEx' | 'UPS' | 'DHL' | 'USPS' | 'Other';
  trackingUrl?: string;
  partiallyReceivedBy?: string;
  partiallyReceivedDate?: string;
  fullReceivedBy?: string;
  receivedDate?: string;
  invoiceGeneratedBy?: string;
  invoiceGeneratedDate?: string;
  invoiceVerifiedBy?: string;
  invoiceVerifiedDate?: string;
  paidBy?: string;
  paidDate?: string;
  completedDate?: string;
  rejectionReason?: string;
  items: POItem[];
  notes?: string;
  invoiceNumber?: string;
  invoiceAmount?: number;
  paymentStatus?: 'unpaid' | 'paid';
}

interface POItem {
  sku: string;
  productName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

const mockVendors = [
  { id: '1', name: 'Samsung Global Supply', email: 'orders@samsung-supply.com' },
  { id: '2', name: 'LG Supply Chain', email: 'orders@lg-supply.com' },
  { id: '3', name: 'Sony Global Logistics', email: 'orders@sony-logistics.com' },
  { id: '4', name: 'Panasonic Supply Co.', email: 'orders@panasonic-supply.com' }
];

const mockBrands = [
  { 
    id: '1', 
    name: 'Samsung Electronics', 
    ein: 'EIN-123-456-789',
    representative: { name: 'Michael Chen', email: 'mchen@samsung-rep.com', title: 'Brand Representative' }
  },
  { 
    id: '2', 
    name: 'LG Electronics', 
    ein: 'EIN-234-567-890',
    representative: { name: 'Sarah Johnson', email: 'sjohnson@lg-rep.com', title: 'Brand Representative' }
  },
  { 
    id: '3', 
    name: 'Sony Corporation', 
    ein: 'EIN-345-678-901',
    representative: { name: 'David Martinez', email: 'dmartinez@sony-rep.com', title: 'Brand Representative' }
  },
  { 
    id: '4', 
    name: 'Panasonic', 
    ein: 'EIN-456-789-012',
    representative: { name: 'Emily Nakamura', email: 'enakamura@panasonic-rep.com', title: 'Brand Representative' }
  }
];

// Automatic recipients for all P.Os
const AUTOMATIC_RECIPIENTS = {
  patterson: {
    name: 'Patterson',
    email: 'patterson@epicglobal.com',
    title: 'P.O Coordinator'
  }
};

const initialMockPOs: PurchaseOrder[] = [
  {
    id: 'po-001',
    poNumber: 'PO-2025-001',
    brandName: 'Samsung Electronics',
    brandId: '1',
    vendors: [],
    createdDate: '2025-10-13',
    totalValue: 125000,
    itemCount: 3,
    status: 'review',
    createdBy: 'John Doe',
    items: [
      { sku: 'SAMSQ65-4K', productName: '65" UHD Samsung Television', quantity: 100, unitCost: 425, totalCost: 42500 },
      { sku: 'SAMSQ55-4K', productName: '55" UHD Samsung Television', quantity: 150, unitCost: 325, totalCost: 48750 },
      { sku: 'SAM-SB-Q800', productName: 'Samsung Q800 Soundbar', quantity: 180, unitCost: 185, totalCost: 33300 }
    ],
    notes: 'Q4 inventory restock for holiday season'
  },
  {
    id: 'po-ai-001',
    poNumber: 'PO-2025-AI-001',
    brandName: 'Samsung Electronics',
    brandId: '1',
    vendors: [],
    createdDate: '2025-10-15',
    totalValue: 89700,
    itemCount: 1,
    status: 'review',
    createdBy: 'AI System',
    createdByAI: true,
    items: [
      { sku: 'SAMSQ65-4K', productName: '65" UHD Samsung Television', quantity: 138, unitCost: 650, totalCost: 89700 }
    ],
    notes: '🤖 AUTO-CREATED: Product hit reorder point (Current: 5 units | Reorder Point: 123 units). AI calculated optimal order: 69 cases (138 units) based on 30-day lead time and 3.3 units/day sales rate. Case quantity: 2 units/case.'
  },
  {
    id: 'po-ai-002',
    poNumber: 'PO-2025-AI-002',
    brandName: 'Samsung Electronics',
    brandId: '1',
    vendors: [],
    createdDate: '2025-10-15',
    totalValue: 4475,
    itemCount: 1,
    status: 'review',
    createdBy: 'AI System',
    createdByAI: true,
    items: [
      { sku: 'WBH-PREM-001', productName: 'Wireless Bluetooth Headphones', quantity: 50, unitCost: 89.50, totalCost: 4475 }
    ],
    notes: '🤖 AUTO-CREATED: Product hit reorder point (Current: 12 units | Reorder Point: 15 units). AI calculated optimal order: 5 cases (50 units) based on lead time and sales rate. Case quantity: 10 units/case.'
  },
  {
    id: 'po-ai-003',
    poNumber: 'PO-2025-AI-003',
    brandName: 'Samsung Electronics',
    brandId: '1',
    vendors: [],
    createdDate: '2025-10-15',
    totalValue: 13500,
    itemCount: 1,
    status: 'review',
    createdBy: 'AI System',
    createdByAI: true,
    items: [
      { sku: 'FTW-HM-001', productName: 'Fitness Tracker Smart Watch', quantity: 300, unitCost: 45.00, totalCost: 13500 }
    ],
    notes: '🤖 AUTO-CREATED: Product hit reorder point (Current: 0 units | Reorder Point: 50 units). CRITICAL: Out of stock! AI calculated optimal order: 15 cases (300 units) based on 30-day lead time and 10 units/day sales rate. Case quantity: 20 units/case.'
  },
  {
    id: 'po-002',
    poNumber: 'PO-2025-002',
    brandName: 'LG Electronics',
    brandId: '2',
    vendors: [],
    createdDate: '2025-10-12',
    totalValue: 98000,
    itemCount: 2,
    status: 'financial-approval',
    createdBy: 'Jane Smith',
    reviewedBy: 'Admin User',
    reviewDate: '2025-10-13',
    items: [
      { sku: 'LG-OLED65', productName: 'LG 65" OLED TV', quantity: 80, unitCost: 850, totalCost: 68000 },
      { sku: 'LG-SN8YG', productName: 'LG Sound Bar SN8YG', quantity: 150, unitCost: 200, totalCost: 30000 }
    ]
  },
  {
    id: 'po-003',
    poNumber: 'PO-2025-003',
    brandName: 'Sony Corporation',
    brandId: '3',
    vendors: ['Sony Global Logistics'],
    createdDate: '2025-10-11',
    totalValue: 75000,
    itemCount: 2,
    status: 'awaiting',
    createdBy: 'Mike Johnson',
    reviewedBy: 'Admin User',
    reviewDate: '2025-10-12',
    financialApprovedBy: 'CFO User',
    financialApprovalDate: '2025-10-12',
    sentDate: '2025-10-13',
    items: [
      { sku: 'SONY-A95K', productName: 'Sony A95K 65" OLED TV', quantity: 50, unitCost: 1200, totalCost: 60000 },
      { sku: 'SONY-WH1000XM5', productName: 'Sony WH-1000XM5 Headphones', quantity: 100, unitCost: 150, totalCost: 15000 }
    ]
  },
  {
    id: 'po-004',
    poNumber: 'PO-2025-004',
    brandName: 'Panasonic',
    brandId: '4',
    vendors: ['Panasonic Supply Co.'],
    createdDate: '2025-10-10',
    totalValue: 52000,
    itemCount: 2,
    status: 'in-transit',
    createdBy: 'Sarah Williams',
    reviewedBy: 'Admin User',
    reviewDate: '2025-10-11',
    financialApprovedBy: 'CFO User',
    financialApprovalDate: '2025-10-11',
    sentDate: '2025-10-11',
    confirmedDate: '2025-10-12',
    shippingArrangedDate: '2025-10-12',
    shippingInstructions: 'Ship to Warehouse A - Dock 3. Handle with care.',
    inTransitDate: '2025-10-12',
    trackingNumber: '1Z999AA10123456784',
    trackingCarrier: 'UPS',
    trackingUrl: 'https://www.ups.com/track?tracknum=1Z999AA10123456784',
    items: [
      { sku: 'PANA-TC65', productName: 'Panasonic 65" 4K TV', quantity: 60, unitCost: 650, totalCost: 39000 },
      { sku: 'PANA-SC-HTB', productName: 'Panasonic Soundbar HTB', quantity: 100, unitCost: 130, totalCost: 13000 }
    ]
  },
  {
    id: 'po-005',
    poNumber: 'PO-2025-005',
    brandName: 'Canon Inc.',
    brandId: '5',
    vendors: ['Canon Global'],
    createdDate: '2025-10-09',
    totalValue: 145000,
    itemCount: 3,
    status: 'pay',
    createdBy: 'David Brown',
    reviewedBy: 'Admin User',
    reviewDate: '2025-10-10',
    financialApprovedBy: 'CFO User',
    financialApprovalDate: '2025-10-10',
    sentDate: '2025-10-10',
    confirmedDate: '2025-10-11',
    shippingArrangedDate: '2025-10-11',
    inTransitDate: '2025-10-11',
    receivedDate: '2025-10-12',
    invoiceGeneratedDate: '2025-10-12',
    invoiceVerifiedDate: '2025-10-12',
    invoiceNumber: 'INV-2025-005',
    invoiceAmount: 145000,
    paymentStatus: 'unpaid',
    items: [
      { sku: 'CANON-R5', productName: 'Canon EOS R5', quantity: 50, unitCost: 2000, totalCost: 100000 },
      { sku: 'CANON-RF24-70', productName: 'Canon RF 24-70mm Lens', quantity: 40, unitCost: 900, totalCost: 36000 },
      { sku: 'CANON-SPLT', productName: 'Canon Speedlite Flash', quantity: 60, unitCost: 150, totalCost: 9000 }
    ]
  }
];

export default function POWorkflow({ onBack, initialSection = 'create', initialBrandId, productInfo }: POWorkflowProps) {
  const { updatePOStatus } = usePOStatus();
  const [activeSection, setActiveSection] = useState<POWorkflowSection>(initialSection);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [actionType, setActionType] = useState<string>('');
  const [actionNotes, setActionNotes] = useState('');
  const [receivedDate, setReceivedDate] = useState('');
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingCarrier, setTrackingCarrier] = useState<'FedEx' | 'UPS' | 'DHL' | 'USPS' | 'Other'>('FedEx');
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(initialMockPOs);
  
  // Pre-fill product if coming from inventory - DON'T pre-fill quantity yet,
  // let the recommendation card handle it
  const initialProducts = {};
  
  // Create P.O form state
  const [selectedBrand, setSelectedBrand] = useState(initialBrandId || '');
  const [selectedProducts, setSelectedProducts] = useState<{ [key: string]: number }>(initialProducts);
  const [poNotes, setPONotes] = useState('');

  // Mock products for creating P.O (costs match inventory COGS)
  const mockProducts = [
    { sku: 'SAMSQ65-4K', name: '65" UHD Samsung Television', cost: 650 },
    { sku: 'SAMSQ55-4K', name: '55" UHD Samsung Television', cost: 325 },
    { sku: 'SAM-SB-Q800', name: 'Samsung Q800 Soundbar', cost: 185 },
    { sku: 'LG-OLED65', name: 'LG 65" OLED TV', cost: 850 },
    { sku: 'LG-SN8YG', name: 'LG Sound Bar SN8YG', cost: 200 }
  ];

  // Filter P.Os by status
  const filterPOsByStatus = (status: POWorkflowSection) => {
    return purchaseOrders.filter(po => po.status === status);
  };

  const handleCreatePO = () => {
    if (!selectedBrand || Object.keys(selectedProducts).length === 0) {
      toast.error('Please select a brand and at least one product');
      return;
    }

    const brand = mockBrands.find(b => b.id === selectedBrand);
    if (!brand) return;

    const items: POItem[] = Object.entries(selectedProducts).map(([sku, qty]) => {
      const product = mockProducts.find(p => p.sku === sku);
      return {
        sku,
        productName: product?.name || sku,
        quantity: qty,
        unitCost: product?.cost || 0,
        totalCost: (product?.cost || 0) * qty
      };
    });

    const totalValue = items.reduce((sum, item) => sum + item.totalCost, 0);
    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2025-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      brandName: brand.name,
      brandId: brand.id,
      vendors: [],
      createdDate: new Date().toISOString().split('T')[0],
      totalValue,
      itemCount: items.length,
      status: 'review',
      createdBy: 'Current User',
      items,
      notes: poNotes
    };

    setPurchaseOrders(prev => [...prev, newPO]);
    toast.success(`P.O ${newPO.poNumber} created successfully! Moving to Review & Approve.`);
    
    // Reset form
    setSelectedProducts({});
    setPONotes('');
    setSelectedBrand('');
    
    // Navigate to review section
    setActiveSection('review');
  };

  const handleSendToFinancialApproval = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'financial-approval' as const,
            reviewedBy: 'Admin User',
            reviewDate: currentDate,
            sentToFinancialBy: 'Admin User',
            sentToFinancialDate: currentDate
          }
        : p
    ));
    
    // Update context so Inventory Management knows this P.O. is no longer in review
    updatePOStatus(po.poNumber, 'financial-approval');
    
    toast.success(`P.O ${po.poNumber} sent to Financial Approval`);
  };

  const handleFinancialApprove = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'submit-vendor' as const,
            financialApprovedBy: 'CFO User',
            financialApprovalDate: currentDate
          }
        : p
    ));
    
    // Update context
    updatePOStatus(po.poNumber, 'awaiting-submission');
    
    toast.success(`P.O ${po.poNumber} financially approved! Ready to send to vendor.`);
    setShowActionDialog(false);
  };

  const handlePartialApprove = (po: PurchaseOrder) => {
    if (!actionNotes.trim()) {
      toast.error('Please provide a reason for partial approval');
      return;
    }
    
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'partial' as const,
            rejectionReason: actionNotes,
            partialApprovalDate: currentDate
          }
        : p
    ));
    toast.success(`P.O ${po.poNumber} sent to Partial Approval for revision`);
    setShowActionDialog(false);
    setActionNotes('');
  };

  const handleResubmitToFinancial = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'financial-approval' as const,
            rejectionReason: undefined,
            resubmittedToFinancialDate: currentDate
          }
        : p
    ));
    toast.success(`P.O ${po.poNumber} resubmitted to Financial Approval`);
    setShowActionDialog(false);
  };

  const handleSendToVendor = (po: PurchaseOrder, vendors: string[]) => {
    if (vendors.length === 0) {
      toast.error('Please select at least one vendor');
      return;
    }

    const vendorNames = vendors.map(id => mockVendors.find(v => v.id === id)?.name).filter(Boolean).join(', ');
    
    // Get brand representative
    const brand = mockBrands.find(b => b.id === po.brandId);
    const brandRep = brand?.representative?.name || 'Brand Representative';
    
    // Build list of all recipients
    const allRecipients = [
      ...vendors.map(id => mockVendors.find(v => v.id === id)?.name).filter(Boolean),
      AUTOMATIC_RECIPIENTS.patterson.name,
      brandRep
    ];
    
    const currentDate = new Date().toISOString().split('T')[0];
    
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'awaiting' as const,
            vendors: vendorNames.split(', '),
            sentToVendorBy: 'Current User',
            sentDate: currentDate
          }
        : p
    ));
    
    // Update context
    updatePOStatus(po.poNumber, 'sent');
    
    toast.success(
      `P.O ${po.poNumber} sent to ${allRecipients.length} recipient${allRecipients.length > 1 ? 's' : ''}`,
      {
        description: `Vendors: ${vendorNames} • ${AUTOMATIC_RECIPIENTS.patterson.name} • ${brandRep}`
      }
    );
    setShowActionDialog(false);
    setSelectedVendors([]);
  };

  const handleConfirmVendor = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'arrange-shipping' as const,
            vendorConfirmedBy: 'Current User',
            confirmedDate: currentDate
          }
        : p
    ));
    toast.success(`Vendor confirmed P.O ${po.poNumber}! Moving to Arrange Shipping.`);
  };

  const generateTrackingUrl = (carrier: string, trackingNumber: string): string => {
    const cleanTracking = trackingNumber.trim();
    switch (carrier) {
      case 'FedEx':
        return `https://www.fedex.com/fedextrack/?trknbr=${cleanTracking}`;
      case 'UPS':
        return `https://www.ups.com/track?tracknum=${cleanTracking}`;
      case 'DHL':
        return `https://www.dhl.com/en/express/tracking.html?AWB=${cleanTracking}`;
      case 'USPS':
        return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${cleanTracking}`;
      default:
        return '#';
    }
  };

  const handleArrangeShipping = (po: PurchaseOrder, instructions: string) => {
    if (!instructions.trim()) {
      toast.error('Please provide shipping instructions');
      return;
    }

    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'in-transit' as const,
            shippingInstructions: instructions,
            shippingArrangedBy: 'Current User',
            shippingArrangedDate: currentDate,
            inTransitBy: 'Current User',
            inTransitDate: currentDate
          }
        : p
    ));
    toast.success(`Shipping arranged for P.O ${po.poNumber}! Now in transit.`);
    setShowActionDialog(false);
    setActionNotes('');
  };

  const handleAddTracking = (po: PurchaseOrder, carrier: string, tracking: string) => {
    if (!tracking.trim()) {
      toast.error('Please enter a tracking number');
      return;
    }

    const trackingUrl = generateTrackingUrl(carrier, tracking);
    
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p,
            trackingNumber: tracking,
            trackingCarrier: carrier as any,
            trackingUrl: trackingUrl
          }
        : p
    ));
    
    toast.success(`Tracking number added for P.O ${po.poNumber}`, {
      description: `${carrier}: ${tracking}`
    });
    setShowActionDialog(false);
    setTrackingNumber('');
    setTrackingCarrier('FedEx');
  };

  const handleReceivedFull = (po: PurchaseOrder, dateReceived: string) => {
    if (!dateReceived) {
      toast.error('Please enter the date when products were received');
      return;
    }

    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'invoice' as const,
            fullReceivedBy: 'Current User',
            receivedDate: dateReceived
          }
        : p
    ));
    toast.success(`P.O ${po.poNumber} fully received! Moving to Invoice Verification.`);
    setShowActionDialog(false);
    setReceivedDate('');
  };

  const handleReceivedPartial = (po: PurchaseOrder, dateReceived: string) => {
    if (!dateReceived) {
      toast.error('Please enter the date when products were received');
      return;
    }

    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'partial-received' as const,
            partiallyReceivedBy: 'Current User',
            partiallyReceivedDate: dateReceived
          }
        : p
    ));
    toast.success(`P.O ${po.poNumber} partially received. Needs review.`);
    setShowActionDialog(false);
    setReceivedDate('');
  };

  const handleVerifyInvoice = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'pay' as const,
            invoiceGeneratedBy: 'Current User',
            invoiceGeneratedDate: currentDate,
            invoiceVerifiedBy: 'Current User',
            invoiceVerifiedDate: currentDate,
            invoiceNumber: `INV-${po.poNumber}`,
            invoiceAmount: po.totalValue,
            paymentStatus: 'unpaid' as const
          }
        : p
    ));
    toast.success(`Invoice verified for P.O ${po.poNumber}! Ready for payment.`);
  };

  const handlePayInvoice = (po: PurchaseOrder) => {
    const currentDate = new Date().toISOString().split('T')[0];
    setPurchaseOrders(prev => prev.map(p => 
      p.id === po.id 
        ? { 
            ...p, 
            status: 'complete' as const,
            paymentStatus: 'paid' as const,
            paidBy: 'Current User',
            paidDate: currentDate,
            completedDate: currentDate
          }
        : p
    ));
    toast.success(`Payment processed for P.O ${po.poNumber}! P.O is now complete.`);
  };

  const getStatusColor = (status: POWorkflowSection) => {
    const colors: Record<POWorkflowSection, string> = {
      'create': 'bg-gray-100 text-gray-800 border-gray-200',
      'review': 'bg-amber-100 text-amber-800 border-amber-200',
      'financial-approval': 'bg-purple-100 text-purple-800 border-purple-200',
      'partial': 'bg-orange-100 text-orange-800 border-orange-200',
      'submit-vendor': 'bg-green-100 text-green-800 border-green-200',
      'awaiting': 'bg-blue-100 text-blue-800 border-blue-200',
      'arrange-shipping': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'in-transit': 'bg-cyan-100 text-cyan-800 border-cyan-200',
      'partial-received': 'bg-orange-100 text-orange-800 border-orange-200',
      'invoice': 'bg-violet-100 text-violet-800 border-violet-200',
      'pay': 'bg-pink-100 text-pink-800 border-pink-200',
      'complete': 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusLabel = (status: POWorkflowSection) => {
    const labels: Record<POWorkflowSection, string> = {
      'create': 'Draft',
      'review': 'Review & Approve',
      'financial-approval': 'Financial Approval',
      'partial': 'Partial Approval',
      'submit-vendor': 'Ready to Send',
      'awaiting': 'Awaiting Confirmation',
      'arrange-shipping': 'Arrange Shipping',
      'in-transit': 'In Transit',
      'partial-received': 'Partially Received',
      'invoice': 'Invoice Verification',
      'pay': 'Payment Required',
      'complete': 'Complete'
    };
    return labels[status];
  };

  const renderPOTable = (pos: PurchaseOrder[], emptyMessage: string, actions?: (po: PurchaseOrder) => React.ReactNode) => (
    <div className="border rounded-lg">
      {pos.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>P.O Number</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total Value</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pos.map((po) => (
              <TableRow key={po.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {po.poNumber}
                    {po.createdByAI && (
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 border-blue-300">
                        🤖 AI Created
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>{po.brandName}</TableCell>
                <TableCell>{po.createdDate}</TableCell>
                <TableCell>{po.itemCount} items</TableCell>
                <TableCell>${po.totalValue.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getStatusColor(po.status)}>
                    {getStatusLabel(po.status)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setSelectedPO(po);
                        setShowDetailsDialog(true);
                      }}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    {actions && actions(po)}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to P.O Management
              </Button>
              <div>
                <h1 className="text-2xl flex items-center gap-2">
                  <FileText className="h-6 w-6 text-primary" />
                  Purchase Order Workflow
                </h1>
                <p className="text-sm text-muted-foreground">
                  Complete P.O lifecycle management - from creation to completion
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex min-h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <div className="w-72 border-r bg-sidebar p-4">
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground mb-3">WORKFLOW STAGES</div>
            
            <Button
              variant={activeSection === 'create' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('create')}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Purchase Order
            </Button>

            <Button
              variant={activeSection === 'review' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('review')}
            >
              <Edit className="h-4 w-4 mr-2" />
              Review & Approve P.O
              {filterPOsByStatus('review').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-amber-100 text-amber-800">
                  {filterPOsByStatus('review').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'financial-approval' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('financial-approval')}
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Financial Approval
              {filterPOsByStatus('financial-approval').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-purple-100 text-purple-800">
                  {filterPOsByStatus('financial-approval').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'partial' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('partial')}
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              Partial Approval
              {filterPOsByStatus('partial').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-orange-100 text-orange-800">
                  {filterPOsByStatus('partial').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'submit-vendor' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('submit-vendor')}
            >
              <Send className="h-4 w-4 mr-2" />
              Submit P.O to Vendor
              {filterPOsByStatus('submit-vendor').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-green-100 text-green-800">
                  {filterPOsByStatus('submit-vendor').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'awaiting' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('awaiting')}
            >
              <Clock className="h-4 w-4 mr-2" />
              Awaiting Confirmation
              {filterPOsByStatus('awaiting').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-blue-100 text-blue-800">
                  {filterPOsByStatus('awaiting').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'arrange-shipping' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('arrange-shipping')}
            >
              <Package className="h-4 w-4 mr-2" />
              Arrange Shipping
              {filterPOsByStatus('arrange-shipping').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-indigo-100 text-indigo-800">
                  {filterPOsByStatus('arrange-shipping').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'in-transit' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('in-transit')}
            >
              <Truck className="h-4 w-4 mr-2" />
              In Transit
              {filterPOsByStatus('in-transit').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-cyan-100 text-cyan-800">
                  {filterPOsByStatus('in-transit').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'partial-received' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('partial-received')}
            >
              <PackageCheck className="h-4 w-4 mr-2" />
              Received Partial
              {filterPOsByStatus('partial-received').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-orange-100 text-orange-800">
                  {filterPOsByStatus('partial-received').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'invoice' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('invoice')}
            >
              <FileCheck className="h-4 w-4 mr-2" />
              Invoice Verification
              {filterPOsByStatus('invoice').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-violet-100 text-violet-800">
                  {filterPOsByStatus('invoice').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'pay' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('pay')}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Pay Invoice
              {filterPOsByStatus('pay').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-pink-100 text-pink-800">
                  {filterPOsByStatus('pay').length}
                </Badge>
              )}
            </Button>

            <Button
              variant={activeSection === 'complete' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('complete')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              P.O Complete
              {filterPOsByStatus('complete').length > 0 && (
                <Badge variant="secondary" className="ml-auto bg-emerald-100 text-emerald-800">
                  {filterPOsByStatus('complete').length}
                </Badge>
              )}
            </Button>

            <div className="pt-4 border-t mt-4">
              <div className="text-xs text-muted-foreground mb-3">SUMMARY</div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total P.Os:</span>
                  <span className="font-medium">{purchaseOrders.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Completed:</span>
                  <span className="font-medium text-green-600">{filterPOsByStatus('complete').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">In Progress:</span>
                  <span className="font-medium text-blue-600">
                    {purchaseOrders.length - filterPOsByStatus('complete').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-200px)]">
          {/* Create P.O Section */}
          {activeSection === 'create' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Create Purchase Order</h2>
                <p className="text-sm text-muted-foreground">
                  Start a new purchase order for your brand
                </p>
              </div>

              {/* AI-Powered P.O. Recommendation from Inventory */}
              {productInfo && (() => {
                // Generate comprehensive recommendation using actual product data
                const recommendation = PORecommendationEngine.generateRecommendation({
                  sku: productInfo.sku,
                  productName: productInfo.productName,
                  currentStock: productInfo.currentStock,
                  reorderPoint: productInfo.reorderPoint,
                  avgDailySales: productInfo.avgDailySales || 3.3, // From actual sales data
                  leadTimeDays: productInfo.leadTimeDays || 30,
                  caseQuantity: productInfo.caseQuantity || 1,
                  unitPrice: productInfo.cogs || productInfo.unitPrice || 100,
                  safetyBufferDays: 7
                });

                return recommendation ? (
                  <PORecommendationCard
                    data={recommendation}
                    onApply={() => {
                      // Pre-fill the P.O. form with recommended values
                      setSelectedProducts({
                        [productInfo.sku]: recommendation.recommendedUnits
                      });
                      toast.success(`Applied: ${recommendation.recommendedCases} cases (${recommendation.recommendedUnits} units)`);
                      
                      // Auto-select the brand if not already selected
                      if (!selectedBrand && mockBrands.length > 0) {
                        setSelectedBrand(mockBrands[0].id);
                      }
                    }}
                    onCustomize={() => {
                      // Pre-select the product and scroll to selection
                      setSelectedProducts({
                        [productInfo.sku]: productInfo.reorderQuantity
                      });
                      toast.info('Product pre-selected. Adjust quantity below as needed.');
                    }}
                  />
                ) : (
                  <Alert className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-2 border-amber-400">
                    <ShoppingCart className="h-5 w-5 text-amber-700 dark:text-amber-300" />
                    <AlertDescription>
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">
                            🚀 Quick P.O. from Inventory - Low Stock Alert
                          </h3>
                          <div className="space-y-1 text-sm text-amber-800 dark:text-amber-200">
                            <p><strong>Product:</strong> {productInfo.productName}</p>
                            <p><strong>SKU:</strong> {productInfo.sku}</p>
                            <p className="flex items-center gap-4">
                              <span><strong>Current Stock:</strong> <span className="text-red-600 dark:text-red-400 font-semibold">{productInfo.currentStock} units</span></span>
                              <span><strong>Reorder Point:</strong> {productInfo.reorderPoint} units</span>
                            </p>
                            <p><strong>Suggested Order Quantity:</strong> <span className="text-green-600 dark:text-green-400 font-semibold">{productInfo.reorderQuantity} units</span></p>
                          </div>
                          <div className="mt-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/30 p-2 rounded">
                            💡 The product has been pre-selected below with the recommended quantity. Select a brand to continue.
                          </div>
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                );
              })()}

              <Card className="max-h-[calc(100vh-12rem)] overflow-y-auto">
                <CardHeader>
                  <CardTitle>New Purchase Order</CardTitle>
                  <CardDescription>Select brand and products to create a P.O</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Select Brand</Label>
                    <div className="flex gap-2">
                      <div className="relative w-[300px]">
                        <Input 
                          placeholder="Search brands by name or EIN..." 
                          className="pl-9"
                        />
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      </div>
                      <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                        <SelectTrigger className="w-[300px]">
                          <SelectValue placeholder="Choose a brand..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockBrands.map(brand => (
                            <SelectItem key={brand.id} value={brand.id}>
                              {brand.name} - {brand.ein}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Select Products</Label>
                    <div className="border rounded-lg p-4 space-y-3">
                      {mockProducts.map(product => {
                        const isPreSelected = productInfo && product.sku === productInfo.sku;
                        return (
                          <div 
                            key={product.sku} 
                            className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                              isPreSelected 
                                ? 'bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-400 shadow-sm' 
                                : 'hover:bg-muted/50'
                            }`}
                          >
                            <Checkbox
                              checked={product.sku in selectedProducts}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedProducts(prev => ({ ...prev, [product.sku]: 1 }));
                                } else {
                                  const newProducts = { ...selectedProducts };
                                  delete newProducts[product.sku];
                                  setSelectedProducts(newProducts);
                                }
                              }}
                            />
                            <div className="flex-1">
                              <div className="font-medium flex items-center gap-2">
                                {product.name}
                                {isPreSelected && (
                                  <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-400">
                                    From Inventory
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                SKU: {product.sku} • ${product.cost}/unit
                              </div>
                            </div>
                            {product.sku in selectedProducts && (
                              <Input
                                type="number"
                                min="1"
                                value={selectedProducts[product.sku]}
                                onChange={(e) => setSelectedProducts(prev => ({
                                  ...prev,
                                  [product.sku]: parseInt(e.target.value) || 1
                                }))}
                                className="w-24"
                                placeholder="Qty"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>P.O Notes (Optional)</Label>
                    <Textarea
                      placeholder="Add any notes for this purchase order..."
                      value={poNotes}
                      onChange={(e) => setPONotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {Object.keys(selectedProducts).length > 0 && (
                    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-2 border-blue-200 dark:border-blue-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2">
                          <ShoppingCart className="h-5 w-5 text-blue-600" />
                          Order Summary
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Product Breakdown */}
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-muted-foreground mb-2">Selected Products:</div>
                          {Object.entries(selectedProducts).map(([sku, qty]) => {
                            const product = mockProducts.find(p => p.sku === sku);
                            if (!product) return null;
                            return (
                              <div key={sku} className="flex items-center justify-between bg-background/60 p-3 rounded-lg border">
                                <div className="flex-1">
                                  <div className="font-medium text-sm">{product.name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {sku} • ${product.cost}/unit
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-mono font-medium">{qty} units</div>
                                  <div className="text-sm text-muted-foreground">
                                    ${(product.cost * qty).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Summary Totals */}
                        <div className="border-t pt-3 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Total Products:</span>
                            <span className="font-medium">{Object.keys(selectedProducts).length} SKUs</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Total Units:</span>
                            <span className="font-mono font-medium">
                              {Object.values(selectedProducts).reduce((a, b) => a + b, 0)} units
                            </span>
                          </div>
                          <div className="flex justify-between pt-2 border-t">
                            <span className="font-medium">Total P.O. Value:</span>
                            <span className="text-xl font-mono">
                              ${Object.entries(selectedProducts).reduce((sum, [sku, qty]) => {
                                const product = mockProducts.find(p => p.sku === sku);
                                return sum + (product?.cost || 0) * qty;
                              }, 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Button 
                    className="w-full" 
                    onClick={handleCreatePO}
                    disabled={!selectedBrand || Object.keys(selectedProducts).length === 0}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Purchase Order
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Review & Approve Section */}
          {activeSection === 'review' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Review & Approve Purchase Orders</h2>
                <p className="text-sm text-muted-foreground">
                  Review newly created P.Os, edit if needed, and send to financial approval
                </p>
              </div>

              {renderPOTable(
                filterPOsByStatus('review'),
                'No purchase orders pending review',
                (po) => (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setSelectedPO(po);
                        setActionType('edit-review');
                        setShowActionDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleSendToFinancialApproval(po)}
                    >
                      <Send className="h-4 w-4 mr-1" />
                      Send to Financial
                    </Button>
                  </>
                )
              )}
            </div>
          )}

          {/* Financial Approval Section */}
          {activeSection === 'financial-approval' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Financial Approval</h2>
                <p className="text-sm text-muted-foreground">
                  Review P.Os for financial approval - approve or send back for revision
                </p>
              </div>

              <Alert className="border-purple-200 bg-purple-50">
                <DollarSign className="h-4 w-4 text-purple-600" />
                <AlertDescription className="text-purple-800">
                  P.Os in this section require financial approval before being sent to vendors
                </AlertDescription>
              </Alert>

              {renderPOTable(
                filterPOsByStatus('financial-approval'),
                'No purchase orders awaiting financial approval',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedPO(po);
                      setActionType('financial-decision');
                      setShowActionDialog(true);
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Review
                  </Button>
                )
              )}
            </div>
          )}

          {/* Partial Approval Section */}
          {activeSection === 'partial' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Partial Approval - Needs Revision</h2>
                <p className="text-sm text-muted-foreground">
                  P.Os that need editing based on financial feedback
                </p>
              </div>

              <Alert className="border-orange-200 bg-orange-50">
                <AlertCircle className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-800">
                  Edit these P.Os based on feedback and resubmit to Financial Approval
                </AlertDescription>
              </Alert>

              {renderPOTable(
                filterPOsByStatus('partial'),
                'No purchase orders in partial approval',
                (po) => (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setSelectedPO(po);
                        setActionType('edit-partial');
                        setShowActionDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleResubmitToFinancial(po)}
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Resubmit
                    </Button>
                  </>
                )
              )}
            </div>
          )}

          {/* Submit to Vendor Section */}
          {activeSection === 'submit-vendor' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Submit P.O to Vendor</h2>
                <p className="text-sm text-muted-foreground">
                  Financially approved P.Os ready to send to vendors
                </p>
              </div>

              {renderPOTable(
                filterPOsByStatus('submit-vendor'),
                'No purchase orders ready to send',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedPO(po);
                      setActionType('send-vendor');
                      setSelectedVendors([]);
                      setShowActionDialog(true);
                    }}
                  >
                    <Send className="h-4 w-4 mr-1" />
                    Send to Vendor
                  </Button>
                )
              )}
            </div>
          )}

          {/* Awaiting Confirmation Section */}
          {activeSection === 'awaiting' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Awaiting Vendor Confirmation</h2>
                <p className="text-sm text-muted-foreground">
                  P.Os sent to vendors awaiting confirmation
                </p>
              </div>

              {renderPOTable(
                filterPOsByStatus('awaiting'),
                'No purchase orders awaiting confirmation',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleConfirmVendor(po)}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Mark Confirmed
                  </Button>
                )
              )}
            </div>
          )}

          {/* Arrange Shipping Section */}
          {activeSection === 'arrange-shipping' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Arrange Shipping</h2>
                <p className="text-sm text-muted-foreground">
                  Add shipping instructions for confirmed P.Os
                </p>
              </div>

              {renderPOTable(
                filterPOsByStatus('arrange-shipping'),
                'No purchase orders ready for shipping arrangement',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedPO(po);
                      setActionType('arrange-shipping');
                      setShowActionDialog(true);
                    }}
                  >
                    <Package className="h-4 w-4 mr-1" />
                    Arrange Shipping
                  </Button>
                )
              )}
            </div>
          )}

          {/* In Transit Section */}
          {activeSection === 'in-transit' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">In Transit</h2>
                <p className="text-sm text-muted-foreground">
                  P.Os currently in transit to warehouses
                </p>
              </div>

              <div className="border rounded-lg">
                {filterPOsByStatus('in-transit').length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No purchase orders in transit</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>P.O Number</TableHead>
                        <TableHead>Brand</TableHead>
                        <TableHead>Tracking Info</TableHead>
                        <TableHead>In Transit Date</TableHead>
                        <TableHead>Total Value</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterPOsByStatus('in-transit').map((po) => (
                        <TableRow key={po.id}>
                          <TableCell className="font-medium">{po.poNumber}</TableCell>
                          <TableCell>{po.brandName}</TableCell>
                          <TableCell>
                            {po.trackingNumber ? (
                              <div className="flex flex-col gap-1">
                                <a 
                                  href={po.trackingUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 transition-colors"
                                >
                                  <MapPin className="h-3.5 w-3.5" />
                                  {po.trackingNumber}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                                <span className="text-xs text-muted-foreground">{po.trackingCarrier}</span>
                              </div>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setActionType('add-tracking');
                                  setTrackingNumber('');
                                  setTrackingCarrier('FedEx');
                                  setShowActionDialog(true);
                                }}
                              >
                                <Plus className="h-3.5 w-3.5 mr-1" />
                                Add Tracking
                              </Button>
                            )}
                          </TableCell>
                          <TableCell>{po.inTransitDate || 'N/A'}</TableCell>
                          <TableCell>${po.totalValue.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setShowDetailsDialog(true);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              {po.trackingNumber && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedPO(po);
                                    setActionType('add-tracking');
                                    setTrackingNumber(po.trackingNumber || '');
                                    setTrackingCarrier(po.trackingCarrier || 'FedEx');
                                    setShowActionDialog(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Edit Tracking
                                </Button>
                              )}
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setActionType('received-full');
                                  setReceivedDate(new Date().toISOString().split('T')[0]);
                                  setShowActionDialog(true);
                                }}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Received Full
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setActionType('received-partial');
                                  setReceivedDate(new Date().toISOString().split('T')[0]);
                                  setShowActionDialog(true);
                                }}
                              >
                                <PackageCheck className="h-4 w-4 mr-1" />
                                Received Partial
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>
          )}

          {/* Partial Received Section */}
          {activeSection === 'partial-received' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Received Partial Goods</h2>
                <p className="text-sm text-muted-foreground">
                  P.Os with partial deliveries that need review
                </p>
              </div>

              <Alert className="border-orange-200 bg-orange-50">
                <AlertCircle className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-800">
                  Review partially received P.Os and coordinate with vendors for remaining items
                </AlertDescription>
              </Alert>

              {renderPOTable(
                filterPOsByStatus('partial-received'),
                'No partially received purchase orders',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedPO(po);
                      setActionType('review-partial-received');
                      setShowActionDialog(true);
                    }}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Review
                  </Button>
                )
              )}
            </div>
          )}

          {/* Invoice Verification Section */}
          {activeSection === 'invoice' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Invoice Verification</h2>
                <p className="text-sm text-muted-foreground">
                  Generate and verify invoices for received P.Os
                </p>
              </div>

              {renderPOTable(
                filterPOsByStatus('invoice'),
                'No invoices to verify',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleVerifyInvoice(po)}
                  >
                    <FileCheck className="h-4 w-4 mr-1" />
                    Verify Invoice
                  </Button>
                )
              )}
            </div>
          )}

          {/* Pay Invoice Section */}
          {activeSection === 'pay' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">Pay Invoice</h2>
                <p className="text-sm text-muted-foreground">
                  Process payments for verified invoices
                </p>
              </div>

              <div className="border rounded-lg">
                {filterPOsByStatus('pay').length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No invoices to pay</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>P.O Number</TableHead>
                        <TableHead>Invoice Number</TableHead>
                        <TableHead>Brand</TableHead>
                        <TableHead>Invoice Amount</TableHead>
                        <TableHead>Payment Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filterPOsByStatus('pay').map((po) => (
                        <TableRow key={po.id}>
                          <TableCell className="font-medium">{po.poNumber}</TableCell>
                          <TableCell>{po.invoiceNumber}</TableCell>
                          <TableCell>{po.brandName}</TableCell>
                          <TableCell className="font-medium">${po.invoiceAmount?.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={
                              po.paymentStatus === 'paid' 
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : 'bg-red-100 text-red-800 border-red-200'
                            }>
                              {po.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setShowDetailsDialog(true);
                                }}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              {po.paymentStatus === 'unpaid' && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handlePayInvoice(po)}
                                >
                                  <CreditCard className="h-4 w-4 mr-1" />
                                  Pay
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>
          )}

          {/* Complete Section */}
          {activeSection === 'complete' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl mb-2">P.O Complete</h2>
                <p className="text-sm text-muted-foreground">
                  All completed purchase orders with paid invoices
                </p>
              </div>

              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  These P.Os have been fully processed, received, invoiced, and paid
                </AlertDescription>
              </Alert>

              {renderPOTable(
                filterPOsByStatus('complete'),
                'No completed purchase orders',
                (po) => (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSelectedPO(po);
                      setShowDetailsDialog(true);
                    }}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download PDF
                  </Button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* P.O Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Purchase Order Details - {selectedPO?.poNumber}</DialogTitle>
            <DialogDescription>
              {selectedPO?.brandName}
            </DialogDescription>
          </DialogHeader>
          {selectedPO && (
            <div className="space-y-4">
              {/* AI P.O. Summary Banner */}
              {selectedPO.createdByAI && (
                <Alert className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-2 border-blue-300">
                  <Brain className="h-5 w-5 text-blue-600" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-semibold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        🤖 AI-Generated Purchase Order - Summary Document
                      </p>
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This P.O. was automatically created by the AI system when inventory levels triggered reorder point thresholds.
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm text-muted-foreground">P.O Number</Label>
                  <div className="font-medium flex items-center gap-2">
                    {selectedPO.poNumber}
                    {selectedPO.createdByAI && (
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 border-blue-300">
                        🤖 AI
                      </Badge>
                    )}
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Status</Label>
                  <div>
                    <Badge variant="outline" className={getStatusColor(selectedPO.status)}>
                      {getStatusLabel(selectedPO.status)}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Brand</Label>
                  <div className="font-medium">{selectedPO.brandName}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Created Date</Label>
                  <div className="font-medium">{selectedPO.createdDate}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Created By</Label>
                  <div className="font-medium">{selectedPO.createdBy}</div>
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">Total Value</Label>
                  <div className="font-medium text-lg">${selectedPO.totalValue.toLocaleString()}</div>
                </div>
              </div>

              {selectedPO.vendors.length > 0 && (
                <div>
                  <Label className="text-sm text-muted-foreground">Vendor(s)</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedPO.vendors.map((vendor, idx) => (
                      <Badge key={idx} variant="secondary">{vendor}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedPO.rejectionReason && (
                <Alert className="border-orange-200 bg-orange-50">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800">
                    <div className="font-medium mb-1">Feedback:</div>
                    {selectedPO.rejectionReason}
                  </AlertDescription>
                </Alert>
              )}

              {/* P.O Timeline/History */}
              <div className="border-t pt-4">
                <Label className="text-sm text-muted-foreground mb-3 block">P.O Timeline</Label>
                <div className="space-y-3">
                  {/* Created */}
                  <div className="flex items-start gap-3 text-sm">
                    <div className="w-32 text-muted-foreground shrink-0">{selectedPO.createdDate}</div>
                    <div className="flex-1">
                      <div className="font-medium">P.O Created</div>
                      <div className="text-muted-foreground">by {selectedPO.createdBy}</div>
                    </div>
                  </div>

                  {/* Reviewed */}
                  {selectedPO.reviewDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.reviewDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Reviewed & Sent to Financial</div>
                        <div className="text-muted-foreground">by {selectedPO.reviewedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Partial Approval */}
                  {selectedPO.partialApprovalDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.partialApprovalDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-orange-600">Sent to Partial Approval</div>
                        <div className="text-muted-foreground">Needs revision</div>
                      </div>
                    </div>
                  )}

                  {/* Resubmitted */}
                  {selectedPO.resubmittedToFinancialDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.resubmittedToFinancialDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Resubmitted to Financial</div>
                        <div className="text-muted-foreground">After revisions</div>
                      </div>
                    </div>
                  )}

                  {/* Financially Approved */}
                  {selectedPO.financialApprovalDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.financialApprovalDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-green-600">Financially Approved</div>
                        <div className="text-muted-foreground">by {selectedPO.financialApprovedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Sent to Vendor */}
                  {selectedPO.sentDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.sentDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Sent to Vendor</div>
                        <div className="text-muted-foreground">by {selectedPO.sentToVendorBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Vendor Confirmed */}
                  {selectedPO.confirmedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.confirmedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Vendor Confirmed</div>
                        <div className="text-muted-foreground">Confirmed by {selectedPO.vendorConfirmedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Shipping Arranged */}
                  {selectedPO.shippingArrangedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.shippingArrangedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Shipping Arranged</div>
                        <div className="text-muted-foreground">by {selectedPO.shippingArrangedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* In Transit */}
                  {selectedPO.inTransitDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.inTransitDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">In Transit</div>
                        <div className="text-muted-foreground">Shipment started</div>
                      </div>
                    </div>
                  )}

                  {/* Partially Received */}
                  {selectedPO.partiallyReceivedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.partiallyReceivedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-orange-600">Partially Received</div>
                        <div className="text-muted-foreground">by {selectedPO.partiallyReceivedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Fully Received */}
                  {selectedPO.receivedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.receivedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-green-600">Fully Received</div>
                        <div className="text-muted-foreground">by {selectedPO.fullReceivedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Invoice Generated */}
                  {selectedPO.invoiceGeneratedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.invoiceGeneratedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Invoice Generated</div>
                        <div className="text-muted-foreground">
                          {selectedPO.invoiceNumber} - by {selectedPO.invoiceGeneratedBy}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Invoice Verified */}
                  {selectedPO.invoiceVerifiedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.invoiceVerifiedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium">Invoice Verified</div>
                        <div className="text-muted-foreground">by {selectedPO.invoiceVerifiedBy}</div>
                      </div>
                    </div>
                  )}

                  {/* Payment Processed */}
                  {selectedPO.paidDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.paidDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-green-600">Payment Processed</div>
                        <div className="text-muted-foreground">
                          ${selectedPO.invoiceAmount?.toLocaleString()} - by {selectedPO.paidBy}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Completed */}
                  {selectedPO.completedDate && (
                    <div className="flex items-start gap-3 text-sm">
                      <div className="w-32 text-muted-foreground shrink-0">{selectedPO.completedDate}</div>
                      <div className="flex-1">
                        <div className="font-medium text-green-600">P.O Completed</div>
                        <div className="text-muted-foreground">Process completed successfully</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground mb-2">Items ({selectedPO.items.length})</Label>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Cost</TableHead>
                        <TableHead>Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPO.items.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                          <TableCell>{item.productName}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell>${item.unitCost}</TableCell>
                          <TableCell className="font-medium">${item.totalCost.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {selectedPO.notes && (
                <div>
                  <Label className="text-sm text-muted-foreground">Notes</Label>
                  <div className="text-sm mt-1 p-3 bg-muted/50 rounded">{selectedPO.notes}</div>
                </div>
              )}

              {/* AI Calculation Summary Document */}
              {selectedPO.createdByAI && (() => {
                // Extract data from notes (format: "Current: X units | Reorder Point: Y units")
                const notesMatch = selectedPO.notes?.match(/Current: (\d+) units \| Reorder Point: (\d+) units/);
                const currentStock = notesMatch ? parseInt(notesMatch[1]) : 0;
                const reorderPoint = notesMatch ? parseInt(notesMatch[2]) : 0;
                const deficit = reorderPoint - currentStock;
                
                // Extract sales rate from notes (format: "X units/day")
                const salesMatch = selectedPO.notes?.match(/([\d.]+) units\/day/);
                const dailySales = salesMatch ? parseFloat(salesMatch[1]) : 3.3;
                
                // Extract case quantity from notes (format: "Case quantity: X units/case")
                const caseMatch = selectedPO.notes?.match(/Case quantity: (\d+) units\/case/);
                const caseQty = caseMatch ? parseInt(caseMatch[1]) : 1;
                
                const leadTimeDays = 30; // Standard lead time
                const expectedDemand = Math.round(dailySales * leadTimeDays);
                const totalRequired = deficit + expectedDemand;
                const numCases = Math.ceil(selectedPO.items[0].quantity / caseQty);
                const projectedAfterArrival = currentStock + selectedPO.items[0].quantity - expectedDemand;
                const bufferDays = (projectedAfterArrival / dailySales).toFixed(1);
                
                return (
                  <div className="border-2 border-blue-200 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                    <div className="flex items-center gap-2 mb-4">
                      <Brain className="h-6 w-6 text-blue-600" />
                      <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                        AI Calculation Summary & Justification
                      </h3>
                    </div>

                    <Alert className="mb-4 bg-white dark:bg-gray-900">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-sm">
                        <p className="font-semibold mb-2">Why AI Created This P.O.:</p>
                        <p>
                          The product hit its <strong>reorder point threshold</strong>. Based on current inventory levels, 
                          sales velocity, and lead time, AI calculated that this order is necessary to prevent stockouts.
                        </p>
                      </AlertDescription>
                    </Alert>

                    {/* Inventory Analysis */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs">1</span>
                        Inventory Analysis
                      </h4>
                      <div className="space-y-2 text-sm ml-8">
                        {selectedPO.items.map((item, idx) => (
                          <div key={idx} className="space-y-1">
                            <p className="font-medium">{item.productName} ({item.sku})</p>
                            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                              <div>Current Stock: <span className="text-destructive font-semibold">{currentStock} units</span></div>
                              <div>Reorder Point: <span className="font-mono">{reorderPoint} units</span></div>
                              <div>Deficit: <span className="text-destructive font-semibold">-{deficit} units</span></div>
                              <div>Status: <span className="text-destructive">⚠️ Below reorder point</span></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Demand Forecasting */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs">2</span>
                        Demand Forecasting
                      </h4>
                      <div className="space-y-2 text-sm ml-8">
                        <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                          <div>Average Daily Sales: <span className="font-mono">{dailySales} units/day</span></div>
                          <div>Sales Trend: <span className="text-green-600">📈 Steady</span></div>
                          <div>Lead Time: <span className="font-mono">{leadTimeDays} days</span></div>
                          <div>Expected Demand: <span className="font-mono">{expectedDemand} units</span></div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-950/30 p-2 rounded text-xs">
                          💡 Calculation: {dailySales} units/day × {leadTimeDays} days = {expectedDemand} units needed during lead time
                        </div>
                      </div>
                    </div>

                    {/* Order Quantity Calculation */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs">3</span>
                        Order Quantity Calculation
                      </h4>
                      <div className="space-y-2 text-sm ml-8">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Current Deficit:</span>
                            <span className="font-mono">{deficit} units</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">+ Lead Time Demand:</span>
                            <span className="font-mono">+ {expectedDemand} units</span>
                          </div>
                          <div className="border-t my-2"></div>
                          <div className="flex justify-between font-semibold">
                            <span>Total Required:</span>
                            <span className="font-mono">{totalRequired} units</span>
                          </div>
                          <div className="bg-blue-50 dark:bg-blue-950/30 p-2 rounded text-xs mt-2">
                            💡 Must order in full cases: {totalRequired} units ÷ {caseQty} units/case = {(totalRequired / caseQty).toFixed(1)} → <strong>{numCases} cases</strong>
                          </div>
                          <div className="flex justify-between font-bold text-blue-700 dark:text-blue-300 mt-2">
                            <span>Final Order:</span>
                            <span className="font-mono">{selectedPO.items[0].quantity} units ({numCases} cases)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  {/* Cost Analysis */}
                  <div className="bg-white dark:bg-gray-900 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs">4</span>
                      Cost Analysis
                    </h4>
                    <div className="space-y-2 text-sm ml-8">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-muted-foreground">Unit Cost (COGS):</div>
                        <div className="font-mono">${selectedPO.items[0].unitCost}</div>
                        <div className="text-muted-foreground">Order Quantity:</div>
                        <div className="font-mono">{selectedPO.items[0].quantity} units</div>
                        <div className="font-semibold">Total P.O. Value:</div>
                        <div className="font-mono font-semibold text-lg">${selectedPO.totalValue.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>

                    {/* Projected Outcome */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg p-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs">5</span>
                        Projected Outcome
                      </h4>
                      <div className="space-y-2 text-sm ml-8">
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Current Stock:</span>
                            <span className="font-mono">{currentStock} units</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">+ Order Arrival:</span>
                            <span className="font-mono">+ {selectedPO.items[0].quantity} units</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">- Sales During Transit:</span>
                            <span className="font-mono">- {expectedDemand} units</span>
                          </div>
                          <div className="border-t my-2"></div>
                          <div className="flex justify-between font-semibold text-green-600">
                            <span>Projected Inventory After Arrival:</span>
                            <span className="font-mono">{projectedAfterArrival} units</span>
                          </div>
                          <div className="bg-green-50 dark:bg-green-950/30 p-2 rounded text-xs mt-2">
                            ✅ This will provide <strong>~{bufferDays} days</strong> of buffer stock at current sales rate
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* AI Confidence & Recommendation */}
                    <Alert className="mt-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-300">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription>
                        <p className="font-semibold text-green-900 dark:text-green-100 mb-1">
                          AI Confidence: <span className="text-green-600">HIGH (95%)</span>
                        </p>
                        <p className="text-sm text-green-800 dark:text-green-200">
                          Based on historical sales data, lead times, and current inventory levels, this P.O. is 
                          <strong> highly recommended</strong> to prevent stockouts. The quantity calculation follows 
                          best practices for inventory management.
                        </p>
                      </AlertDescription>
                    </Alert>

                    {/* Review Checklist */}
                    <div className="mt-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 rounded-lg p-4">
                      <h4 className="font-semibold mb-2 text-amber-900 dark:text-amber-100">
                        📋 Human Review Checklist:
                      </h4>
                      <ul className="text-sm space-y-1 text-amber-800 dark:text-amber-200">
                        <li>✓ Verify the unit cost matches current supplier pricing</li>
                        <li>✓ Confirm the lead time ({leadTimeDays} days) is still accurate</li>
                        <li>✓ Check if there are any pending promotions or seasonal factors</li>
                        <li>✓ Ensure budget availability for ${selectedPO.totalValue.toLocaleString()}</li>
                        <li>✓ Confirm warehouse space for {selectedPO.items[0].quantity} units</li>
                      </ul>
                    </div>
                  </div>
                );
              })()}

              {selectedPO.shippingInstructions && (
                <div>
                  <Label className="text-sm text-muted-foreground">Shipping Instructions</Label>
                  <div className="text-sm mt-1 p-3 bg-muted/50 rounded">{selectedPO.shippingInstructions}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'financial-decision' && 'Financial Approval Decision'}
              {actionType === 'send-vendor' && 'Send P.O to Vendor'}
              {actionType === 'arrange-shipping' && 'Arrange Shipping'}
              {actionType === 'received-full' && 'Confirm Full Receipt'}
              {actionType === 'received-partial' && 'Confirm Partial Receipt'}
              {actionType === 'edit-review' && 'Edit Purchase Order'}
              {actionType === 'edit-partial' && 'Edit Purchase Order'}
            </DialogTitle>
            <DialogDescription>
              {selectedPO?.poNumber} - {selectedPO?.brandName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedPO && (
            <div className="space-y-4">
              {/* Financial Decision Dialog */}
              {actionType === 'financial-decision' && (
                <>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Total Value</div>
                        <div className="font-medium text-lg">${selectedPO.totalValue.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Items</div>
                        <div className="font-medium">{selectedPO.itemCount} products</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Reason for Partial Approval (if rejecting)</Label>
                    <Textarea
                      placeholder="Provide detailed feedback for revision..."
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                      Cancel
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={() => handlePartialApprove(selectedPO)}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Partial Approve
                    </Button>
                    <Button onClick={() => handleFinancialApprove(selectedPO)}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Send to Vendor Dialog */}
              {actionType === 'send-vendor' && (
                <>
                  <div className="space-y-4">
                    <div>
                      <Label>Select Vendor(s) <span className="text-red-500">*</span></Label>
                      <div className="space-y-2 mt-2">
                        {mockVendors.map(vendor => (
                          <div key={vendor.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                            <Checkbox 
                              id={`vendor-${vendor.id}`}
                              checked={selectedVendors.includes(vendor.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedVendors(prev => [...prev, vendor.id]);
                                } else {
                                  setSelectedVendors(prev => prev.filter(id => id !== vendor.id));
                                }
                              }}
                            />
                            <Label htmlFor={`vendor-${vendor.id}`} className="flex-1 cursor-pointer">
                              <div className="font-medium">{vendor.name}</div>
                              <div className="text-sm text-muted-foreground">{vendor.email}</div>
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <Label className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Automatic Recipients (Always Included)
                      </Label>
                      <div className="space-y-2">
                        {/* Patterson */}
                        <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <div className="flex-1">
                            <div className="font-medium text-blue-900 dark:text-blue-100">
                              {AUTOMATIC_RECIPIENTS.patterson.name}
                            </div>
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                              {AUTOMATIC_RECIPIENTS.patterson.email} • {AUTOMATIC_RECIPIENTS.patterson.title}
                            </div>
                          </div>
                        </div>

                        {/* Brand Representative */}
                        {(() => {
                          const brand = mockBrands.find(b => b.id === selectedPO.brandId);
                          return brand?.representative ? (
                            <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0" />
                              <div className="flex-1">
                                <div className="font-medium text-green-900 dark:text-green-100">
                                  {brand.representative.name}
                                </div>
                                <div className="text-sm text-green-700 dark:text-green-300">
                                  {brand.representative.email} • {brand.name} {brand.representative.title}
                                </div>
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>
                    </div>

                    <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
                      <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <AlertDescription className="text-blue-800 dark:text-blue-200">
                        The P.O will be automatically sent to Patterson and the brand representative in addition to your selected vendors
                      </AlertDescription>
                    </Alert>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => {
                      setShowActionDialog(false);
                      setSelectedVendors([]);
                    }}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => handleSendToVendor(selectedPO, selectedVendors)}
                      disabled={selectedVendors.length === 0}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Send P.O to {selectedVendors.length > 0 ? `${selectedVendors.length + 2} Recipient${selectedVendors.length + 2 > 1 ? 's' : ''}` : 'Vendor'}
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Arrange Shipping Dialog */}
              {actionType === 'arrange-shipping' && (
                <>
                  <div className="space-y-2">
                    <Label>Shipping Instructions</Label>
                    <Textarea
                      placeholder="Enter shipping instructions (warehouse location, dock number, special handling, etc.)..."
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      rows={4}
                    />
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleArrangeShipping(selectedPO, actionNotes)}>
                      <Package className="h-4 w-4 mr-2" />
                      Done - Move to In Transit
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Add/Edit Tracking Dialog */}
              {actionType === 'add-tracking' && (
                <>
                  <div className="space-y-4">
                    <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
                      <MapPin className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <AlertDescription className="text-blue-800 dark:text-blue-200">
                        Add tracking information to monitor shipment location in real-time
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                      <Label>Shipping Carrier <span className="text-red-500">*</span></Label>
                      <Select value={trackingCarrier} onValueChange={(value: any) => setTrackingCarrier(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="FedEx">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              FedEx
                            </div>
                          </SelectItem>
                          <SelectItem value="UPS">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              UPS
                            </div>
                          </SelectItem>
                          <SelectItem value="DHL">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              DHL Express
                            </div>
                          </SelectItem>
                          <SelectItem value="USPS">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              USPS
                            </div>
                          </SelectItem>
                          <SelectItem value="Other">
                            <div className="flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              Other Carrier
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Tracking Number <span className="text-red-500">*</span></Label>
                      <Input
                        placeholder="Enter tracking number..."
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        The tracking number will be linked to the carrier's tracking page
                      </p>
                    </div>

                    {trackingNumber && trackingCarrier !== 'Other' && (
                      <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="text-sm text-green-900 dark:text-green-100 mb-1">
                          Preview Tracking Link:
                        </div>
                        <a 
                          href={generateTrackingUrl(trackingCarrier, trackingNumber)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 text-sm"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          {trackingNumber}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => {
                      setShowActionDialog(false);
                      setTrackingNumber('');
                      setTrackingCarrier('FedEx');
                    }}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleAddTracking(selectedPO, trackingCarrier, trackingNumber)}>
                      <MapPin className="h-4 w-4 mr-2" />
                      {selectedPO.trackingNumber ? 'Update Tracking' : 'Add Tracking'}
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Received Full Dialog */}
              {actionType === 'received-full' && (
                <>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Total Value</div>
                        <div className="font-medium text-lg">${selectedPO.totalValue.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Items</div>
                        <div className="font-medium">{selectedPO.itemCount} products</div>
                      </div>
                    </div>
                  </div>

                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Confirm that all items from this P.O have been received in full
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label>Date Received <span className="text-red-500">*</span></Label>
                    <Input
                      type="date"
                      value={receivedDate}
                      onChange={(e) => setReceivedDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the actual date when the products were received at the warehouse
                    </p>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleReceivedFull(selectedPO, receivedDate)}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Confirm Full Receipt
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Received Partial Dialog */}
              {actionType === 'received-partial' && (
                <>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Total Value</div>
                        <div className="font-medium text-lg">${selectedPO.totalValue.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Items</div>
                        <div className="font-medium">{selectedPO.itemCount} products</div>
                      </div>
                    </div>
                  </div>

                  <Alert className="border-orange-200 bg-orange-50">
                    <PackageCheck className="h-4 w-4 text-orange-600" />
                    <AlertDescription className="text-orange-800">
                      Mark this P.O as partially received - some items are missing or damaged
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label>Date Received <span className="text-red-500">*</span></Label>
                    <Input
                      type="date"
                      value={receivedDate}
                      onChange={(e) => setReceivedDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the actual date when the products were received at the warehouse
                    </p>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => handleReceivedPartial(selectedPO, receivedDate)}>
                      <PackageCheck className="h-4 w-4 mr-2" />
                      Confirm Partial Receipt
                    </Button>
                  </DialogFooter>
                </>
              )}

              {/* Edit Dialogs */}
              {(actionType === 'edit-review' || actionType === 'edit-partial') && (
                <>
                  <div className="bg-muted/50 p-4 rounded-lg text-sm">
                    <div className="text-muted-foreground mb-2">In a real system, you would:</div>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Edit product quantities and pricing</li>
                      <li>Add or remove items</li>
                      <li>Update P.O notes</li>
                    </ul>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => {
                      toast.success('P.O updated successfully');
                      setShowActionDialog(false);
                    }}>
                      <Edit className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </DialogFooter>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
