import React, { useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Button, Text, Surface, useTheme } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CalculationService } from '../services/CalculationService';

interface DatePickerProps {
  label: string;
  date: Date;
  onDateChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  date,
  onDateChange,
  minimumDate,
  maximumDate,
  error,
}) => {
  const [show, setShow] = useState(false);
  const theme = useTheme();

  const onChange = (event: any, selectedDate?: Date) => {
    setShow(Platform.OS === 'ios');
    if (selectedDate) {
      onDateChange(selectedDate);
    }
  };

  const showDatePicker = () => {
    setShow(true);
  };

  return (
    <View style={styles.container}>
      <Text variant="bodyMedium" style={[styles.label, { color: theme.colors.onSurface }]}>
        {label}
      </Text>
      
      <Surface
        style={[
          styles.dateButton,
          { backgroundColor: theme.colors.surface },
          error ? { borderColor: theme.colors.error, borderWidth: 2 } : { borderColor: theme.colors.outline, borderWidth: 1 }
        ]}
        elevation={0}
      >
        <Button
          mode="text"
          onPress={showDatePicker}
          contentStyle={styles.buttonContent}
          labelStyle={[styles.buttonText, { color: theme.colors.onSurface }]}
          icon="calendar"
        >
          {CalculationService.formatDate(date)}
        </Button>
      </Surface>

      {error && (
        <Text variant="bodySmall" style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}

      {show && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  label: {
    marginBottom: 8,
    marginLeft: 4,
    fontWeight: '500',
  },
  dateButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    marginTop: 4,
    marginLeft: 4,
    fontSize: 12,
  },
});