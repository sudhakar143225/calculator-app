import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, useTheme, Divider } from 'react-native-paper';
import { CalculationService } from '../services/CalculationService';

interface ResultCardProps {
  type: 'simple' | 'compound';
  principal: number;
  rate: number;
  time: number;
  compoundingFrequency?: number;
  result: number;
  totalAmount?: number;
  currency: string;
  onSave: () => void;
  isLoading?: boolean;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  type,
  principal,
  rate,
  time,
  compoundingFrequency,
  result,
  totalAmount,
  currency,
  onSave,
  isLoading = false,
}) => {
  const theme = useTheme();

  const getCompoundingFrequencyText = (freq?: number) => {
    switch (freq) {
      case 1: return 'Annually';
      case 4: return 'Quarterly';
      case 12: return 'Monthly';
      case 365: return 'Daily';
      default: return `${freq} times per year`;
    }
  };

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]}>
      <Card.Content>
        <Text variant="headlineSmall" style={[styles.title, { color: theme.colors.primary }]}>
          {type === 'simple' ? 'Simple Interest' : 'Compound Interest'} Result
        </Text>
        
        <View style={styles.detailsContainer}>
          <View style={styles.row}>
            <Text variant="bodyMedium">Principal Amount:</Text>
            <Text variant="bodyMedium" style={styles.value}>
              {CalculationService.formatCurrency(principal, currency)}
            </Text>
          </View>
          
          <View style={styles.row}>
            <Text variant="bodyMedium">Interest Rate:</Text>
            <Text variant="bodyMedium" style={styles.value}>{rate}% per annum</Text>
          </View>
          
          <View style={styles.row}>
            <Text variant="bodyMedium">Time Period:</Text>
            <Text variant="bodyMedium" style={styles.value}>{time} years</Text>
          </View>
          
          {type === 'compound' && compoundingFrequency && (
            <View style={styles.row}>
              <Text variant="bodyMedium">Compounding:</Text>
              <Text variant="bodyMedium" style={styles.value}>
                {getCompoundingFrequencyText(compoundingFrequency)}
              </Text>
            </View>
          )}
        </View>

        <Divider style={styles.divider} />

        <View style={styles.resultContainer}>
          <View style={styles.row}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
              Interest Earned:
            </Text>
            <Text variant="titleMedium" style={[styles.resultValue, { color: theme.colors.primary }]}>
              {CalculationService.formatCurrency(result, currency)}
            </Text>
          </View>
          
          {type === 'compound' && totalAmount && (
            <View style={styles.row}>
              <Text variant="titleMedium" style={{ color: theme.colors.secondary }}>
                Total Amount:
              </Text>
              <Text variant="titleMedium" style={[styles.resultValue, { color: theme.colors.secondary }]}>
                {CalculationService.formatCurrency(totalAmount, currency)}
              </Text>
            </View>
          )}
        </View>

        <Button
          mode="contained"
          onPress={onSave}
          loading={isLoading}
          disabled={isLoading}
          style={styles.saveButton}
          icon="content-save"
        >
          Save Calculation
        </Button>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 16,
    elevation: 4,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: 'bold',
  },
  detailsContainer: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  value: {
    fontWeight: '600',
  },
  divider: {
    marginVertical: 16,
  },
  resultContainer: {
    marginBottom: 20,
  },
  resultValue: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveButton: {
    marginTop: 8,
  },
});