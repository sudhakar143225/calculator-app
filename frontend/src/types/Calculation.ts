export interface Calculation {
  id: string;
  type: 'simple' | 'compound';
  principal: number;
  rate: number;
  givenDate: Date;
  returnDate: Date;
  timePeriodYears: number;
  compoundingFrequency?: number; // Only for compound interest
  totalInterest: number;
  totalAmount: number;
  timestamp: Date;
}

export interface DateRange {
  givenDate: Date;
  returnDate: Date;
  years: number;
  months: number;
  days: number;
}

// Only INR currency as requested
export const CURRENCY = {
  code: 'INR',
  symbol: '₹',
  name: 'Indian Rupee'
};

// Enhanced compounding frequencies with better descriptions
export const COMPOUNDING_OPTIONS = [
  { label: 'Annually (Yearly)', value: 1, description: 'Interest compounded once per year' },
  { label: 'Semi-Annually', value: 2, description: 'Interest compounded twice per year' },
  { label: 'Quarterly', value: 4, description: 'Interest compounded 4 times per year' },
  { label: 'Monthly', value: 12, description: 'Interest compounded 12 times per year' },
  { label: 'Daily', value: 365, description: 'Interest compounded daily' },
];