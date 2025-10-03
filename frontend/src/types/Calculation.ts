export interface Calculation {
  id: string;
  type: 'simple' | 'compound';
  principal: number;
  rate: number;
  time: number;
  compoundingFrequency?: number; // Only for compound interest
  result: number;
  currency: string;
  timestamp: Date;
}

export interface CurrencyRate {
  [key: string]: number;
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
];

// Mock exchange rates (in real app, fetch from API)
export const MOCK_EXCHANGE_RATES: CurrencyRate = {
  USD: 1.0,
  EUR: 0.85,
  GBP: 0.73,
  JPY: 110.0,
  INR: 74.5,
  CAD: 1.25,
  AUD: 1.35,
  CHF: 0.92,
};