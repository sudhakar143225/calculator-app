import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, useTheme, Divider, Surface } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { CalculationService } from '../services/CalculationService';

interface EnhancedResultCardProps {
  type: 'simple' | 'compound';
  principal: number;
  rate: number;
  givenDate: Date;
  returnDate: Date;
  timePeriodYears: number;
  compoundingFrequency?: number;
  totalInterest: number;
  totalAmount: number;
  onSave: () => void;
  isLoading?: boolean;
}

export const EnhancedResultCard: React.FC<EnhancedResultCardProps> = ({
  type,
  principal,
  rate,
  givenDate,
  returnDate,
  timePeriodYears,
  compoundingFrequency,
  totalInterest,
  totalAmount,
  onSave,
  isLoading = false,
}) => {
  const theme = useTheme();

  const getCompoundingFrequencyText = (freq?: number) => {
    switch (freq) {
      case 1: return 'Annually';
      case 2: return 'Semi-Annually';
      case 4: return 'Quarterly';
      case 12: return 'Monthly';
      case 365: return 'Daily';
      default: return `${freq} times per year`;
    }
  };

  const growthPercentage = CalculationService.calculateGrowthPercentage(principal, totalAmount);
  const timePeriodText = `${Math.floor(timePeriodYears)} years ${Math.floor((timePeriodYears % 1) * 12)} months`;

  return (
    <Card style={styles.card} elevation={8}>
      <LinearGradient
        colors={type === 'simple' ? ['#667eea', '#764ba2'] : ['#f093fb', '#f5576c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
      >
        <Text variant="headlineSmall" style={styles.title}>
          {type === 'simple' ? '📊 Simple Interest Result' : '📈 Compound Interest Result'}
        </Text>
      </LinearGradient>

      <Card.Content style={styles.content}>
        {/* Investment Details Section */}
        <Surface style={[styles.detailsSection, { backgroundColor: theme.colors.surfaceVariant }]} elevation={2}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.primary }]}>
            💰 Investment Details
          </Text>
          
          <View style={styles.detailsGrid}>
            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.label}>Principal Amount:</Text>
              <Text variant="bodyLarge" style={[styles.value, { color: theme.colors.primary }]}>
                {CalculationService.formatINR(principal)}
              </Text>
            </View>
            
            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.label}>Interest Rate:</Text>
              <Text variant="bodyLarge" style={styles.value}>{rate}% per annum</Text>
            </View>
            
            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.label}>Investment Period:</Text>
              <Text variant="bodyLarge" style={styles.value}>{timePeriodText}</Text>
            </View>

            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.label}>Given Date:</Text>
              <Text variant="bodyLarge" style={styles.value}>
                {CalculationService.formatDate(givenDate)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.label}>Return Date:</Text>
              <Text variant="bodyLarge" style={styles.value}>
                {CalculationService.formatDate(returnDate)}
              </Text>
            </View>
            
            {type === 'compound' && compoundingFrequency && (
              <View style={styles.row}>
                <Text variant="bodyMedium" style={styles.label}>Compounding:</Text>
                <Text variant="bodyLarge" style={styles.value}>
                  {getCompoundingFrequencyText(compoundingFrequency)}
                </Text>
              </View>
            )}
          </View>
        </Surface>

        {/* Results Section */}
        <Surface style={[styles.resultsSection, { backgroundColor: theme.colors.secondaryContainer }]} elevation={4}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSecondaryContainer }]}>
            🎯 Calculation Results
          </Text>

          <View style={styles.resultItem}>
            <View style={styles.resultRow}>
              <Text variant="bodyLarge" style={[styles.resultLabel, { color: theme.colors.onSecondaryContainer }]}>
                💵 Principal Amount
              </Text>
              <Text variant="titleLarge" style={[styles.resultValue, { color: theme.colors.onSecondaryContainer }]}>
                {CalculationService.formatINR(principal)}
              </Text>
            </View>
            <Text variant="bodySmall" style={[styles.resultSubtext, { color: theme.colors.onSecondaryContainer }]}>
              ({CalculationService.formatIndianNumber(principal)})
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.resultItem}>
            <View style={styles.resultRow}>
              <Text variant="bodyLarge" style={[styles.resultLabel, { color: theme.colors.secondary }]}>
                💎 Total Interest Earned
              </Text>
              <Text variant="titleLarge" style={[styles.resultValue, { color: theme.colors.secondary }]}>
                {CalculationService.formatINR(totalInterest)}
              </Text>
            </View>
            <Text variant="bodySmall" style={[styles.resultSubtext, { color: theme.colors.secondary }]}>
              ({CalculationService.formatIndianNumber(totalInterest)})
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.resultItem}>
            <View style={styles.resultRow}>
              <Text variant="bodyLarge" style={[styles.resultLabel, { color: theme.colors.primary }]}>
                🏆 Total Maturity Amount
              </Text>
              <Text variant="titleLarge" style={[styles.resultValue, { color: theme.colors.primary, fontWeight: 'bold' }]}>
                {CalculationService.formatINR(totalAmount)}
              </Text>
            </View>
            <Text variant="bodySmall" style={[styles.resultSubtext, { color: theme.colors.primary }]}>
              ({CalculationService.formatIndianNumber(totalAmount)})
            </Text>
          </View>

          {/* Growth Percentage */}
          <Surface style={[styles.growthBadge, { backgroundColor: theme.colors.primaryContainer }]} elevation={2}>
            <Text variant="titleMedium" style={[styles.growthText, { color: theme.colors.onPrimaryContainer }]}>
              📈 Growth: {growthPercentage.toFixed(2)}%
            </Text>
          </Surface>
        </Surface>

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
    padding: 16,
  },
  detailsSection: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  resultsSection: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  detailsGrid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    flex: 1,
    opacity: 0.8,
  },
  value: {
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
  },
  resultItem: {
    marginVertical: 8,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  resultSubtext: {
    textAlign: 'right',
    marginTop: 2,
    fontStyle: 'italic',
  },
  divider: {
    marginVertical: 8,
  },
  growthBadge: {
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  growthText: {
    fontWeight: 'bold',
  },
  saveButton: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 4,
  },
});