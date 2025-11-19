import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { toast } from "sonner@2.0.3";
import { 
  ArrowLeft, 
  Store, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  Link as LinkIcon,
  Users,
  Package,
  Check,
  X
} from "lucide-react";
import { SellerAccount } from "./SellerAccountSelector";

interface SellerAccountManagementProps {
  onBack: () => void;
  currentOrganizationId: string;
  userPermissions?: string[];
  sellerAccounts?: SellerAccount[];
  onUpdateAccounts?: (accounts: SellerAccount[]) => void;
}

export default function SellerAccountManagement({ 
  onBack, 
  currentOrganizationId,
  userPermissions = ['admin'],
  sellerAccounts: propAccounts,
  onUpdateAccounts
}: SellerAccountManagementProps) {
  const defaultAccounts: SellerAccount[] = [
    {
      id: 'sa-001',
      name: 'Amazon US - Premium Brands',
      organizationId: currentOrganizationId,
      marketplaceConnections: [
        { marketplace: 'Amazon US', accountId: 'amz-us-001', accountName: 'Premium Seller Account' },
        { marketplace: 'eBay US', accountId: 'ebay-001', accountName: 'Shared eBay Account' },
        { marketplace: 'Walmart', accountId: 'wm-001', accountName: 'Shared Walmart Account' }
      ],
      brands: ['samsung', 'lg', 'sony'],
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: 'sa-002',
      name: 'Amazon US - Budget Electronics',
      organizationId: currentOrganizationId,
      marketplaceConnections: [
        { marketplace: 'Amazon US', accountId: 'amz-us-002', accountName: 'Budget Seller Account' },
        { marketplace: 'eBay US', accountId: 'ebay-001', accountName: 'Shared eBay Account' },
        { marketplace: 'Walmart', accountId: 'wm-001', accountName: 'Shared Walmart Account' }
      ],
      brands: ['hisense', 'tcl'],
      isActive: true,
      createdAt: '2024-02-20'
    },
    {
      id: 'sa-003',
      name: 'Amazon CA - All Brands',
      organizationId: currentOrganizationId,
      marketplaceConnections: [
        { marketplace: 'Amazon CA', accountId: 'amz-ca-001', accountName: 'Canada Seller Account' },
        { marketplace: 'eBay CA', accountId: 'ebay-ca-001', accountName: 'eBay Canada Account' }
      ],
      brands: ['samsung', 'lg', 'hisense'],
      isActive: true,
      createdAt: '2024-03-10'
    }
  ];
  
  const [accounts, setAccounts] = useState<SellerAccount[]>(propAccounts || defaultAccounts);

  // Sync with parent when accounts change
  useEffect(() => {
    if (onUpdateAccounts) {
      onUpdateAccounts(accounts);
    }
  }, [accounts, onUpdateAccounts]);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SellerAccount | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    isActive: true
  });
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null);
  const [inlineEditValue, setInlineEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const hasAdminPermission = userPermissions.includes('admin') || userPermissions.includes('seller_account_management');

  useEffect(() => {
    if (inlineEditingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [inlineEditingId]);

  const handleCreateAccount = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter an account name");
      return;
    }

    const newAccount: SellerAccount = {
      id: `sa-${Date.now()}`,
      name: formData.name,
      organizationId: currentOrganizationId,
      marketplaceConnections: [],
      brands: [],
      isActive: formData.isActive,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setAccounts(prev => [...prev, newAccount]);
    setShowCreateDialog(false);
    setFormData({ name: '', isActive: true });
    toast.success(`Seller account "${newAccount.name}" created successfully`);
  };

  const handleUpdateAccount = () => {
    if (!editingAccount) return;

    setAccounts(prev =>
      prev.map(account =>
        account.id === editingAccount.id
          ? { ...account, name: formData.name, isActive: formData.isActive }
          : account
      )
    );

    setEditingAccount(null);
    setFormData({ name: '', isActive: true });
    toast.success("Seller account updated successfully");
  };

  const handleDeleteAccount = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    if (!account) return;

    if (account.brands.length > 0 || account.marketplaceConnections.length > 0) {
      toast.error("Cannot delete account with active brands or marketplace connections");
      return;
    }

    setAccounts(prev => prev.filter(a => a.id !== accountId));
    toast.success("Seller account deleted successfully");
  };

  const handleToggleActive = (accountId: string) => {
    setAccounts(prev =>
      prev.map(account =>
        account.id === accountId
          ? { ...account, isActive: !account.isActive }
          : account
      )
    );
    
    const account = accounts.find(a => a.id === accountId);
    toast.success(`Account ${account?.isActive ? 'deactivated' : 'activated'}`);
  };

  const openEditDialog = (account: SellerAccount) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      isActive: account.isActive
    });
  };

  const startInlineEdit = (account: SellerAccount) => {
    setInlineEditingId(account.id);
    setInlineEditValue(account.name);
  };

  const saveInlineEdit = () => {
    if (!inlineEditValue.trim()) {
      toast.error("Account name cannot be empty");
      return;
    }

    setAccounts(prev =>
      prev.map(account =>
        account.id === inlineEditingId
          ? { ...account, name: inlineEditValue.trim() }
          : account
      )
    );

    toast.success("Account name updated");
    setInlineEditingId(null);
    setInlineEditValue('');
  };

  const cancelInlineEdit = () => {
    setInlineEditingId(null);
    setInlineEditValue('');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl">Seller Account Management</h1>
                <p className="text-sm text-muted-foreground">
                  Manage multiple seller accounts and their marketplace connections
                </p>
              </div>
            </div>
            {hasAdminPermission && (
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Seller Account
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Total Accounts</CardTitle>
                <Store className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{accounts.length}</div>
              <p className="text-xs text-muted-foreground">
                {accounts.filter(a => a.isActive).length} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Marketplace Connections</CardTitle>
                <LinkIcon className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {accounts.reduce((sum, a) => sum + a.marketplaceConnections.length, 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Across all accounts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Brands Managed</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl">
                {new Set(accounts.flatMap(a => a.brands)).size}
              </div>
              <p className="text-xs text-muted-foreground">
                Unique brands
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Accounts Table */}
        <Card>
          <CardHeader>
            <CardTitle>Seller Accounts</CardTitle>
            <CardDescription>
              View and manage all seller accounts in your organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Marketplace Connections</TableHead>
                  <TableHead>Brands</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 group">
                        <Store className="h-4 w-4 text-muted-foreground" />
                        {inlineEditingId === account.id ? (
                          <div className="flex items-center gap-1">
                            <Input
                              ref={inputRef}
                              value={inlineEditValue}
                              onChange={(e) => setInlineEditValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveInlineEdit();
                                if (e.key === 'Escape') cancelInlineEdit();
                              }}
                              className="h-8"
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={saveInlineEdit}
                              className="h-8 w-8 p-0"
                            >
                              <Check className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={cancelInlineEdit}
                              className="h-8 w-8 p-0"
                            >
                              <X className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span 
                              className="cursor-pointer hover:text-primary transition-colors"
                              onClick={() => hasAdminPermission && startInlineEdit(account)}
                              title={hasAdminPermission ? "Click to edit" : ""}
                            >
                              {account.name}
                            </span>
                            {hasAdminPermission && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => startInlineEdit(account)}
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Edit account name"
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {account.isActive ? (
                        <Badge variant="default" className="bg-green-600">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <XCircle className="mr-1 h-3 w-3" />
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {account.marketplaceConnections.length > 0 ? (
                          account.marketplaceConnections.map((mc, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {mc.marketplace}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">None</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {account.brands.length > 0 ? (
                          <Badge variant="secondary">
                            {account.brands.length} brand{account.brands.length !== 1 ? 's' : ''}
                          </Badge>
                        ) : (
                          <span className="text-sm text-muted-foreground">None</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(account.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {hasAdminPermission && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEditDialog(account)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Switch
                              checked={account.isActive}
                              onCheckedChange={() => handleToggleActive(account.id)}
                            />
                            {account.brands.length === 0 && account.marketplaceConnections.length === 0 && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteAccount(account.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">How Seller Accounts Work</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Store className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm">
                  <strong>Multiple Amazon Accounts:</strong> Create separate seller accounts for each Amazon seller central account you manage
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <LinkIcon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm">
                  <strong>Shared Marketplace Credentials:</strong> eBay, Walmart, and other marketplace connections can be shared across multiple seller accounts
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Package className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm">
                  <strong>Brand Assignment:</strong> Assign specific brands to each seller account to organize your product catalog
                </p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm">
                  <strong>Team Access:</strong> Control which team members can access specific seller accounts through the Admin Console
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showCreateDialog || editingAccount !== null} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingAccount(null);
          setFormData({ name: '', isActive: true });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAccount ? 'Edit Seller Account' : 'Create Seller Account'}
            </DialogTitle>
            <DialogDescription>
              {editingAccount 
                ? 'Update the seller account details' 
                : 'Create a new seller account for your organization'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="accountName">Account Name</Label>
              <Input
                id="accountName"
                placeholder="e.g., Amazon US - Premium Brands"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                Choose a descriptive name to identify this seller account
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Active Status</Label>
                <p className="text-xs text-muted-foreground">
                  Inactive accounts won't appear in dropdowns
                </p>
              </div>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowCreateDialog(false);
                setEditingAccount(null);
                setFormData({ name: '', isActive: true });
              }}
            >
              Cancel
            </Button>
            <Button onClick={editingAccount ? handleUpdateAccount : handleCreateAccount}>
              {editingAccount ? 'Update Account' : 'Create Account'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
