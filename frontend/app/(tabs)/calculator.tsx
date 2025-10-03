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
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { InputField } from '../../src/components/InputField';
import { SimplifiedResultCard } from '../../src/components/SimplifiedResultCard';
import { CalculationService } from '../../src/services/CalculationService';
import { StorageService } from '../../src/services/StorageService';
import { Calculation, COMPOUNDING_OPTIONS } from '../../src/types/Calculation';

type CalculatorType = 'simple' | 'compound';

export default function CalculatorScreen() {
  const theme = useTheme();
  const [calculatorType, setCalculatorType] = useState<CalculatorType>('simple');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');
  const [months, setMonths] = useState('');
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

    const yearsValidation = CalculationService.validateInput(years);
    if (!yearsValidation.isValid) {
      newErrors.years = yearsValidation.error!;
    }

    // Months is optional, but if provided should be valid
    if (months && months.trim() !== '') {
      const monthsNum = parseFloat(months);
      if (isNaN(monthsNum) || monthsNum < 0 || monthsNum >= 12) {
        newErrors.months = 'Months should be between 0-11';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTimePeriod = () => {
    const y = parseFloat(years) || 0;
    const m = parseFloat(months) || 0;
    return y + (m / 12);
  };

  const calculateInterest = () => {
    if (!validateInputs()) return;

    try {
      const p = parseFloat(principal);
      const r = parseFloat(rate);
      const timePeriodYears = calculateTimePeriod();

      if (calculatorType === 'simple') {
        const result = CalculationService.calculateSimpleInterest(p, r, timePeriodYears);
        setResult({
          ...result,
          timePeriodYears
        });
      } else {
        const result = CalculationService.calculateCompoundInterest(
          p,
          r,
          timePeriodYears,
          compoundingFrequency
        );
        setResult({
          ...result,
          timePeriodYears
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
        givenDate: new Date(), // Current date as placeholder
        returnDate: new Date(Date.now() + result.timePeriodYears * 365 * 24 * 60 * 60 * 1000),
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
    setYears('');
    setMonths('');
    setResult(null);
    setErrors({});
  };

  const getSelectedCompoundingLabel = () => {
    const option = COMPOUNDING_OPTIONS.find(opt => opt.value === compoundingFrequency);
    return option ? option.label : 'Custom';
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

            {/* Input Fields */}
            <View style={styles.inputSection}>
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

              {/* Time Period Section */}
              <View style={styles.timePeriodSection}>
                <Text variant="bodyMedium" style={[styles.sectionLabel, { color: theme.colors.onSurface }]}>
                  ⏱️ Time Period
                </Text>
                
                <View style={styles.timeInputRow}>
                  <View style={styles.timeInputHalf}>
                    <InputField
                      label="Years"
                      value={years}
                      onChangeText={setYears}
                      error={errors.years}
                      placeholder="Years"
                    />
                  </View>
                  
                  <View style={styles.timeInputHalf}>
                    <InputField
                      label="Months (0-11)"
                      value={months}
                      onChangeText={setMonths}
                      error={errors.months}
                      placeholder="Months"
                    />
                  </View>
                </View>

                {/* Display calculated time period */}
                {(years || months) && (
                  <Surface style={[styles.timePeriodDisplay, { backgroundColor: theme.colors.secondaryContainer }]} elevation={1}>
                    <Text variant="bodyMedium" style={[styles.timePeriodValue, { color: theme.colors.onSecondaryContainer }]}>
                      Total Period: {calculateTimePeriod().toFixed(2)} years
                    </Text>
                  </Surface>
                )}
              </View>

              {/* Compound Interest Options */}
              {calculatorType === 'compound' && (
                <View style={styles.compoundingSection}>
                  <Text variant="bodyMedium" style={[styles.sectionLabel, { color: theme.colors.onSurface }]}>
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
                </View>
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
            </View>

            {/* Simplified Result Card */}
            {result !== null && (
              <SimplifiedResultCard
                type={calculatorType}
                principal={parseFloat(principal)}
                rate={parseFloat(rate)}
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
  segmentedButtons: {
    marginBottom: 24,
  },
  inputSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontWeight: '600',
    marginBottom: 12,
    marginLeft: 4,
  },
  timePeriodSection: {
    marginVertical: 16,
  },
  timeInputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInputHalf: {
    flex: 1,
  },
  timePeriodDisplay: {
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  timePeriodValue: {
    fontWeight: '600',
  },
  compoundingSection: {
    marginVertical: 16,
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