import { Button } from './ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { ArrowLeft, Settings } from 'lucide-react';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface ModuleHeaderProps {
  title: string;
  onBack: () => void;
  onNavigate: (page: PageType) => void;
  actions?: React.ReactNode;
}

export function ModuleHeader({ title, onBack, onNavigate, actions }: ModuleHeaderProps) {
  return (
    <div className="border-b bg-card px-6 py-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Inventory
          </Button>
          <div className="h-6 w-px bg-border" />
          <h1 className="text-xl">{title}</h1>
        </div>
        
        <div className="flex items-center gap-2">
          {actions}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                All Modules
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => onNavigate('inventory')}>Manage All Inventory</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('account')}>Account Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('brand-onboarding')}>Brand Onboarding</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('brand-kpi')}>Brand KPI Dashboard</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('order-management')}>Order Management</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('po-generator')}>PO Generator</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('stock-transfers')}>Stock Transfers</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('wms')}>Warehouse Management</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('warehouse-allocation')}>Virtual Warehouse Allocation</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('logistics-tracking')}>Logistics & Shipment Tracking</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('marketplace-connections')}>Marketplace Connections</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('aplus-content')}>A+ Content Manager</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('translation-manager')}>Translation Manager</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('prep-notes')}>Product Prep Notes</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('analytics')}>Analytics Dashboard</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('advanced-reporting')}>Advanced Reporting</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('crm')}>Customer Relationship Management</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('erp')}>Enterprise Resource Planning</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('currency-manager')}>Multi-Currency Manager</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('contract-management')}>Contract Management</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate('document-center')}>Document Center</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate('admin')}>Admin Console</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}