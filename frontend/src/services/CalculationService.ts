import { Calculation, DateRange } from '../types/Calculation';

export class CalculationService {
  /**
   * Calculate time difference between two dates
   */
  static calculateTimePeriod(givenDate: Date, returnDate: Date): DateRange {
    const timeDiff = returnDate.getTime() - givenDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    const years = daysDiff / 365.25; // More accurate with leap years
    const months = (years * 12);
    
    return {
      givenDate,
      returnDate,
      years: parseFloat(years.toFixed(4)),
      months: parseFloat(months.toFixed(2)),
      days: daysDiff
    };
  }

  /**
   * Calculate Simple Interest
   * Formula: SI = (Principal × Rate × Time) / 100
   * Returns: { principal, totalInterest, totalAmount }
   */
  static calculateSimpleInterest(
    principal: number,
    rate: number,
    timePeriodYears: number
  ): { principal: number; totalInterest: number; totalAmount: number } {
    if (principal <= 0 || rate <= 0 || timePeriodYears <= 0) {
      throw new Error('All values must be positive numbers');
    }
    
    // Fixed calculation - round to nearest integer to avoid floating point precision issues
    const totalInterest = Math.round((principal * rate * timePeriodYears) / 100);
    const totalAmount = principal + totalInterest;

    return {
      principal,
      totalInterest,
      totalAmount
    };
  }

  /**
   * Calculate Compound Interest
   * Formula: A = P(1 + r/n)^(nt), CI = A - P
   * Returns: { principal, totalInterest, totalAmount }
   */
  static calculateCompoundInterest(
    principal: number,
    rate: number,
    timePeriodYears: number,
    compoundingFrequency: number = 1
  ): { principal: number; totalInterest: number; totalAmount: number } {
    if (principal <= 0 || rate <= 0 || timePeriodYears <= 0 || compoundingFrequency <= 0) {
      throw new Error('All values must be positive numbers');
    }

    const r = rate / 100; // Convert percentage to decimal
    const totalAmount = Math.round(principal * Math.pow(1 + r / compoundingFrequency, compoundingFrequency * timePeriodYears));
    const totalInterest = totalAmount - principal;

    return {
      principal,
      totalInterest,
      totalAmount
    };
  }

  /**
   * Generate unique ID for calculations
   */
  static generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Format INR currency value with Indian formatting
   */
  static formatINR(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Format number with Indian number system (lakhs, crores)
   */
  static formatIndianNumber(amount: number): string {
    if (amount >= 10000000) { // 1 crore
      return `${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) { // 1 lakh
      return `${(amount / 100000).toFixed(2)} L`;
    } else if (amount >= 1000) { // 1 thousand
      return `${(amount / 1000).toFixed(1)} K`;
    }
    return amount.toFixed(0);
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

  /**
   * Validate date range
   */
  static validateDateRange(givenDate: Date, returnDate: Date): { isValid: boolean; error?: string } {
    if (!givenDate || !returnDate) {
      return { isValid: false, error: 'Both dates are required' };
    }

    if (returnDate <= givenDate) {
      return { isValid: false, error: 'Return date must be after given date' };
    }

    const timeDiff = returnDate.getTime() - givenDate.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (daysDiff < 1) {
      return { isValid: false, error: 'Minimum investment period is 1 day' };
    }

    return { isValid: true };
  }

  /**
   * Format date for display
   */
  static formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(date);
  }

  /**
   * Calculate investment growth percentage
   */
  static calculateGrowthPercentage(principal: number, totalAmount: number): number {
    return ((totalAmount - principal) / principal) * 100;
  }
}