import React, { useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  Card,
  Badge,
  EmptyState,
  Button,
  Input,
  tokens,
} from '@gonjiu/ui';
import { useDashboardMetrics } from '../../hooks/useReports';
import {
  useAdminInvoices,
  InvoiceWithStudent,
} from '../../hooks/useAdminInvoices';
import { useUpdateInvoice } from '../../hooks/useUpdateInvoice';
import { InvoiceStatus } from '@gonjiu/types';
import { formatCurrencyFromReais } from '../../src/utils/formatters';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from 'react-native';

type FilterStatus = 'all' | 'open' | 'overdue' | 'paid';

export default function AdminFinanceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: string }>();
  const {
    metrics,
    loading: metricsLoading,
    error: metricsError,
  } = useDashboardMetrics();
  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    refetch,
  } = useAdminInvoices();
  const { updateInvoice, loading: updatingInvoice } = useUpdateInvoice();

  // Initialize filter from params if provided
  const initialFilter: FilterStatus =
    params.status === 'overdue'
      ? 'overdue'
      : params.status === 'open'
        ? 'open'
        : params.status === 'paid'
          ? 'paid'
          : 'all';

  const [filterStatus, setFilterStatus] = useState<FilterStatus>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');

  const loading = metricsLoading || invoicesLoading;
  const error = metricsError || invoicesError;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusText = (status: InvoiceStatus) => {
    switch (status) {
      case 'paid':
        return 'Paga';
      case 'overdue':
        return 'Vencida';
      case 'open':
        return 'Aberta';
      default:
        return status;
    }
  };

  // Filter and search invoices
  const filteredInvoices = useMemo(() => {
    let filtered = [...invoices];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((inv) => inv.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (inv) =>
          inv.student?.full_name?.toLowerCase().includes(query) ||
          inv.student?.email?.toLowerCase().includes(query)
      );
    }

    // Sort: overdue first, then open, then paid, then by due date
    filtered.sort((a, b) => {
      // Overdue first
      if (a.status === 'overdue' && b.status !== 'overdue') return -1;
      if (b.status === 'overdue' && a.status !== 'overdue') return 1;
      // Then open
      if (a.status === 'open' && b.status === 'paid') return -1;
      if (b.status === 'open' && a.status === 'paid') return 1;
      // Then by due date (earliest first)
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });

    return filtered;
  }, [invoices, filterStatus, searchQuery]);

  // Calculate summary from filtered invoices
  const summary = useMemo(() => {
    return {
      total: filteredInvoices.length,
      paid: filteredInvoices.filter((inv) => inv.status === 'paid').length,
      open: filteredInvoices.filter((inv) => inv.status === 'open').length,
      overdue: filteredInvoices.filter((inv) => inv.status === 'overdue')
        .length,
      totalAmount: filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0),
      paidAmount: filteredInvoices
        .filter((inv) => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.amount, 0),
      pendingAmount: filteredInvoices
        .filter((inv) => inv.status === 'open' || inv.status === 'overdue')
        .reduce((sum, inv) => sum + inv.amount, 0),
    };
  }, [filteredInvoices]);

  const handleMarkAsPaid = async (invoice: InvoiceWithStudent) => {
    if (invoice.status === 'paid') {
      return;
    }

    Alert.alert(
      'Marcar como paga',
      `Tem certeza que deseja marcar a fatura de ${invoice.student?.full_name || 'aluno desconhecido'} como paga?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            const result = await updateInvoice(invoice.id, {
              status: 'paid',
            });

            if (result.success) {
              Alert.alert('Sucesso', 'Fatura marcada como paga!');
              await refetch();
            } else {
              Alert.alert(
                'Erro',
                result.error || 'Não foi possível atualizar a fatura'
              );
            }
          },
        },
      ]
    );
  };

  const financialData = useMemo(() => {
    if (!metrics) {
      return {
        monthlyRevenue: 0,
        pendingCount: 0,
        overdueCount: 0,
        paidCount: 0,
      };
    }
    return {
      monthlyRevenue: metrics.monthlyRevenue || 0,
      pendingCount: metrics.openInvoices || 0,
      overdueCount: metrics.overdueInvoices || 0,
      paidCount: metrics.paidInvoices || 0,
    };
  }, [metrics]);

  if (loading && invoices.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header>
          <Text style={styles.headerTitle}>Financeiro</Text>
        </Header>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={tokens.colors.text} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header>
        <Text style={styles.headerTitle}>Financeiro</Text>
      </Header>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overview Section */}
        <View style={styles.overviewSection}>
          {/* Monthly Revenue */}
          <Card padding="large" style={styles.revenueCard}>
            <View style={styles.revenueHeader}>
              <View style={styles.revenueIconContainer}>
                <Ionicons name="cash-outline" size={24} color="#10B981" />
              </View>
              <View style={styles.revenueInfo}>
                <Text style={styles.revenueLabel}>Receita Mensal</Text>
                <Text style={styles.revenueValue}>
                  {formatCurrencyFromReais(financialData.monthlyRevenue)}
                </Text>
                <Text style={styles.revenuePeriod}>Este mês</Text>
              </View>
            </View>
          </Card>

          {/* Summary Cards */}
          <View style={styles.summaryCards}>
            <Card padding="medium" style={styles.summaryCard}>
              <View style={styles.summaryCardHeader}>
                <Ionicons name="time-outline" size={20} color="#F59E0B" />
                <Text style={styles.summaryCardLabel}>Pendentes</Text>
              </View>
              <Text style={styles.summaryCardValue}>
                {financialData.pendingCount}
              </Text>
            </Card>

            <Card padding="medium" style={styles.summaryCard}>
              <View style={styles.summaryCardHeader}>
                <Ionicons name="alert-circle" size={20} color="#EF4444" />
                <Text style={styles.summaryCardLabel}>Vencidas</Text>
              </View>
              <Text
                style={[styles.summaryCardValue, styles.summaryCardValueUrgent]}
              >
                {financialData.overdueCount}
              </Text>
            </Card>

            <Card padding="medium" style={styles.summaryCard}>
              <View style={styles.summaryCardHeader}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={styles.summaryCardLabel}>Pagas</Text>
              </View>
              <Text style={styles.summaryCardValue}>
                {financialData.paidCount}
              </Text>
            </Card>
          </View>
        </View>

        {/* Filters and Search */}
        <View style={styles.filtersSection}>
          {/* Status Filters */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChips}
          >
            <TouchableOpacity
              style={[
                styles.filterChip,
                filterStatus === 'all' && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus('all')}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === 'all' && styles.filterChipTextActive,
                ]}
              >
                Todas ({invoices.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterChip,
                filterStatus === 'open' && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus('open')}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === 'open' && styles.filterChipTextActive,
                ]}
              >
                Pendentes ({financialData.pendingCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterChip,
                filterStatus === 'overdue' && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus('overdue')}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === 'overdue' && styles.filterChipTextActive,
                ]}
              >
                Vencidas ({financialData.overdueCount})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.filterChip,
                filterStatus === 'paid' && styles.filterChipActive,
              ]}
              onPress={() => setFilterStatus('paid')}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filterStatus === 'paid' && styles.filterChipTextActive,
                ]}
              >
                Pagas ({financialData.paidCount})
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Search Input */}
          <View style={styles.searchContainer}>
            <Ionicons
              name="search-outline"
              size={20}
              color={tokens.colors.textSecondary}
              style={styles.searchIcon}
            />
            <Input
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar por aluno..."
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.searchClear}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={tokens.colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filtered Summary */}
        {filteredInvoices.length > 0 && (
          <View style={styles.filteredSummary}>
            <Text style={styles.filteredSummaryText}>
              {summary.total} fatura{summary.total !== 1 ? 's' : ''}
              {filterStatus !== 'all' && ` (${getStatusText(filterStatus)})`}
              {searchQuery && ` para "${searchQuery}"`}
            </Text>
            {(summary.pendingAmount > 0 || summary.paidAmount > 0) && (
              <Text style={styles.filteredSummaryAmount}>
                {summary.pendingAmount > 0 && (
                  <>
                    Pendente: {formatCurrency(summary.pendingAmount)}
                    {summary.paidAmount > 0 && ' • '}
                  </>
                )}
                {summary.paidAmount > 0 &&
                  `Pago: ${formatCurrency(summary.paidAmount)}`}
              </Text>
            )}
          </View>
        )}

        {/* Invoices List */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={48} color="#9CA3AF" />}
            title={
              searchQuery
                ? 'Nenhuma fatura encontrada'
                : filterStatus !== 'all'
                  ? `Nenhuma fatura ${getStatusText(filterStatus).toLowerCase()}`
                  : 'Nenhuma fatura cadastrada'
            }
            description={
              searchQuery
                ? 'Tente buscar por outro nome ou email'
                : 'As faturas aparecerão aqui quando forem geradas.'
            }
          />
        ) : (
          <View style={styles.invoicesList}>
            {filteredInvoices.map((invoice) => {
              const isOverdue = invoice.status === 'overdue';
              const isPaid = invoice.status === 'paid';
              const daysOverdue = isOverdue
                ? Math.floor(
                    (Date.now() - new Date(invoice.due_date).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )
                : 0;

              return (
                <Card
                  key={invoice.id}
                  padding="medium"
                  style={StyleSheet.flatten([
                    styles.invoiceCard,
                    isOverdue && styles.invoiceCardOverdue,
                  ])}
                >
                  {/* Status Row */}
                  <View style={styles.statusRow}>
                    <Badge
                      label={getStatusText(invoice.status)}
                      variant={
                        isPaid ? 'success' : isOverdue ? 'error' : 'warning'
                      }
                      size="medium"
                    />
                    {isOverdue && (
                      <View style={styles.overdueBadge}>
                        <Ionicons
                          name="alert-circle"
                          size={16}
                          color="#EF4444"
                        />
                        <Text style={styles.overdueDays}>
                          {daysOverdue} {daysOverdue === 1 ? 'dia' : 'dias'} de
                          atraso
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Student Name */}
                  <Text style={styles.studentName}>
                    {invoice.student?.full_name || 'Aluno desconhecido'}
                  </Text>

                  {/* Amount */}
                  <Text style={styles.invoiceAmount}>
                    {formatCurrency(invoice.amount)}
                  </Text>

                  {/* Due Date */}
                  <View style={styles.dueDateRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={16}
                      color={tokens.colors.textSecondary}
                    />
                    <Text style={styles.dueDateText}>
                      Vencimento: {formatDate(invoice.due_date)}
                    </Text>
                  </View>

                  {/* Actions */}
                  <View style={styles.actionsRow}>
                    <Button
                      title="Ver detalhes"
                      onPress={() =>
                        router.push(`/(admin)/invoices/${invoice.id}` as any)
                      }
                      kind="secondary"
                      size="compact"
                      style={styles.detailsButton}
                    />
                    {!isPaid && (
                      <Button
                        title="Marcar como paga"
                        onPress={() => handleMarkAsPaid(invoice)}
                        loading={updatingInvoice}
                        kind="primary"
                        size="compact"
                        style={styles.markPaidButton}
                      />
                    )}
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 48,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  overviewSection: {
    marginBottom: 24,
  },
  revenueCard: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  revenueIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  revenueInfo: {
    flex: 1,
  },
  revenueLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.textSecondary,
    marginBottom: 4,
  },
  revenueValue: {
    fontSize: 32,
    fontWeight: '700',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  revenuePeriod: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
  },
  summaryCards: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  summaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryCardLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: tokens.colors.textSecondary,
  },
  summaryCardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  summaryCardValueUrgent: {
    color: '#EF4444',
  },
  filtersSection: {
    marginBottom: 16,
    gap: 12,
  },
  filterChips: {
    gap: 8,
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: tokens.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  filterChipActive: {
    backgroundColor: tokens.colors.backgroundPrimary,
    borderColor: tokens.colors.backgroundPrimary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.text,
  },
  filterChipTextActive: {
    color: tokens.colors.contentInversePrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.backgroundSecondary,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingVertical: 0,
  },
  searchClear: {
    marginLeft: 8,
    padding: 4,
  },
  filteredSummary: {
    marginBottom: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.borderOpaque,
  },
  filteredSummaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 4,
  },
  filteredSummaryAmount: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
  },
  invoicesList: {
    gap: 16,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: tokens.colors.borderOpaque,
  },
  invoiceCardOverdue: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overdueDays: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 8,
  },
  invoiceAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: tokens.colors.text,
    marginBottom: 8,
  },
  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  dueDateText: {
    fontSize: 14,
    color: tokens.colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  detailsButton: {
    flex: 1,
  },
  markPaidButton: {
    flex: 1,
  },
});
