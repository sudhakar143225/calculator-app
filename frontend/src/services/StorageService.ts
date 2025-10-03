import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calculation } from '../types/Calculation';

const CALCULATIONS_KEY = 'finance_calculations';
const CURRENCY_KEY = 'selected_currency';

export class StorageService {
  static async saveCalculation(calculation: Calculation): Promise<void> {
    try {
      const existing = await this.getCalculations();
      const updated = [calculation, ...existing];
      await AsyncStorage.setItem(CALCULATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving calculation:', error);
      throw error;
    }
  }

  static async getCalculations(): Promise<Calculation[]> {
    try {
      const data = await AsyncStorage.getItem(CALCULATIONS_KEY);
      if (data) {
        const calculations = JSON.parse(data);
        // Convert timestamp strings back to Date objects
        return calculations.map((calc: any) => ({
          ...calc,
          timestamp: new Date(calc.timestamp),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting calculations:', error);
      return [];
    }
  }

  static async updateCalculation(id: string, updatedCalculation: Partial<Calculation>): Promise<void> {
    try {
      const calculations = await this.getCalculations();
      const index = calculations.findIndex(calc => calc.id === id);
      
      if (index !== -1) {
        calculations[index] = { ...calculations[index], ...updatedCalculation };
        await AsyncStorage.setItem(CALCULATIONS_KEY, JSON.stringify(calculations));
      }
    } catch (error) {
      console.error('Error updating calculation:', error);
      throw error;
    }
  }

  static async deleteCalculation(id: string): Promise<void> {
    try {
      const calculations = await this.getCalculations();
      const filtered = calculations.filter(calc => calc.id !== id);
      await AsyncStorage.setItem(CALCULATIONS_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting calculation:', error);
      throw error;
    }
  }

  static async clearAllCalculations(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CALCULATIONS_KEY);
    } catch (error) {
      console.error('Error clearing calculations:', error);
      throw error;
    }
  }

  static async setSelectedCurrency(currencyCode: string): Promise<void> {
    try {
      await AsyncStorage.setItem(CURRENCY_KEY, currencyCode);
    } catch (error) {
      console.error('Error saving currency:', error);
      throw error;
    }
  }

  static async getSelectedCurrency(): Promise<string> {
    try {
      const currency = await AsyncStorage.getItem(CURRENCY_KEY);
      return currency || 'USD';
    } catch (error) {
      console.error('Error getting currency:', error);
      return 'USD';
    }
  }
}