import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function TabLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
        },
        headerStyle: {
          backgroundColor: theme.colors.surface,
        },
        headerTintColor: theme.colors.onSurface,
      }}
    >
      <Tabs.Screen
        name="calculator"
        options={{
          title: 'Finance Calculator',
          tabBarIcon: ({ color, focused, size }) => (
            <MaterialCommunityIcons 
              name={focused ? 'calculator' : 'calculator-variant'} 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Calculation History',
          tabBarIcon: ({ color, focused, size }) => (
            <MaterialCommunityIcons 
              name="history" 
              size={size} 
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}