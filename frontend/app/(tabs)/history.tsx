import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  IconButton,
  FAB,
  Searchbar,
  Chip,
  Button,
  Dialog,
  Portal,
  useTheme,
  Snackbar,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { Calculation } from '../../src/types/Calculation';
import { StorageService } from '../../src/services/StorageService';
import { CalculationService } from '../../src/services/CalculationService';

export default function HistoryScreen() {
  const theme = useTheme();
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [filteredCalculations, setFilteredCalculations] = useState<Calculation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'simple' | 'compound'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [calculationToDelete, setCalculationToDelete] = useState<string | null>(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadCalculations();
    }, [])
  );

  useEffect(() => {
    filterCalculations();
  }, [calculations, searchQuery, selectedFilter]);

  const loadCalculations = async () => {
    try {
      const data = await StorageService.getCalculations();
      setCalculations(data);
    } catch (error) {
      console.error('Error loading calculations:', error);
      showSnackbar('Failed to load calculations');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadCalculations();
    setRefreshing(false);
  }, []);

  const filterCalculations = () => {
    let filtered = calculations;

    // Apply type filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(calc => calc.type === selectedFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(calc => {
        const searchableText = `
          ${calc.type} 
          ${calc.principal} 
          ${calc.rate} 
          ${calc.time} 
          ${calc.currency}
          ${calc.result}
          ${new Date(calc.timestamp).toLocaleDateString()}
        `.toLowerCase();
        return searchableText.includes(query);
      });
    }

    setFilteredCalculations(filtered);
  };

  const handleDelete = async (id: string) => {
    try {
      await StorageService.deleteCalculation(id);
      await loadCalculations();
      showSnackbar('Calculation deleted successfully');
    } catch (error) {
      console.error('Error deleting calculation:', error);
      showSnackbar('Failed to delete calculation');
    } finally {
      setDeleteDialogVisible(false);
      setCalculationToDelete(null);
    }
  };

  const confirmDelete = (id: string) => {
    setCalculationToDelete(id);
    setDeleteDialogVisible(true);
  };

  const clearAllHistory = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all calculations? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.clearAllCalculations();
              await loadCalculations();
              showSnackbar('All calculations deleted');
            } catch (error) {
              console.error('Error clearing history:', error);
              showSnackbar('Failed to clear history');
            }
          },
        },
      ]
    );
  };

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const getCalculationSummary = (calc: Calculation) => {
    const typeLabel = calc.type === 'simple' ? 'SI' : 'CI';
    const principal = CalculationService.formatCurrency(calc.principal, calc.currency);
    const result = CalculationService.formatCurrency(calc.result, calc.currency);
    return `${typeLabel}: ${principal} → ${result}`;
  };

  const renderCalculationCard = (calc: Calculation) => (
    <Card key={calc.id} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitle}>
            <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
              {calc.type === 'simple' ? 'Simple Interest' : 'Compound Interest'}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {formatDate(calc.timestamp)}
            </Text>
          </View>
          <IconButton
            icon="delete"
            size={20}
            onPress={() => confirmDelete(calc.id)}
            style={styles.deleteButton}
          />
        </View>

        <View style={styles.detailsGrid}>
          <View style={styles.detailRow}>
            <Text variant="bodyMedium">Principal:</Text>
            <Text variant="bodyMedium" style={styles.detailValue}>
              {CalculationService.formatCurrency(calc.principal, calc.currency)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text variant="bodyMedium">Rate:</Text>
            <Text variant="bodyMedium" style={styles.detailValue}>{calc.rate}%</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text variant="bodyMedium">Time:</Text>
            <Text variant="bodyMedium" style={styles.detailValue}>{calc.time} years</Text>
          </View>

          {calc.compoundingFrequency && (
            <View style={styles.detailRow}>
              <Text variant="bodyMedium">Frequency:</Text>
              <Text variant="bodyMedium" style={styles.detailValue}>
                {calc.compoundingFrequency === 1 ? 'Yearly' :
                 calc.compoundingFrequency === 4 ? 'Quarterly' :
                 calc.compoundingFrequency === 12 ? 'Monthly' :
                 calc.compoundingFrequency === 365 ? 'Daily' :
                 `${calc.compoundingFrequency}x/year`}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.resultContainer}>
          <Text variant="titleMedium" style={{ color: theme.colors.secondary }}>
            Interest Earned: {CalculationService.formatCurrency(calc.result, calc.currency)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text variant="headlineSmall" style={[styles.emptyTitle, { color: theme.colors.onSurfaceVariant }]}>
        No Calculations Yet
      </Text>
      <Text variant="bodyMedium" style={[styles.emptyMessage, { color: theme.colors.onSurfaceVariant }]}>
        Start calculating interest to see your history here.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        {/* Search Bar */}
        <Searchbar
          placeholder="Search calculations..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          <Chip
            selected={selectedFilter === 'all'}
            onPress={() => setSelectedFilter('all')}
            style={styles.filterChip}
          >
            All ({calculations.length})
          </Chip>
          <Chip
            selected={selectedFilter === 'simple'}
            onPress={() => setSelectedFilter('simple')}
            style={styles.filterChip}
          >
            Simple ({calculations.filter(c => c.type === 'simple').length})
          </Chip>
          <Chip
            selected={selectedFilter === 'compound'}
            onPress={() => setSelectedFilter('compound')}
            style={styles.filterChip}
          >
            Compound ({calculations.filter(c => c.type === 'compound').length})
          </Chip>
        </ScrollView>

        {/* Calculations List */}
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredCalculations.length === 0 ? (
            renderEmptyState()
          ) : (
            filteredCalculations.map(renderCalculationCard)
          )}
        </ScrollView>

        {/* Clear All Button */}
        {calculations.length > 0 && (
          <Button
            mode="outlined"
            onPress={clearAllHistory}
            icon="delete-sweep"
            style={styles.clearButton}
            textColor={theme.colors.error}
          >
            Clear All History
          </Button>
        )}
      </View>

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog visible={deleteDialogVisible} onDismiss={() => setDeleteDialogVisible(false)}>
          <Dialog.Title>Delete Calculation</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to delete this calculation? This action cannot be undone.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteDialogVisible(false)}>Cancel</Button>
            <Button
              onPress={() => calculationToDelete && handleDelete(calculationToDelete)}
              textColor={theme.colors.error}
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Snackbar */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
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
  content: {
    flex: 1,
    padding: 16,
  },
  searchBar: {
    marginBottom: 12,
  },
  filterContainer: {
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  scrollView: {
    flex: 1,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitle: {
    flex: 1,
  },
  deleteButton: {
    margin: 0,
  },
  detailsGrid: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  detailValue: {
    fontWeight: '600',
  },
  resultContainer: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyMessage: {
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  clearButton: {
    marginTop: 16,
    marginBottom: 8,
  },
});