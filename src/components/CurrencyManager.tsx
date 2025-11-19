import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ModuleHeader } from './ModuleHeader';
import { 
  DollarSign, 
  TrendingUp, 
  RefreshCw,
  Calculator,
  Globe,
  CheckCircle2,
  Info
} from 'lucide-react';
import { 
  SUPPORTED_CURRENCIES, 
  EXCHANGE_RATES, 
  convertCurrency, 
  formatCurrency,
  getExchangeRate,
  getMarketplaceCurrency
} from '../utils/currencyUtils';

type PageType = 'inventory' | 'account' | 'po-generator' | 'brand-management' | 'wms' | 'analytics' | 'erp' | 'admin' | 'brand-onboarding' | 'brand-kpi' | 'advanced-reporting' | 'warehouse-allocation' | 'aplus-content' | 'prep-notes' | 'order-management' | 'marketplace-connections' | 'contract-management' | 'stock-transfers' | 'currency-manager' | 'logistics-tracking' | 'document-center' | 'crm' | 'translation-manager';

interface CurrencyManagerProps {
  onBack: () => void;
  onNavigate: (page: PageType) => void;
}

export default function CurrencyManager({ onBack, onNavigate }: CurrencyManagerProps) {
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [convertAmount, setConvertAmount] = useState<number>(100);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleString());

  const convertedAmount = convertCurrency(convertAmount, fromCurrency, toCurrency);
  const exchangeRate = getExchangeRate(fromCurrency, toCurrency);

  const handleRefreshRates = () => {
    setLastUpdated(new Date().toLocaleString());
    // In production, this would fetch new rates from API
  };

  // Example marketplace currency mappings
  const marketplaceCurrencies = [
    { marketplace: 'Amazon US', currency: 'USD', revenue: 1250000 },
    { marketplace: 'Amazon UK', currency: 'GBP', revenue: 450000 },
    { marketplace: 'Amazon DE', currency: 'EUR', revenue: 380000 },
    { marketplace: 'Amazon JP', currency: 'JPY', revenue: 52000000 },
    { marketplace: 'Shopee Singapore', currency: 'SGD', revenue: 125000 },
    { marketplace: 'Lazada Malaysia', currency: 'MYR', revenue: 320000 },
  ];

  const totalRevenueUSD = marketplaceCurrencies.reduce((sum, m) => {
    return sum + convertCurrency(m.revenue, m.currency, 'USD');
  }, 0);

  return (
    <div className="min-h-screen bg-background">
      <ModuleHeader 
        title="Multi-Currency Manager"
        onBack={onBack}
        onNavigate={onNavigate}
        actions={
          <Button size="sm" className="gap-2" onClick={handleRefreshRates}>
            <RefreshCw className="h-4 w-4" />
            Refresh Exchange Rates
          </Button>
        }
      />
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto h-full overflow-y-auto">

      {/* Currency Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Last Updated:</strong> {lastUpdated} • Exchange rates are updated in real-time.
          All conversions use USD as the base currency for consistency.
        </AlertDescription>
      </Alert>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Supported Currencies</CardDescription>
            <CardTitle className="text-3xl">{SUPPORTED_CURRENCIES.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Globe className="h-4 w-4" />
              <span>Global coverage</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Base Currency</CardDescription>
            <CardTitle className="text-3xl">{baseCurrency}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <DollarSign className="h-4 w-4" />
              <span>US Dollar</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Revenue (USD)</CardDescription>
            <CardTitle className="text-3xl">${(totalRevenueUSD / 1000000).toFixed(2)}M</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600">
              <TrendingUp className="h-4 w-4" />
              <span>All marketplaces</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active Marketplaces</CardDescription>
            <CardTitle className="text-3xl">{marketplaceCurrencies.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-purple-600">
              <CheckCircle2 className="h-4 w-4" />
              <span>Multi-currency</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="converter" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="converter">Currency Converter</TabsTrigger>
          <TabsTrigger value="rates">Exchange Rates</TabsTrigger>
          <TabsTrigger value="marketplace">Marketplace Currencies</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Currency Converter */}
        <TabsContent value="converter">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Currency Converter
              </CardTitle>
              <CardDescription>
                Convert amounts between different currencies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    value={convertAmount}
                    onChange={(e) => setConvertAmount(parseFloat(e.target.value) || 0)}
                    placeholder="Enter amount"
                  />
                </div>
                <div>
                  <Label>From Currency</Label>
                  <select 
                    className="w-full p-2 border rounded-md"
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                  >
                    {SUPPORTED_CURRENCIES.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>To Currency</Label>
                  <select 
                    className="w-full p-2 border rounded-md"
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                  >
                    {SUPPORTED_CURRENCIES.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">Converted Amount</p>
                  <p className="text-4xl">
                    {formatCurrency(convertedAmount, toCurrency)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Exchange Rate: 1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Original Amount</p>
                  <p className="text-2xl">{formatCurrency(convertAmount, fromCurrency)}</p>
                </div>
                <div className="p-4 border rounded-lg bg-green-50">
                  <p className="text-sm text-gray-600 mb-1">Converted Amount</p>
                  <p className="text-2xl">{formatCurrency(convertedAmount, toCurrency)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Exchange Rates Table */}
        <TabsContent value="rates">
          <Card>
            <CardHeader>
              <CardTitle>Current Exchange Rates</CardTitle>
              <CardDescription>
                All rates shown relative to USD (1 USD = X {baseCurrency})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Currency Code</TableHead>
                    <TableHead>Currency Name</TableHead>
                    <TableHead>Symbol</TableHead>
                    <TableHead className="text-right">Rate to USD</TableHead>
                    <TableHead className="text-right">1 USD =</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SUPPORTED_CURRENCIES.map((currency) => {
                    const rate = EXCHANGE_RATES[currency.code] || 1;
                    return (
                      <TableRow key={currency.code}>
                        <TableCell>
                          <Badge variant="outline">{currency.code}</Badge>
                        </TableCell>
                        <TableCell>{currency.name}</TableCell>
                        <TableCell>{currency.symbol}</TableCell>
                        <TableCell className="text-right">
                          {(1 / rate).toFixed(6)}
                        </TableCell>
                        <TableCell className="text-right">
                          {rate.toFixed(4)} {currency.code}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Marketplace Currencies */}
        <TabsContent value="marketplace">
          <Card>
            <CardHeader>
              <CardTitle>Marketplace Currency Overview</CardTitle>
              <CardDescription>
                Revenue by marketplace in local and USD equivalent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Marketplace</TableHead>
                    <TableHead>Local Currency</TableHead>
                    <TableHead className="text-right">Local Revenue</TableHead>
                    <TableHead className="text-right">USD Equivalent</TableHead>
                    <TableHead className="text-right">% of Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {marketplaceCurrencies.map((marketplace) => {
                    const usdRevenue = convertCurrency(
                      marketplace.revenue,
                      marketplace.currency,
                      'USD'
                    );
                    const percentage = (usdRevenue / totalRevenueUSD) * 100;
                    
                    return (
                      <TableRow key={marketplace.marketplace}>
                        <TableCell>{marketplace.marketplace}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{marketplace.currency}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(marketplace.revenue, marketplace.currency)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(usdRevenue, 'USD')}
                        </TableCell>
                        <TableCell className="text-right">
                          {percentage.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  <TableRow className="font-medium bg-gray-50">
                    <TableCell colSpan={3}>Total (USD)</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalRevenueUSD, 'USD')}
                    </TableCell>
                    <TableCell className="text-right">100%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Currency Settings</CardTitle>
              <CardDescription>
                Configure global currency preferences and automatic conversion rules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Base Currency for Reporting</Label>
                <select 
                  className="w-full p-2 border rounded-md mt-1"
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                >
                  {SUPPORTED_CURRENCIES.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 mt-1">
                  All financial reports will show totals in this currency
                </p>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-4">Automatic Currency Conversion Rules</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p>Auto-convert marketplace revenues to base currency</p>
                      <p className="text-sm text-gray-600">Enable automatic conversion for reporting</p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p>Update exchange rates automatically</p>
                      <p className="text-sm text-gray-600">Refresh rates every hour</p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p>Round converted amounts</p>
                      <p className="text-sm text-gray-600">Round to 2 decimal places in reports</p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-medium mb-4">Exchange Rate API Configuration</h3>
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Configure your preferred exchange rate provider (e.g., exchangerate-api.com, Open Exchange Rates, XE.com)
                  </AlertDescription>
                </Alert>
                <div className="mt-4 space-y-4">
                  <div>
                    <Label>API Provider</Label>
                    <select className="w-full p-2 border rounded-md mt-1">
                      <option>exchangerate-api.com</option>
                      <option>Open Exchange Rates</option>
                      <option>XE.com API</option>
                      <option>Custom API</option>
                    </select>
                  </div>
                  <div>
                    <Label>API Key</Label>
                    <Input type="password" placeholder="Enter your API key" />
                  </div>
                  <Button variant="outline">Test Connection</Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button>Save Settings</Button>
                <Button variant="outline">Reset to Defaults</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}
