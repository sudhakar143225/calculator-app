import { Calculation } from '../types/Calculation';

export class CalculationService {
  /**
   * Calculate Simple Interest
   * Formula: SI = (Principal × Rate × Time) / 100
   */
  static calculateSimpleInterest(
    principal: number,
    rate: number,
    time: number
  ): number {
    if (principal <= 0 || rate <= 0 || time <= 0) {
      throw new Error('All values must be positive numbers');
    }
    
    return (principal * rate * time) / 100;
  }

  /**
   * Calculate Compound Interest
   * Formula: A = P(1 + r/n)^(nt), CI = A - P
   * Where:
   * P = Principal amount
   * r = Annual interest rate (decimal)
   * n = Number of times interest is compounded per year
   * t = Time in years
   */
  static calculateCompoundInterest(
    principal: number,
    rate: number,
    time: number,
    compoundingFrequency: number = 1
  ): { interest: number; amount: number } {
    if (principal <= 0 || rate <= 0 || time <= 0 || compoundingFrequency <= 0) {
      throw new Error('All values must be positive numbers');
    }

    const r = rate / 100; // Convert percentage to decimal
    const amount = principal * Math.pow(1 + r / compoundingFrequency, compoundingFrequency * time);
    const interest = amount - principal;

    return { interest, amount };
  }

  /**
   * Generate unique ID for calculations
   */
  static generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Format currency value
   */
  static formatCurrency(amount: number, currencyCode: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Convert amount between currencies
   */
  static convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
    exchangeRates: { [key: string]: number }
  ): number {
    if (fromCurrency === toCurrency) return amount;
    
    // Convert to USD first, then to target currency
    const usdAmount = amount / exchangeRates[fromCurrency];
    return usdAmount * exchangeRates[toCurrency];
  }

  /**
   * Validate calculation input
   */
  static validateInput(value: string): { isValid: boolean; error?: string } {
    if (!value || value.trim() === '') {
      return { isValid: false, error: 'This field is required' };
    }

    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return { isValid: false, error: 'Please enter a valid number' };
    }

    if (numValue <= 0) {
      return { isValid: false, error: 'Value must be greater than 0' };
    }

    return { isValid: true };
  }
}