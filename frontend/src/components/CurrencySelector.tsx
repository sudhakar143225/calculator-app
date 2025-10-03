// This component is no longer needed since we're using INR only
// Keeping it for potential future use
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';
import { CURRENCY } from '../types/Calculation';

export const CurrencyDisplay: React.FC = () => {
  const theme = useTheme();

  return (
    <Surface style={[styles.container, { backgroundColor: theme.colors.primaryContainer }]} elevation={2}>
      <Text variant="titleMedium" style={[styles.text, { color: theme.colors.onPrimaryContainer }]}>
        💱 Currency: {CURRENCY.symbol} {CURRENCY.name}
      </Text>
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  text: {
    fontWeight: '600',
  },
});

// For backwards compatibility
export const CurrencySelector = CurrencyDisplay;