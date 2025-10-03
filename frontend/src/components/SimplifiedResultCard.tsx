import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, useTheme, Divider } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { CalculationService } from '../services/CalculationService';

interface SimplifiedResultCardProps {
  type: 'simple' | 'compound';
  principal: number;
  rate: number;
  timePeriodYears: number;
  compoundingFrequency?: number;
  totalInterest: number;
  totalAmount: number;
  onSave: () => void;
  isLoading?: boolean;
}

export const SimplifiedResultCard: React.FC<SimplifiedResultCardProps> = ({
  type,
  principal,
  rate,
  timePeriodYears,
  compoundingFrequency,
  totalInterest,
  totalAmount,
  onSave,
  isLoading = false,
}) => {
  const theme = useTheme();

  return (
    <Card style={styles.card} elevation={8}>
      <LinearGradient
        colors={type === 'simple' ? ['#667eea', '#764ba2'] : ['#f093fb', '#f5576c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
      >
        <Text variant="headlineSmall" style={styles.title}>
          {type === 'simple' ? '📈 Simple Interest Result' : '🚀 Compound Interest Result'}
        </Text>
      </LinearGradient>

      <Card.Content style={styles.content}>
        {/* Results Section */}
        <View style={styles.resultsSection}>
          <View style={styles.resultRow}>
            <Text variant="titleMedium" style={[styles.resultLabel, { color: theme.colors.onSurface }]}>
              💵 Principal Amount
            </Text>
            <Text variant="titleLarge" style={[styles.resultValue, { color: theme.colors.onSurface }]}>
              {CalculationService.formatINR(principal)}
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.resultRow}>
            <Text variant="titleMedium" style={[styles.resultLabel, { color: theme.colors.secondary }]}>
              💎 Total Interest Earned
            </Text>
            <Text variant="titleLarge" style={[styles.resultValue, { color: theme.colors.secondary }]}>
              {CalculationService.formatINR(totalInterest)}
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.resultRow}>
            <Text variant="titleMedium" style={[styles.resultLabel, { color: theme.colors.primary }]}>
              🏆 Total Maturity Amount
            </Text>
            <Text variant="titleLarge" style={[styles.resultValue, styles.totalValue, { color: theme.colors.primary }]}>
              {CalculationService.formatINR(totalAmount)}
            </Text>
          </View>
        </View>

        <Button
          mode="contained"
          onPress={onSave}
          loading={isLoading}
          disabled={isLoading}
          style={styles.saveButton}
          icon="content-save"
          buttonColor={theme.colors.tertiary}
          textColor={theme.colors.onTertiary}
        >
          💾 Save to History
        </Button>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradientHeader: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    padding: 20,
  },
  resultsSection: {
    marginBottom: 20,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  resultLabel: {
    flex: 1,
    fontWeight: '600',
  },
  resultValue: {
    fontWeight: 'bold',
    textAlign: 'right',
    flex: 1,
  },
  totalValue: {
    fontSize: 18,
  },
  divider: {
    marginVertical: 12,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 4,
  },
});