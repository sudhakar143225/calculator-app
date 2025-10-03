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
  Searchbar,
  Chip,
  Button,
  Dialog,
  Portal,
  useTheme,
  Snackbar,
  Surface,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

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
          ${calc.totalInterest}
          ${calc.totalAmount}
          ${CalculationService.formatDate(calc.givenDate)}
          ${CalculationService.formatDate(calc.returnDate)}
          ${CalculationService.formatDate(calc.timestamp)}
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
      showSnackbar('🗑️ Calculation deleted successfully');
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
      '🗑️ Clear All History',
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
              showSnackbar('🗑️ All calculations deleted');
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

  const calculateTotalStats = () => {
    const totalPrincipal = filteredCalculations.reduce((sum, calc) => sum + calc.principal, 0);
    const totalInterest = filteredCalculations.reduce((sum, calc) => sum + calc.totalInterest, 0);
    const totalAmount = filteredCalculations.reduce((sum, calc) => sum + calc.totalAmount, 0);
    
    return { totalPrincipal, totalInterest, totalAmount };
  };

  const renderCalculationCard = (calc: Calculation) => {
    const growthPercentage = CalculationService.calculateGrowthPercentage(calc.principal, calc.totalAmount);
    const isSimple = calc.type === 'simple';
    
    return (
      <Card key={calc.id} style={styles.card} elevation={4}>
        <LinearGradient
          colors={isSimple ? ['#667eea', '#764ba2'] : ['#f093fb', '#f5576c']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardHeader}
        >
          <View style={styles.cardHeaderContent}>
            <View style={styles.cardTitleSection}>
              <Text variant="titleMedium" style={styles.cardHeaderTitle}>
                {isSimple ? '📊 Simple Interest' : '📈 Compound Interest'}
              </Text>
              <Text variant="bodySmall" style={styles.cardHeaderDate}>
                {CalculationService.formatDate(calc.timestamp)}
              </Text>
            </View>
            <IconButton
              icon="delete"
              size={20}
              iconColor="#FFFFFF"
              onPress={() => confirmDelete(calc.id)}
              style={styles.deleteButton}
            />
          </View>
        </LinearGradient>

        <Card.Content style={styles.cardContent}>
          {/* Investment Period */}
          <Surface style={[styles.periodSection, { backgroundColor: theme.colors.secondaryContainer }]} elevation={1}>
            <Text variant="bodyMedium" style={[styles.periodLabel, { color: theme.colors.onSecondaryContainer }]}>
              📅 Investment Period
            </Text>
            <Text variant="bodySmall" style={[styles.periodDates, { color: theme.colors.onSecondaryContainer }]}>
              {CalculationService.formatDate(calc.givenDate)} → {CalculationService.formatDate(calc.returnDate)}
            </Text>
            <Text variant="bodySmall" style={[styles.periodDuration, { color: theme.colors.onSecondaryContainer }]}>
              {calc.timePeriodYears.toFixed(2)} years • {calc.rate}% per annum
            </Text>
          </Surface>

          {/* Results Grid */}
          <View style={styles.resultsGrid}>
            <View style={styles.resultItem}>
              <Text variant="bodySmall" style={styles.resultLabel}>💰 Principal</Text>
              <Text variant="bodyMedium" style={[styles.resultValue, { color: theme.colors.onSurface }]}>
                {CalculationService.formatINR(calc.principal)}
              </Text>
            </View>
            
            <View style={styles.resultItem}>
              <Text variant="bodySmall" style={styles.resultLabel}>💎 Interest</Text>
              <Text variant="bodyMedium" style={[styles.resultValue, { color: theme.colors.secondary }]}>
                {CalculationService.formatINR(calc.totalInterest)}
              </Text>
            </View>
            
            <View style={styles.resultItem}>
              <Text variant="bodySmall" style={styles.resultLabel}>🏆 Total</Text>
              <Text variant="titleMedium" style={[styles.resultValue, styles.totalValue, { color: theme.colors.primary }]}>
                {CalculationService.formatINR(calc.totalAmount)}
              </Text>
            </View>
          </View>

          {/* Growth Badge */}
          <Surface style={[styles.growthBadge, { backgroundColor: theme.colors.primaryContainer }]} elevation={2}>
            <Text variant="bodyMedium" style={[styles.growthText, { color: theme.colors.onPrimaryContainer }]}>
              📈 Growth: {growthPercentage.toFixed(2)}%
            </Text>
          </Surface>

          {/* Compounding Info for Compound Interest */}
          {!isSimple && calc.compoundingFrequency && (
            <Text variant="bodySmall" style={[styles.compoundingInfo, { color: theme.colors.onSurfaceVariant }]}>
              🔄 Compounding: {calc.compoundingFrequency === 1 ? 'Annually' :
                              calc.compoundingFrequency === 2 ? 'Semi-Annually' :
                              calc.compoundingFrequency === 4 ? 'Quarterly' :
                              calc.compoundingFrequency === 12 ? 'Monthly' :
                              calc.compoundingFrequency === 365 ? 'Daily' :
                              `${calc.compoundingFrequency}x/year`}
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text variant="headlineSmall" style={[styles.emptyTitle, { color: theme.colors.onSurfaceVariant }]}>
        📊 No Calculations Yet
      </Text>
      <Text variant="bodyMedium" style={[styles.emptyMessage, { color: theme.colors.onSurfaceVariant }]}>
        Start calculating interest to see your history here.
      </Text>
    </View>
  );

  const renderStatsCard = () => {
    const stats = calculateTotalStats();
    
    if (filteredCalculations.length === 0) return null;
    
    return (
      <Card style={styles.statsCard} elevation={6}>
        <LinearGradient
          colors={['#11998e', '#38ef7d']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsGradient}
        >
          <Card.Content>
            <Text variant="titleMedium" style={styles.statsTitle}>
              📊 Portfolio Overview
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>Total Invested</Text>
                <Text variant="titleMedium" style={styles.statValue}>
                  {CalculationService.formatINR(stats.totalPrincipal)}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>Total Returns</Text>
                <Text variant="titleMedium" style={styles.statValue}>
                  {CalculationService.formatINR(stats.totalInterest)}
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="bodySmall" style={styles.statLabel}>Portfolio Value</Text>
                <Text variant="titleLarge" style={[styles.statValue, styles.portfolioValue]}>
                  {CalculationService.formatINR(stats.totalAmount)}
                </Text>
              </View>
            </View>
          </Card.Content>
        </LinearGradient>
      </Card>
    );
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
          📋 Calculation History
        </Text>
        <Text variant="bodyMedium" style={styles.headerSubtitle}>
          Track your investment calculations
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Search Bar */}
        <Searchbar
          placeholder="🔍 Search calculations..."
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
            icon="calculator"
          >
            All ({calculations.length})
          </Chip>
          <Chip
            selected={selectedFilter === 'simple'}
            onPress={() => setSelectedFilter('simple')}
            style={styles.filterChip}
            icon="chart-line"
          >
            Simple ({calculations.filter(c => c.type === 'simple').length})
          </Chip>
          <Chip
            selected={selectedFilter === 'compound'}
            onPress={() => setSelectedFilter('compound')}
            style={styles.filterChip}
            icon="trending-up"
          >
            Compound ({calculations.filter(c => c.type === 'compound').length})
          </Chip>
        </ScrollView>

        {/* Stats Card */}
        {renderStatsCard()}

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
            🗑️ Clear All History
          </Button>
        )}
      </View>

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog visible={deleteDialogVisible} onDismiss={() => setDeleteDialogVisible(false)}>
          <Dialog.Title>🗑️ Delete Calculation</Dialog.Title>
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
    </SafeAreaProvider>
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
  content: {
    flex: 1,
    padding: 16,
  },
  searchBar: {
    marginBottom: 12,
    borderRadius: 12,
  },
  filterContainer: {
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  statsCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  statsGradient: {
    borderRadius: 16,
  },
  statsTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
  },
  statValue: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  portfolioValue: {
    fontSize: 18,
  },
  scrollView: {
    flex: 1,
  },
  card: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardHeader: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  cardTitleSection: {
    flex: 1,
  },
  cardHeaderTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cardHeaderDate: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 2,
  },
  deleteButton: {
    margin: 0,
  },
  cardContent: {
    padding: 16,
  },
  periodSection: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  periodLabel: {
    fontWeight: '600',
    marginBottom: 4,
  },
  periodDates: {
    marginBottom: 2,
  },
  periodDuration: {
    fontStyle: 'italic',
  },
  resultsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  resultItem: {
    flex: 1,
    alignItems: 'center',
  },
  resultLabel: {
    marginBottom: 4,
    opacity: 0.8,
  },
  resultValue: {
    fontWeight: '600',
    textAlign: 'center',
  },
  totalValue: {
    fontWeight: 'bold',
  },
  growthBadge: {
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 8,
  },
  growthText: {
    fontWeight: '600',
  },
  compoundingInfo: {
    textAlign: 'center',
    fontStyle: 'italic',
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
    borderRadius: 12,
  },
});