import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  SegmentedButtons,
  useTheme,
  Snackbar,
  Menu,
  Button,
  Text,
  Surface,
  Card,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { InputField } from '../../src/components/InputField';
import { DatePicker } from '../../src/components/DatePicker';
import { EnhancedResultCard } from '../../src/components/EnhancedResultCard';
import { CalculationService } from '../../src/services/CalculationService';
import { StorageService } from '../../src/services/StorageService';
import { Calculation, COMPOUNDING_OPTIONS, CURRENCY } from '../../src/types/Calculation';

type CalculatorType = 'simple' | 'compound';

export default function CalculatorScreen() {
  const theme = useTheme();
  const [calculatorType, setCalculatorType] = useState<CalculatorType>('simple');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [givenDate, setGivenDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)); // 1 year from now
  const [compoundingFrequency, setCompoundingFrequency] = useState(1);
  const [result, setResult] = useState<{
    principal: number;
    totalInterest: number;
    totalAmount: number;
    timePeriodYears: number;
  } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [compoundingMenuVisible, setCompoundingMenuVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const validateInputs = () => {
    const newErrors: { [key: string]: string } = {};

    const principalValidation = CalculationService.validateInput(principal);
    if (!principalValidation.isValid) {
      newErrors.principal = principalValidation.error!;
    }

    const rateValidation = CalculationService.validateInput(rate);
    if (!rateValidation.isValid) {
      newErrors.rate = rateValidation.error!;
    }

    const dateValidation = CalculationService.validateDateRange(givenDate, returnDate);
    if (!dateValidation.isValid) {
      newErrors.dates = dateValidation.error!;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateInterest = () => {
    if (!validateInputs()) return;

    try {
      const p = parseFloat(principal);
      const r = parseFloat(rate);
      const timePeriod = CalculationService.calculateTimePeriod(givenDate, returnDate);

      if (calculatorType === 'simple') {
        const result = CalculationService.calculateSimpleInterest(p, r, timePeriod.years);
        setResult({
          ...result,
          timePeriodYears: timePeriod.years
        });
      } else {
        const result = CalculationService.calculateCompoundInterest(
          p,
          r,
          timePeriod.years,
          compoundingFrequency
        );
        setResult({
          ...result,
          timePeriodYears: timePeriod.years
        });
      }
    } catch (error: any) {
      Alert.alert('Calculation Error', error.message);
    }
  };

  const saveCalculation = async () => {
    if (!result) return;

    setIsSaving(true);
    try {
      const calculation: Calculation = {
        id: CalculationService.generateId(),
        type: calculatorType,
        principal: parseFloat(principal),
        rate: parseFloat(rate),
        givenDate,
        returnDate,
        timePeriodYears: result.timePeriodYears,
        compoundingFrequency: calculatorType === 'compound' ? compoundingFrequency : undefined,
        totalInterest: result.totalInterest,
        totalAmount: result.totalAmount,
        timestamp: new Date(),
      };

      await StorageService.saveCalculation(calculation);
      setSnackbarMessage('💾 Calculation saved successfully!');
      setSnackbarVisible(true);
    } catch (error: any) {
      Alert.alert('Save Error', 'Failed to save calculation. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const clearFields = () => {
    setPrincipal('');
    setRate('');
    setGivenDate(new Date());
    setReturnDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));
    setResult(null);
    setErrors({});
  };

  const getSelectedCompoundingLabel = () => {
    const option = COMPOUNDING_OPTIONS.find(opt => opt.value === compoundingFrequency);
    return option ? option.label : 'Custom';
  };

  const calculateTimePeriodDisplay = () => {
    const timePeriod = CalculationService.calculateTimePeriod(givenDate, returnDate);
    return `${timePeriod.years.toFixed(2)} years (${timePeriod.days} days)`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text variant="headlineMedium" style={styles.headerTitle}>
          💰 Finance Calculator
        </Text>
        <Text variant="bodyMedium" style={styles.headerSubtitle}>
          Calculate your returns with precision
        </Text>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Calculator Type Selector */}
            <Card style={styles.selectorCard} elevation={4}>
              <Card.Content>
                <Text variant="titleMedium" style={[styles.cardTitle, { color: theme.colors.primary }]}>
                  📊 Select Interest Type
                </Text>
                <SegmentedButtons
                  value={calculatorType}
                  onValueChange={(value) => {
                    setCalculatorType(value as CalculatorType);
                    clearFields();
                  }}
                  buttons={[
                    { value: 'simple', label: '📈 Simple Interest' },
                    { value: 'compound', label: '🚀 Compound Interest' },
                  ]}
                  style={styles.segmentedButtons}
                />
              </Card.Content>
            </Card>

            {/* Currency Display */}
            <Card style={styles.currencyCard} elevation={2}>
              <Card.Content style={styles.currencyContent}>
                <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                  💱 Currency: {CURRENCY.symbol} {CURRENCY.name}
                </Text>
              </Card.Content>
            </Card>

            {/* Input Fields */}
            <Card style={styles.inputCard} elevation={4}>
              <Card.Content>
                <Text variant="titleMedium" style={[styles.cardTitle, { color: theme.colors.primary }]}>
                  💰 Investment Details
                </Text>
                
                <InputField
                  label="💵 Principal Amount (₹)"
                  value={principal}
                  onChangeText={setPrincipal}
                  error={errors.principal}
                  placeholder="Enter principal amount"
                />

                <InputField
                  label="📊 Interest Rate (% per annum)"
                  value={rate}
                  onChangeText={setRate}
                  error={errors.rate}
                  placeholder="Enter interest rate"
                />

                <DatePicker
                  label="📅 Given Date (Investment Date)"
                  date={givenDate}
                  onDateChange={setGivenDate}
                  maximumDate={returnDate}
                  error={errors.dates}
                />

                <DatePicker
                  label="📅 Return Date (Maturity Date)"
                  date={returnDate}
                  onDateChange={setReturnDate}
                  minimumDate={givenDate}
                  error={errors.dates}
                />

                {/* Time Period Display */}
                <Surface style={[styles.timePeriodDisplay, { backgroundColor: theme.colors.secondaryContainer }]} elevation={1}>
                  <Text variant="bodyMedium" style={[styles.timePeriodLabel, { color: theme.colors.onSecondaryContainer }]}>
                    ⏱️ Investment Period
                  </Text>
                  <Text variant="titleMedium" style={[styles.timePeriodValue, { color: theme.colors.onSecondaryContainer }]}>
                    {calculateTimePeriodDisplay()}
                  </Text>
                </Surface>
              </Card.Content>
            </Card>

            {/* Compound Interest Options */}
            {calculatorType === 'compound' && (
              <Card style={styles.compoundingCard} elevation={4}>
                <Card.Content>
                  <Text variant="titleMedium" style={[styles.cardTitle, { color: theme.colors.primary }]}>
                    🔄 Compounding Frequency
                  </Text>
                  <Menu
                    visible={compoundingMenuVisible}
                    onDismiss={() => setCompoundingMenuVisible(false)}
                    anchor={
                      <Button
                        mode="outlined"
                        onPress={() => setCompoundingMenuVisible(true)}
                        icon="chevron-down"
                        contentStyle={styles.compoundingButtonContent}
                        style={[styles.compoundingButton, { borderColor: theme.colors.outline }]}
                      >
                        {getSelectedCompoundingLabel()}
                      </Button>
                    }
                  >
                    {COMPOUNDING_OPTIONS.map((option) => (
                      <Menu.Item
                        key={option.value}
                        onPress={() => {
                          setCompoundingFrequency(option.value);
                          setCompoundingMenuVisible(false);
                        }}
                        title={option.label}
                      />
                    ))}
                  </Menu>
                </Card.Content>
              </Card>
            )}

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={calculateInterest}
                style={[styles.button, styles.calculateButton]}
                icon="calculator"
                buttonColor={theme.colors.primary}
              >
                🧮 Calculate
              </Button>
              <Button
                mode="outlined"
                onPress={clearFields}
                style={styles.button}
                icon="eraser"
              >
                🗑️ Clear
              </Button>
            </View>

            {/* Enhanced Result Card */}
            {result !== null && (
              <EnhancedResultCard
                type={calculatorType}
                principal={parseFloat(principal)}
                rate={parseFloat(rate)}
                givenDate={givenDate}
                returnDate={returnDate}
                timePeriodYears={result.timePeriodYears}
                compoundingFrequency={calculatorType === 'compound' ? compoundingFrequency : undefined}
                totalInterest={result.totalInterest}
                totalAmount={result.totalAmount}
                onSave={saveCalculation}
                isLoading={isSaving}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 4,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  selectorCard: {
    marginBottom: 16,
    borderRadius: 16,
  },
  currencyCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  currencyContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  inputCard: {
    marginBottom: 16,
    borderRadius: 16,
  },
  compoundingCard: {
    marginBottom: 16,
    borderRadius: 16,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  segmentedButtons: {
    marginTop: 8,
  },
  timePeriodDisplay: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 8,
    alignItems: 'center',
  },
  timePeriodLabel: {
    marginBottom: 4,
    fontWeight: '500',
  },
  timePeriodValue: {
    fontWeight: 'bold',
  },
  compoundingButton: {
    borderRadius: 12,
    marginTop: 8,
  },
  compoundingButtonContent: {
    flexDirection: 'row-reverse',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
  },
  calculateButton: {
    marginRight: 8,
  },
});