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
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InputField } from '../../src/components/InputField';
import { ResultCard } from '../../src/components/ResultCard';
import { CurrencySelector } from '../../src/components/CurrencySelector';
import { CalculationService } from '../../src/services/CalculationService';
import { StorageService } from '../../src/services/StorageService';
import { Calculation } from '../../src/types/Calculation';

type CalculatorType = 'simple' | 'compound';

const COMPOUNDING_OPTIONS = [
  { label: 'Yearly', value: 1 },
  { label: 'Quarterly', value: 4 },
  { label: 'Monthly', value: 12 },
  { label: 'Daily', value: 365 },
];

export default function CalculatorScreen() {
  const theme = useTheme();
  const [calculatorType, setCalculatorType] = useState<CalculatorType>('simple');
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');
  const [compoundingFrequency, setCompoundingFrequency] = useState(1);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [result, setResult] = useState<number | null>(null);
  const [totalAmount, setTotalAmount] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [compoundingMenuVisible, setCompoundingMenuVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSelectedCurrency();
  }, []);

  const loadSelectedCurrency = async () => {
    try {
      const currency = await StorageService.getSelectedCurrency();
      setSelectedCurrency(currency);
    } catch (error) {
      console.error('Error loading currency:', error);
    }
  };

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

    const timeValidation = CalculationService.validateInput(time);
    if (!timeValidation.isValid) {
      newErrors.time = timeValidation.error!;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateInterest = () => {
    if (!validateInputs()) return;

    try {
      const p = parseFloat(principal);
      const r = parseFloat(rate);
      const t = parseFloat(time);

      if (calculatorType === 'simple') {
        const interest = CalculationService.calculateSimpleInterest(p, r, t);
        setResult(interest);
        setTotalAmount(p + interest);
      } else {
        const { interest, amount } = CalculationService.calculateCompoundInterest(
          p,
          r,
          t,
          compoundingFrequency
        );
        setResult(interest);
        setTotalAmount(amount);
      }
    } catch (error: any) {
      Alert.alert('Calculation Error', error.message);
    }
  };

  const saveCalculation = async () => {
    if (result === null) return;

    setIsSaving(true);
    try {
      const calculation: Calculation = {
        id: CalculationService.generateId(),
        type: calculatorType,
        principal: parseFloat(principal),
        rate: parseFloat(rate),
        time: parseFloat(time),
        compoundingFrequency: calculatorType === 'compound' ? compoundingFrequency : undefined,
        result,
        currency: selectedCurrency,
        timestamp: new Date(),
      };

      await StorageService.saveCalculation(calculation);
      setSnackbarMessage('Calculation saved successfully!');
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
    setTime('');
    setResult(null);
    setTotalAmount(null);
    setErrors({});
  };

  const getSelectedCompoundingLabel = () => {
    const option = COMPOUNDING_OPTIONS.find(opt => opt.value === compoundingFrequency);
    return option ? option.label : 'Custom';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
                { value: 'simple', label: 'Simple Interest' },
                { value: 'compound', label: 'Compound Interest' },
              ]}
              style={styles.segmentedButtons}
            />

            {/* Currency Selector */}
            <CurrencySelector
              selectedCurrency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
            />

            {/* Input Fields */}
            <InputField
              label="Principal Amount"
              value={principal}
              onChangeText={setPrincipal}
              error={errors.principal}
              placeholder="Enter principal amount"
            />

            <InputField
              label="Interest Rate (% per annum)"
              value={rate}
              onChangeText={setRate}
              error={errors.rate}
              placeholder="Enter interest rate"
            />

            <InputField
              label="Time Period (years)"
              value={time}
              onChangeText={setTime}
              error={errors.time}
              placeholder="Enter time in years"
            />

            {/* Compound Interest Options */}
            {calculatorType === 'compound' && (
              <View style={styles.compoundingContainer}>
                <Text variant="bodyMedium" style={styles.compoundingLabel}>
                  Compounding Frequency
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
              >
                Calculate
              </Button>
              <Button
                mode="outlined"
                onPress={clearFields}
                style={styles.button}
                icon="eraser"
              >
                Clear
              </Button>
            </View>

            {/* Result Card */}
            {result !== null && (
              <ResultCard
                type={calculatorType}
                principal={parseFloat(principal)}
                rate={parseFloat(rate)}
                time={parseFloat(time)}
                compoundingFrequency={calculatorType === 'compound' ? compoundingFrequency : undefined}
                result={result}
                totalAmount={totalAmount || undefined}
                currency={selectedCurrency}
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  compoundingContainer: {
    marginVertical: 8,
  },
  compoundingLabel: {
    marginBottom: 8,
    marginLeft: 4,
  },
  compoundingButton: {
    borderRadius: 8,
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
  },
  calculateButton: {
    marginRight: 8,
  },
});