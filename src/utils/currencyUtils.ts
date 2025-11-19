// Currency conversion utilities for Epic Global

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  decimalPlaces: number;
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', decimalPlaces: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', decimalPlaces: 2 },
  { code: 'GBP', symbol: '£', name: 'British Pound', decimalPlaces: 2 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', decimalPlaces: 2 },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', decimalPlaces: 2 },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', decimalPlaces: 2 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimalPlaces: 0 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimalPlaces: 2 },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', decimalPlaces: 2 },
  { code: 'THB', symbol: '฿', name: 'Thai Baht', decimalPlaces: 2 },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', decimalPlaces: 0 },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', decimalPlaces: 0 },
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso', decimalPlaces: 2 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimalPlaces: 2 },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won', decimalPlaces: 0 },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', decimalPlaces: 2 },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', decimalPlaces: 2 },
  { code: 'MXN', symbol: 'Mex$', name: 'Mexican Peso', decimalPlaces: 2 },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', decimalPlaces: 2 },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', decimalPlaces: 2 },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', decimalPlaces: 2 },
];

// Mock exchange rates (In production, fetch from API like exchangerate-api.com)
export const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  SGD: 1.34,
  MYR: 4.47,
  CNY: 7.24,
  JPY: 149.50,
  AUD: 1.53,
  CAD: 1.36,
  THB: 35.20,
  VND: 24500,
  IDR: 15700,
  PHP: 56.50,
  INR: 83.20,
  KRW: 1330,
  HKD: 7.82,
  NZD: 1.67,
  MXN: 17.10,
  BRL: 4.98,
  AED: 3.67,
  SAR: 3.75,
};

/**
 * Convert amount from one currency to another
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number {
  if (fromCurrency === toCurrency) return amount;
  
  const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
  const toRate = EXCHANGE_RATES[toCurrency] || 1;
  
  // Convert to USD first, then to target currency
  const amountInUSD = amount / fromRate;
  const convertedAmount = amountInUSD * toRate;
  
  return convertedAmount;
}

/**
 * Format currency amount with appropriate symbol and decimal places
 */
export function formatCurrency(
  amount: number,
  currencyCode: string,
  options: { showSymbol?: boolean; showCode?: boolean } = {}
): string {
  const { showSymbol = true, showCode = false } = options;
  
  const currency = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode);
  if (!currency) return amount.toFixed(2);
  
  const formattedAmount = amount.toFixed(currency.decimalPlaces);
  
  let result = '';
  if (showSymbol) {
    result = `${currency.symbol}${formattedAmount}`;
  } else {
    result = formattedAmount;
  }
  
  if (showCode) {
    result = `${result} ${currency.code}`;
  }
  
  return result;
}

/**
 * Get currency by code
 */
export function getCurrency(code: string): Currency | undefined {
  return SUPPORTED_CURRENCIES.find(c => c.code === code);
}

/**
 * Get exchange rate between two currencies
 */
export function getExchangeRate(fromCurrency: string, toCurrency: string): number {
  if (fromCurrency === toCurrency) return 1;
  
  const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
  const toRate = EXCHANGE_RATES[toCurrency] || 1;
  
  return toRate / fromRate;
}

/**
 * Update exchange rates from API (mock implementation)
 */
export async function updateExchangeRates(): Promise<Record<string, number>> {
  // In production, fetch from API:
  // const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
  // const data = await response.json();
  // return data.rates;
  
  return EXCHANGE_RATES;
}

/**
 * Get marketplace default currency
 */
export function getMarketplaceCurrency(marketplace: string): string {
  const marketplaceCurrencies: Record<string, string> = {
    'Amazon US': 'USD',
    'Amazon UK': 'GBP',
    'Amazon DE': 'EUR',
    'Amazon FR': 'EUR',
    'Amazon IT': 'EUR',
    'Amazon ES': 'EUR',
    'Amazon CA': 'CAD',
    'Amazon JP': 'JPY',
    'Amazon AU': 'AUD',
    'Amazon SG': 'SGD',
    'Amazon AE': 'AED',
    'Amazon SA': 'SAR',
    'Amazon MX': 'MXN',
    'Amazon BR': 'BRL',
    'Amazon IN': 'INR',
    'eBay US': 'USD',
    'eBay UK': 'GBP',
    'eBay DE': 'EUR',
    'eBay AU': 'AUD',
    'Walmart US': 'USD',
    'Shopee Singapore': 'SGD',
    'Shopee Malaysia': 'MYR',
    'Shopee Thailand': 'THB',
    'Shopee Philippines': 'PHP',
    'Shopee Vietnam': 'VND',
    'Shopee Indonesia': 'IDR',
    'Lazada Singapore': 'SGD',
    'Lazada Malaysia': 'MYR',
    'Lazada Thailand': 'THB',
    'Lazada Philippines': 'PHP',
    'Lazada Vietnam': 'VND',
    'Lazada Indonesia': 'IDR',
    'TikTok Shop US': 'USD',
    'TikTok Shop UK': 'GBP',
    'TikTok Shop SG': 'SGD',
  };
  
  return marketplaceCurrencies[marketplace] || 'USD';
}
