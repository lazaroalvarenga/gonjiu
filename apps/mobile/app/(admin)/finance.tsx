import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Header, LoadingBar, Card, Button } from '@gonjiu/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardMetrics } from '../../hooks/useReports';
import { Ionicons } from '@expo/vector-icons';

export default function AdminFinanceOverviewScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { metrics, loading, error, refetch } = useDashboardMetrics();

  const formatCurrency = (cents: number): string => {
    const reais = cents / 100;
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const financialData = useMemo(() => {
    if (!metrics) {
      return {
        monthlyRevenue: 0,
        pendingCount: 0,
        overdueCount: 0,
      };
    }
    return {
      monthlyRevenue: metrics.monthlyRevenue || 0,
      pendingCount: metrics.openInvoices || 0,
      overdueCount: metrics.overdueInvoices || 0,
    };
  }, [metrics]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Financeiro"
          showBackButton
          onBackPress={() => router.back()}
        />
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#111827" />
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Financeiro"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
          <Text style={styles.errorText}>
            Erro ao carregar dados financeiros
          </Text>
          <Button
            title="Tentar novamente"
            onPress={refetch}
            variant="secondary"
            style={styles.retryButton}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Financeiro"
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Total Monthly Revenue */}
        <Card padding="large" style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <Ionicons name="cash-outline" size={24} color="#10B981" />
            <Text style={styles.revenueLabel}>Receita Mensal Total</Text>
          </View>
          <Text style={styles.revenueValue}>
            {formatCurrency(financialData.monthlyRevenue)}
          </Text>
          <Text style={styles.revenuePeriod}>Este mês</Text>
        </Card>

        {/* Invoice Counts */}
        <View style={styles.countsContainer}>
          {/* Pending Invoices */}
          <Card padding="medium" style={styles.countCard}>
            <View style={styles.countHeader}>
              <Ionicons name="time-outline" size={20} color="#F59E0B" />
              <Text style={styles.countLabel}>Faturas Pendentes</Text>
            </View>
            <Text style={styles.countValue}>{financialData.pendingCount}</Text>
          </Card>

          {/* Overdue Invoices */}
          <Card padding="medium" style={styles.countCard}>
            <View style={styles.countHeader}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.countLabel}>Faturas Vencidas</Text>
            </View>
            <Text style={[styles.countValue, styles.countValueUrgent]}>
              {financialData.overdueCount}
            </Text>
          </Card>
        </View>

        {/* Action */}
        <Button
          title="Ver todas as faturas"
          onPress={() => router.push('/(admin)/invoices' as any)}
          fullWidth
          variant="primary"
          style={styles.actionButton}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
  },
  revenueCard: {
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  revenueLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  revenueValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  revenuePeriod: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  countsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  countCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  countHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  countLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  countValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  countValueUrgent: {
    color: '#EF4444',
  },
  actionButton: {
    marginTop: 8,
  },
});

