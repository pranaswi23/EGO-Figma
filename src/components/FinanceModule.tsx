import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { ArrowLeft, Plus, Search, Filter, Download, Upload, Eye, Edit, Trash2, DollarSign, TrendingUp, TrendingDown, Calendar as CalendarIcon, FileText, CreditCard, Building, Users, Calculator, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { format } from 'date-fns';

interface FinanceModuleProps {
  onBack: () => void;
}

interface Account {
  id: string;
  name: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  subtype: string;
  balance: number;
  description: string;
  isActive: boolean;
  parentId?: string;
}

interface Transaction {
  id: string;
  date: string;
  description: string;
  reference?: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  category: string;
  attachments?: string[];
  notes?: string;
  reconciled: boolean;
  createdBy: string;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  tax: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue' | 'Cancelled';
  items: InvoiceItem[];
  notes?: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface Expense {
  id: string;
  date: string;
  vendor: string;
  category: string;
  description: string;
  amount: number;
  tax: number;
  total: number;
  status: 'Pending' | 'Approved' | 'Paid';
  receipt?: string;
  account: string;
  notes?: string;
}

// Mock data
const mockAccounts: Account[] = [
  { id: '1000', name: 'Checking Account', type: 'Asset', subtype: 'Bank', balance: 125430.50, description: 'Main business checking', isActive: true },
  { id: '1100', name: 'Inventory', type: 'Asset', subtype: 'Current Asset', balance: 850000.00, description: 'Product inventory', isActive: true },
  { id: '1200', name: 'Accounts Receivable', type: 'Asset', subtype: 'Current Asset', balance: 45230.80, description: 'Customer payments due', isActive: true },
  { id: '2000', name: 'Accounts Payable', type: 'Liability', subtype: 'Current Liability', balance: -32450.60, description: 'Supplier payments due', isActive: true },
  { id: '3000', name: 'Owner Equity', type: 'Equity', subtype: 'Capital', balance: -500000.00, description: 'Owner investment', isActive: true },
  { id: '4000', name: 'Sales Revenue', type: 'Revenue', subtype: 'Operating Revenue', balance: -2456789.50, description: 'Product sales', isActive: true },
  { id: '5000', name: 'Cost of Goods Sold', type: 'Expense', subtype: 'Direct Costs', balance: 1456890.30, description: 'Direct product costs', isActive: true },
  { id: '6000', name: 'Marketplace Fees', type: 'Expense', subtype: 'Operating Expense', balance: 295240.80, description: 'Amazon, eBay fees', isActive: true },
  { id: '6100', name: 'Advertising', type: 'Expense', subtype: 'Operating Expense', balance: 124567.90, description: 'Marketing and ads', isActive: true },
  { id: '6200', name: 'Office Rent', type: 'Expense', subtype: 'Operating Expense', balance: 36000.00, description: 'Monthly office rent', isActive: true }
];

const mockTransactions: Transaction[] = [
  {
    id: 'TXN-001',
    date: '2024-10-06',
    description: 'Amazon Sales Payment',
    reference: 'AMZ-PAY-001',
    debitAccount: '1000',
    creditAccount: '4000',
    amount: 15678.90,
    category: 'Sales',
    reconciled: true,
    createdBy: 'system'
  },
  {
    id: 'TXN-002',
    date: '2024-10-05',
    description: 'Samsung Inventory Purchase',
    reference: 'PO-2024-001',
    debitAccount: '1100',
    creditAccount: '2000',
    amount: 45000.00,
    category: 'Inventory',
    reconciled: false,
    createdBy: 'admin'
  },
  {
    id: 'TXN-003',
    date: '2024-10-04',
    description: 'Amazon Referral Fees',
    reference: 'AMZ-FEE-001',
    debitAccount: '6000',
    creditAccount: '1000',
    amount: 2350.45,
    category: 'Fees',
    reconciled: true,
    createdBy: 'system'
  }
];

const mockInvoices: Invoice[] = [
  {
    id: 'INV-001',
    invoiceNumber: 'INV-2024-001',
    customerId: 'CUST-001',
    customerName: 'TechCorp Solutions',
    issueDate: '2024-10-01',
    dueDate: '2024-10-31',
    amount: 15000.00,
    tax: 1200.00,
    total: 16200.00,
    status: 'Sent',
    items: [
      { id: '1', description: 'Samsung TVs - Bulk Order', quantity: 50, rate: 300.00, amount: 15000.00 }
    ]
  }
];

const mockExpenses: Expense[] = [
  {
    id: 'EXP-001',
    date: '2024-10-05',
    vendor: 'Amazon Advertising',
    category: 'Marketing',
    description: 'PPC Campaign - October',
    amount: 1500.00,
    tax: 0,
    total: 1500.00,
    status: 'Paid',
    account: '6100'
  },
  {
    id: 'EXP-002',
    date: '2024-10-01',
    vendor: 'Office Landlord',
    category: 'Rent',
    description: 'October Office Rent',
    amount: 3000.00,
    tax: 0,
    total: 3000.00,
    status: 'Paid',
    account: '6200'
  }
];

const cashFlowData = [
  { month: 'Jan', inflow: 185000, outflow: 140000, net: 45000 },
  { month: 'Feb', inflow: 202000, outflow: 150000, net: 52000 },
  { month: 'Mar', inflow: 218000, outflow: 160000, net: 58000 },
  { month: 'Apr', inflow: 195000, outflow: 147000, net: 48000 },
  { month: 'May', inflow: 235000, outflow: 170000, net: 65000 },
  { month: 'Jun', inflow: 258000, outflow: 186000, net: 72000 }
];

const expenseBreakdown = [
  { name: 'COGS', value: 59.3, amount: 1456890.30, color: '#ef4444' },
  { name: 'Marketplace Fees', value: 12.0, amount: 295240.80, color: '#f97316' },
  { name: 'Advertising', value: 5.1, amount: 124567.90, color: '#eab308' },
  { name: 'Operating', value: 23.6, amount: 580000.00, color: '#22c55e' }
];

export function FinanceModule({ onBack }: FinanceModuleProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  // Calculate financial metrics with useMemo for performance
  const financialMetrics = useMemo(() => {
    const totalAssets = mockAccounts.filter(acc => acc.type === 'Asset').reduce((sum, acc) => sum + acc.balance, 0);
    const totalLiabilities = Math.abs(mockAccounts.filter(acc => acc.type === 'Liability').reduce((sum, acc) => sum + acc.balance, 0));
    const totalEquity = Math.abs(mockAccounts.filter(acc => acc.type === 'Equity').reduce((sum, acc) => sum + acc.balance, 0));
    const totalRevenue = Math.abs(mockAccounts.filter(acc => acc.type === 'Revenue').reduce((sum, acc) => sum + acc.balance, 0));
    const totalExpenses = mockAccounts.filter(acc => acc.type === 'Expense').reduce((sum, acc) => sum + acc.balance, 0);
    const netIncome = totalRevenue - totalExpenses;
    
    return {
      totalAssets,
      totalLiabilities,
      totalEquity,
      totalRevenue,
      totalExpenses,
      netIncome
    };
  }, []);

  const { totalAssets, totalLiabilities, totalEquity, totalRevenue, totalExpenses, netIncome } = financialMetrics;

  // Create account lookup map for performance
  const accountLookup = useMemo(() => {
    return mockAccounts.reduce((acc, account) => {
      acc[account.id] = account;
      return acc;
    }, {} as Record<string, Account>);
  }, []);

  // Filter accounts based on search and filter type
  const filteredAccounts = useMemo(() => {
    return mockAccounts.filter(account => {
      const matchesSearch = account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           account.id.includes(searchTerm);
      const matchesType = filterType === 'all' || account.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [searchTerm, filterType]);

  const formatCurrency = useMemo(() => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    });
    return (value: number) => formatter.format(Math.abs(value));
  }, []);

  const getAccountTypeBadge = (type: string) => {
    const colors = {
      Asset: 'bg-blue-100 text-blue-800',
      Liability: 'bg-red-100 text-red-800',
      Equity: 'bg-purple-100 text-purple-800',
      Revenue: 'bg-green-100 text-green-800',
      Expense: 'bg-orange-100 text-orange-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Paid: 'bg-green-100 text-green-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Overdue: 'bg-red-100 text-red-800',
      Draft: 'bg-gray-100 text-gray-800',
      Sent: 'bg-blue-100 text-blue-800',
      Approved: 'bg-purple-100 text-purple-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to ERP
            </Button>
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              <h1 className="text-xl font-semibold">Financial Management</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="accounts">Chart of Accounts</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalAssets)}</div>
                  <p className="text-xs text-muted-foreground">+12.3% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Liabilities</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalLiabilities)}</div>
                  <p className="text-xs text-muted-foreground">-5.7% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Worth</CardTitle>
                  <DollarSign className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalAssets - totalLiabilities)}</div>
                  <p className="text-xs text-muted-foreground">Assets minus Liabilities</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue (YTD)</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                  <p className="text-xs text-muted-foreground">+18.5% vs last year</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Income</CardTitle>
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(netIncome)}</div>
                  <p className="text-xs text-muted-foreground">
                    {((netIncome / totalRevenue) * 100).toFixed(1)}% profit margin
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Cash Flow Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={cashFlowData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Line type="monotone" dataKey="inflow" stroke="#10b981" strokeWidth={2} name="Cash Inflow" />
                        <Line type="monotone" dataKey="outflow" stroke="#ef4444" strokeWidth={2} name="Cash Outflow" />
                        <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={3} name="Net Cash Flow" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Expense Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expenseBreakdown}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label={(entry) => `${entry.name}: ${entry.value}%`}
                        >
                          {expenseBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value, name, props) => [
                          `${value}% (${formatCurrency(props.payload.amount)})`,
                          name
                        ]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-4 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Create Invoice</p>
                      <p className="text-sm text-muted-foreground">Generate new invoice</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CreditCard className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Record Expense</p>
                      <p className="text-sm text-muted-foreground">Add new expense</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <DollarSign className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Record Payment</p>
                      <p className="text-sm text-muted-foreground">Log received payment</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <BarChart3 className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium">View Reports</p>
                      <p className="text-sm text-muted-foreground">Financial reports</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Chart of Accounts Tab */}
          <TabsContent value="accounts" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chart of Accounts</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Account
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Account #</TableHead>
                      <TableHead>Account Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Subtype</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAccounts.map((account) => (
                      <TableRow key={account.id}>
                        <TableCell className="font-mono">{account.id}</TableCell>
                        <TableCell className="font-medium">{account.name}</TableCell>
                        <TableCell>
                          <Badge className={getAccountTypeBadge(account.type)}>
                            {account.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{account.subtype}</TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(account.balance)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Transactions</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Transaction
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="expenses">Expenses</SelectItem>
                  <SelectItem value="inventory">Inventory</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Debit Account</TableHead>
                      <TableHead>Credit Account</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockTransactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>{format(new Date(transaction.date), 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="font-medium">{transaction.description}</TableCell>
                        <TableCell className="font-mono text-sm">{transaction.reference}</TableCell>
                        <TableCell>{accountLookup[transaction.debitAccount]?.name}</TableCell>
                        <TableCell>{accountLookup[transaction.creditAccount]?.name}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(transaction.amount)}</TableCell>
                        <TableCell>
                          <Badge className={transaction.reconciled ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {transaction.reconciled ? 'Reconciled' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Invoices</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Invoice
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-mono">{invoice.invoiceNumber}</TableCell>
                        <TableCell className="font-medium">{invoice.customerName}</TableCell>
                        <TableCell>{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(invoice.total)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Expenses Tab */}
          <TabsContent value="expenses" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Expenses</h2>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Record Expense
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockExpenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell>{format(new Date(expense.date), 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="font-medium">{expense.vendor}</TableCell>
                        <TableCell>{expense.category}</TableCell>
                        <TableCell>{expense.description}</TableCell>
                        <TableCell className="text-right font-mono">{formatCurrency(expense.total)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(expense.status)}>
                            {expense.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            {expense.receipt && (
                              <Button variant="ghost" size="sm">
                                <FileText className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <h2 className="text-lg font-semibold">Financial Reports</h2>
            
            <div className="grid grid-cols-3 gap-6">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Profit & Loss</p>
                      <p className="text-sm text-muted-foreground">Income statement</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <FileText className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Balance Sheet</p>
                      <p className="text-sm text-muted-foreground">Financial position</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Cash Flow</p>
                      <p className="text-sm text-muted-foreground">Cash movements</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">Generate Report</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}