import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Menu, Button, useTheme } from 'react-native-paper';
import { CURRENCIES } from '../types/Calculation';
import { StorageService } from '../services/StorageService';

interface CurrencySelectorProps {
  selectedCurrency: string;
  onCurrencyChange: (currency: string) => void;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  selectedCurrency,
  onCurrencyChange,
}) => {
  const [visible, setVisible] = useState(false);
  const theme = useTheme();

  const openMenu = () => setVisible(true);
  const closeMenu = () => setVisible(false);

  const handleCurrencySelect = async (currencyCode: string) => {
    onCurrencyChange(currencyCode);
    await StorageService.setSelectedCurrency(currencyCode);
    closeMenu();
  };

  const selectedCurrencyInfo = CURRENCIES.find(c => c.code === selectedCurrency);

  return (
    <View style={styles.container}>
      <Menu
        visible={visible}
        onDismiss={closeMenu}
        anchor={
          <Button
            mode="outlined"
            onPress={openMenu}
            icon="chevron-down"
            contentStyle={styles.buttonContent}
            style={[styles.button, { borderColor: theme.colors.outline }]}
          >
            {selectedCurrencyInfo?.symbol} {selectedCurrencyInfo?.code}
          </Button>
        }
      >
        {CURRENCIES.map((currency) => (
          <Menu.Item
            key={currency.code}
            onPress={() => handleCurrencySelect(currency.code)}
            title={`${currency.symbol} ${currency.code} - ${currency.name}`}
          />
        ))}
      </Menu>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  button: {
    borderRadius: 8,
  },
  buttonContent: {
    flexDirection: 'row-reverse',
  },
});