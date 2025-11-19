import { useState, useRef, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Store, Plus, CheckCircle2, Edit2, Check, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { toast } from "sonner@2.0.3";

export interface SellerAccount {
  id: string;
  name: string;
  organizationId: string;
  marketplaceConnections: Array<{
    marketplace: string;
    accountId: string;
    accountName: string;
  }>;
  brands: string[];
  isActive: boolean;
  createdAt: string;
}

interface SellerAccountSelectorProps {
  selectedAccountId: string | 'all';
  onAccountChange: (accountId: string | 'all') => void;
  accounts: SellerAccount[];
  onUpdateAccounts?: (accounts: SellerAccount[]) => void;
  onManageAccounts?: () => void;
  showProductCount?: boolean;
  productCounts?: Record<string, number>;
}

export function SellerAccountSelector({
  selectedAccountId,
  onAccountChange,
  accounts,
  onUpdateAccounts,
  onManageAccounts,
  showProductCount = false,
  productCounts = {}
}: SellerAccountSelectorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  
  const activeAccounts = accounts.filter(a => a.isActive);
  const selectedAccount = accounts.find(a => a.id === selectedAccountId);
  
  // Calculate total products across all accounts
  const totalProducts = Object.values(productCounts).reduce((sum, count) => sum + count, 0);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const startEdit = (accountId: string, currentName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(accountId);
    setEditingValue(currentName);
  };

  const saveEdit = (accountId: string) => {
    if (!editingValue.trim()) {
      toast.error("Account name cannot be empty");
      return;
    }

    if (onUpdateAccounts) {
      const updatedAccounts = accounts.map(acc =>
        acc.id === accountId ? { ...acc, name: editingValue.trim() } : acc
      );
      onUpdateAccounts(updatedAccounts);
      toast.success("Account name updated");
    }

    setEditingId(null);
    setEditingValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingValue('');
  };
  
  return (
    <div className="flex items-center gap-2">
      <Select value={selectedAccountId} onValueChange={onAccountChange}>
        <SelectTrigger className="w-[280px]">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-muted-foreground" />
            <SelectValue>
              {selectedAccountId === 'all' ? (
                <span>All Seller Accounts</span>
              ) : (
                <span>{selectedAccount?.name || 'Select Account'}</span>
              )}
            </SelectValue>
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">
            <div className="flex items-center justify-between w-full gap-4">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4" />
                <span>All Seller Accounts</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {activeAccounts.length} accounts
                </Badge>
                {showProductCount && (
                  <Badge variant="secondary" className="text-xs">
                    {totalProducts.toLocaleString()} products
                  </Badge>
                )}
              </div>
            </div>
          </SelectItem>
          
          {activeAccounts.length > 0 && (
            <div className="px-2 py-1.5 text-xs text-muted-foreground border-t mt-1 pt-2">
              Individual Accounts
            </div>
          )}
          
          {activeAccounts.map((account) => (
            <SelectItem key={account.id} value={account.id} className="group">
              <div className="flex items-center justify-between w-full gap-4">
                {editingId === account.id ? (
                  <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                    <Input
                      ref={inputRef}
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') saveEdit(account.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="h-7 text-sm"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        saveEdit(account.id);
                      }}
                      className="h-7 w-7 p-0"
                    >
                      <Check className="h-3 w-3 text-green-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        cancelEdit();
                      }}
                      className="h-7 w-7 p-0"
                    >
                      <X className="h-3 w-3 text-red-600" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      <span>{account.name}</span>
                      {onUpdateAccounts && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => startEdit(account.id, account.name, e)}
                          className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Edit account name"
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {account.marketplaceConnections.length > 0 && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-help">
                                <Badge variant="outline" className="text-xs">
                                  {account.marketplaceConnections.length} marketplaces
                                </Badge>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-xs">
                                {account.marketplaceConnections.map((mc, idx) => (
                                  <div key={idx}>{mc.marketplace}: {mc.accountName}</div>
                                ))}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      {showProductCount && (
                        <Badge variant="secondary" className="text-xs">
                          {(productCounts[account.id] || 0).toLocaleString()}
                        </Badge>
                      )}
                    </div>
                  </>
                )}
              </div>
            </SelectItem>
          ))}
          
          {activeAccounts.length === 0 && (
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">
              No seller accounts found
            </div>
          )}
        </SelectContent>
      </Select>
      
      {onManageAccounts && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                size="sm" 
                variant="outline"
                onClick={onManageAccounts}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Manage Seller Accounts</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
}
