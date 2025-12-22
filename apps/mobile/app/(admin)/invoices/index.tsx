import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Screen,
  Header,
  LoadingBar,
  EmptyState,
  Badge,
  Card,
} from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import {
  useAdminInvoices,
  InvoiceWithStudent,
} from '../../../hooks/useAdminInvoices';
import { InvoiceStatus } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

export default function AdminInvoicesScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { invoices, loading, error, refetch } = useAdminInvoices();
  const [filter, setFilter] = useState<'all' | 'open' | 'overdue' | 'paid'>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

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

  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case 'paid':
        return '#10B981';
      case 'overdue':
        return '#EF4444';
      case 'open':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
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

  const filteredInvoices = useMemo(() => {
    let filtered = invoices;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter((inv) => {
        if (filter === 'open') {
          return inv.status === 'open' || inv.status === 'overdue';
        }
        return inv.status === filter;
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.student?.full_name.toLowerCase().includes(query) ||
          inv.student?.email.toLowerCase().includes(query) ||
          formatCurrency(inv.amount).toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [invoices, filter, searchQuery]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const overdue = invoices.filter((inv) => inv.status === 'overdue').length;
    const open = invoices.filter((inv) => inv.status === 'open').length;
    const paid = invoices.filter((inv) => inv.status === 'paid').length;
    const totalOverdue = invoices
      .filter((inv) => inv.status === 'overdue')
      .reduce((sum, inv) => sum + inv.amount, 0);

    return { overdue, open, paid, totalOverdue };
  }, [invoices]);

  if (loading) {
    return (
      <Screen style={styles.container}>
        <LoadingBar visible={true} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Carregando faturas...</Text>
        </View>
      </Screen>
    );
  }

  if (error && invoices.length === 0) {
    return (
      <Screen style={styles.container}>
        <Header
          title="Faturas"
          left={
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111827" />
            </TouchableOpacity>
          }
        />
        <View style={styles.errorContainer}>
          <EmptyState
            icon={
              <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
            }
            title="Erro ao carregar faturas"
            description={error}
          />
          <TouchableOpacity style={styles.retryButton} onPress={refetch}>
            <Text style={styles.retryButtonText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <Header
        title="Faturas"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Summary Stats */}
        {invoices.length > 0 && (
          <View style={styles.statsContainer}>
            <Card padding="medium" style={styles.statCard}>
              <Text style={styles.statValue}>{stats.overdue}</Text>
              <Text style={styles.statLabel}>Vencidas</Text>
            </Card>
            <Card padding="medium" style={styles.statCard}>
              <Text style={styles.statValue}>{stats.open}</Text>
              <Text style={styles.statLabel}>Abertas</Text>
            </Card>
            <Card padding="medium" style={styles.statCard}>
              <Text style={styles.statValue}>{stats.paid}</Text>
              <Text style={styles.statLabel}>Pagas</Text>
            </Card>
          </View>
        )}

        {/* Overdue Summary */}
        {stats.overdue > 0 && (
          <Card padding="medium" style={styles.overdueSummaryCard}>
            <View style={styles.overdueSummaryHeader}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <Text style={styles.overdueSummaryTitle}>
                {stats.overdue} Fatura(s) Vencida(s)
              </Text>
            </View>
            <Text style={styles.overdueSummaryAmount}>
              Total: {formatCurrency(stats.totalOverdue)}
            </Text>
          </Card>
        )}

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#6B7280"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por aluno ou valor..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'all' && styles.filterButtonTextActive,
              ]}
            >
              Todas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'open' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('open')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'open' && styles.filterButtonTextActive,
              ]}
            >
              Pendentes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'overdue' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('overdue')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'overdue' && styles.filterButtonTextActive,
              ]}
            >
              Vencidas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'paid' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('paid')}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'paid' && styles.filterButtonTextActive,
              ]}
            >
              Pagas
            </Text>
          </TouchableOpacity>
        </View>

        {/* Invoices Count */}
        <View style={styles.countContainer}>
          <Text style={styles.countText}>
            {filteredInvoices.length}{' '}
            {filteredInvoices.length === 1 ? 'fatura' : 'faturas'}
            {searchQuery &&
              ` encontrada${filteredInvoices.length !== 1 ? 's' : ''}`}
          </Text>
        </View>

        {/* Invoices List */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={48} color="#9CA3AF" />}
            title={
              searchQuery
                ? 'Nenhuma fatura encontrada'
                : filter === 'all'
                  ? 'Nenhuma fatura cadastrada'
                  : `Nenhuma fatura ${filter === 'open' ? 'pendente' : filter === 'overdue' ? 'vencida' : 'paga'}`
            }
            description={
              searchQuery
                ? 'Tente buscar com outros termos.'
                : 'As faturas aparecerão aqui quando forem geradas.'
            }
          />
        ) : (
          <View style={styles.invoicesList}>
            {filteredInvoices.map((invoice) => (
              <TouchableOpacity
                key={invoice.id}
                style={styles.invoiceCard}
                onPress={() =>
                  router.push(`/(admin)/invoices/${invoice.id}` as any)
                }
                activeOpacity={0.7}
              >
                <View style={styles.invoiceHeader}>
                  <View style={styles.invoiceInfo}>
                    <Text style={styles.studentName}>
                      {invoice.student?.full_name || 'Aluno desconhecido'}
                    </Text>
                    <Text style={styles.invoiceAmount}>
                      {formatCurrency(invoice.amount)}
                    </Text>
                    <Text style={styles.invoiceDate}>
                      Vencimento: {formatDate(invoice.due_date)}
                    </Text>
                  </View>
                  <View style={styles.invoiceStatus}>
                    <Badge
                      label={getStatusText(invoice.status)}
                      variant={
                        invoice.status === 'paid'
                          ? 'success'
                          : invoice.status === 'overdue'
                            ? 'error'
                            : 'warning'
                      }
                      size="small"
                    />
                  </View>
                </View>
                {invoice.status === 'overdue' && (
                  <View style={styles.overdueInfo}>
                    <Ionicons name="time-outline" size={16} color="#EF4444" />
                    <Text style={styles.overdueText}>
                      {Math.floor(
                        (Date.now() - new Date(invoice.due_date).getTime()) /
                          (1000 * 60 * 60 * 24)
                      )}{' '}
                      dias de atraso
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 24,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  overdueSummaryCard: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
    marginBottom: 16,
  },
  overdueSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  overdueSummaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#991B1B',
  },
  overdueSummaryAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#991B1B',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  countContainer: {
    marginBottom: 16,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  invoicesList: {
    gap: 12,
  },
  invoiceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  invoiceInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  invoiceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  invoiceDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  invoiceStatus: {
    marginLeft: 12,
  },
  overdueInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#FEE2E2',
  },
  overdueText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
  },
});
